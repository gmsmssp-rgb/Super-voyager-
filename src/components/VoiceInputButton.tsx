import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  onError?: (errMsg: string) => void;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  onError,
  disabled = false,
  compact = false,
  label = 'Speak Question',
}) => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore cleanup errors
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
    if (!navigator.mediaDevices?.getUserMedia) {
      onError?.('Microphone capture is not supported in this browser.');
      return;
    }

    try {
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
        const blobType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];

        if (audioBlob.size < 250) {
          setStatus('idle');
          onError?.('No audio was captured. Please hold or speak clearly before stopping.');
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
          setStatus('idle');
        }
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setStatus('recording');
    } catch (err) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setStatus('idle');
      onError?.(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow microphone access to speak.'
          : 'Could not access your microphone.'
      );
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
          status === 'recording'
            ? 'Stop recording and transcribe'
            : status === 'transcribing'
            ? 'Transcribing speech...'
            : 'Speak your question (Gemini 3.5 Transcribe)'
        }
        aria-label={
          status === 'recording'
            ? 'Stop recording'
            : status === 'transcribing'
            ? 'Transcribing audio'
            : 'Speak question with microphone'
        }
        className={`inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center border transition-colors disabled:opacity-45 ${
          status === 'recording'
            ? 'border-[#FF9933] bg-[#FF9933] text-[#071525]'
            : 'border-[#55C8F2]/35 bg-[#071525] text-[#55C8F2] hover:border-[#55C8F2] hover:text-white'
        }`}
      >
        {status === 'transcribing' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : status === 'recording' ? (
          <Square className="h-3.5 w-3.5 fill-current" />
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
      className={`inline-flex items-center gap-2 border px-3 py-2 font-mono text-xs transition-colors disabled:opacity-45 ${
        status === 'recording'
          ? 'border-[#FF9933] bg-[#FF9933] font-semibold text-[#071525]'
          : 'border-[#55C8F2]/40 bg-[#071525] text-[#55C8F2] hover:border-[#55C8F2] hover:text-white'
      }`}
    >
      {status === 'transcribing' ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Transcribing...</span>
        </>
      ) : status === 'recording' ? (
        <>
          <Square className="h-3 w-3 fill-current" />
          <span>Stop & Transcribe</span>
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
