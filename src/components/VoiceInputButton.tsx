import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Square } from 'lucide-react';

export type VoiceStatus = 'idle' | 'recording' | 'transcribing';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  onError?: (errMsg: string) => void;
  onStatusChange?: (status: VoiceStatus, elapsedSec: number) => void;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
}

const MAX_RECORDING_SEC = 60;

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  onError,
  onStatusChange,
  disabled = false,
  compact = false,
  label = 'Speak Question',
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const abortedRef = useRef(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    onStatusChange?.(status, elapsedSec);
  }, [status, elapsedSec, onStatusChange]);

  useEffect(() => {
    if (status !== 'recording') {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= MAX_RECORDING_SEC) {
          stopRecordingAndTranscribe();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    return () => {
      abortedRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore unmount stop failures
        }
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopRecordingAndTranscribe = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
  };

  const startRecording = async () => {
    if (disabled || status !== 'idle') return;
    abortedRef.current = false;

    if (!isOnline) {
      onError?.(
        'You appear to be offline. Voice transcription and QUANTA cloud AI require an active internet connection.'
      );
      return;
    }

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      onError?.('Microphone capture requires a secure HTTPS connection (or localhost).');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError?.('Microphone audio recording is not supported in this browser.');
      return;
    }

    try {
      if (navigator.permissions?.query) {
        try {
          const perm = await navigator.permissions.query({
            name: 'microphone' as PermissionName,
          });
          if (perm.state === 'denied') {
            onError?.(
              'Microphone permission is blocked in browser settings. Enable microphone access for this site and try again.'
            );
            return;
          }
        } catch {
          // Permissions API 'microphone' query unsupported in Safari / some browsers; proceed to getUserMedia
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (abortedRef.current) return;

        const blobType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];

        if (audioBlob.size < 250) {
          setStatus('idle');
          onError?.('No audio was captured. Please speak clearly before stopping.');
          return;
        }

        if (audioBlob.size > 5_200_000) {
          setStatus('idle');
          onError?.('Recording exceeded the 5 MB limit. Please record a shorter spoken question.');
          return;
        }

        setStatus('transcribing');
        try {
          const arrayBuffer = await audioBlob.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          let binary = '';
          const chunkSize = 8192;
          for (let i = 0; i < bytes.length; i += chunkSize) {
            const slice = bytes.subarray(i, i + chunkSize);
            binary += String.fromCharCode(...slice);
          }
          const audioBase64 = btoa(binary);
          const cleanMime = blobType.split(';')[0] || 'audio/webm';

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: cleanMime,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(
              typeof data.error === 'string'
                ? data.error
                : 'Audio transcription request failed.'
            );
          }

          const transcript = typeof data.transcript === 'string' ? data.transcript.trim() : '';
          if (!transcript) {
            throw new Error('Could not detect speech in the recording. Please try again.');
          }
          onTranscript(transcript);
        } catch (err) {
          onError?.(
            err instanceof Error ? err.message : 'Unable to transcribe audio right now.'
          );
        } finally {
          if (!abortedRef.current) {
            setStatus('idle');
          }
        }
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setElapsedSec(0);
      setStatus('recording');
    } catch (err) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setStatus('idle');
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        onError?.('Microphone permission was denied. Please allow microphone access to speak.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        onError?.('No microphone hardware was detected on this device.');
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        onError?.('Your microphone is currently busy or unavailable in another application.');
      } else {
        onError?.('Could not access your microphone. Please check browser audio settings.');
      }
    }
  };

  const handleClick = () => {
    if (status === 'recording') {
      stopRecordingAndTranscribe();
    } else if (status === 'idle') {
      void startRecording();
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || status === 'transcribing'}
        title={
          !isOnline
            ? 'Offline: voice transcription requires internet connectivity'
            : status === 'recording'
            ? `Recording (${formatElapsed(elapsedSec)}) — click to stop & transcribe`
            : status === 'transcribing'
            ? 'Transcribing speech...'
            : 'Speak your question (requires internet)'
        }
        aria-label={
          !isOnline
            ? 'Voice input unavailable offline'
            : status === 'recording'
            ? `Stop recording at ${formatElapsed(elapsedSec)}`
            : status === 'transcribing'
            ? 'Transcribing audio'
            : 'Speak question with microphone'
        }
        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 border px-2 transition-colors disabled:opacity-45 ${
          status === 'recording'
            ? 'border-[#FF9933] bg-[#FF9933] text-[#071525]'
            : !isOnline
            ? 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5]/50'
            : 'border-[#55C8F2]/35 bg-[#071525] text-[#55C8F2] hover:border-[#55C8F2] hover:text-white'
        }`}
      >
        {status === 'transcribing' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : status === 'recording' ? (
          <>
            <Square className="h-3.5 w-3.5 fill-current" />
            <span className="font-mono text-[10px] font-bold tabular-nums">
              {formatElapsed(elapsedSec)}
            </span>
          </>
        ) : !isOnline ? (
          <MicOff className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || status === 'transcribing'}
      title={
        !isOnline
          ? 'Offline: voice transcription requires internet connectivity'
          : 'Speak your question into the microphone'
      }
      className={`inline-flex min-h-[44px] items-center gap-2 border px-3 py-2 font-mono text-xs transition-colors disabled:opacity-45 ${
        status === 'recording'
          ? 'border-[#FF9933] bg-[#FF9933] font-semibold text-[#071525]'
          : !isOnline
          ? 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5]/60'
          : 'border-[#55C8F2]/40 bg-[#071525] text-[#55C8F2] hover:border-[#55C8F2] hover:text-white'
      }`}
    >
      {status === 'transcribing' ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Transcribing speech...</span>
        </>
      ) : status === 'recording' ? (
        <>
          <Square className="h-3 w-3 fill-current" />
          <span className="tabular-nums">
            Stop & Transcribe ({formatElapsed(elapsedSec)})
          </span>
        </>
      ) : !isOnline ? (
        <>
          <MicOff className="h-3.5 w-3.5" />
          <span>Voice Offline</span>
        </>
      ) : (
        <>
          <Mic className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
