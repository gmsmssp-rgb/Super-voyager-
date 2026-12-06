import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ALL_DOCUMENTARY_SUBTITLES,
  DOCUMENTARY_SCENES,
  DOCUMENTARY_TOTAL_DURATION_SEC,
  type DocumentarySceneSpec,
} from '../../data/documentaryData';
import { PROBE_FLEET } from '../../data/missionData';
import { setupSpaceEnvironment } from '../../three/SpaceEnvironment';
import { createSuperVoyagerFleet } from '../../three/spacecraftModels';
import { createSpacecraftTextures } from '../../three/textures';
import {
  Captions,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Mic,
} from 'lucide-react';
import type { DocumentaryAudioState } from '../../utils/documentaryAudioEngine';

export interface DocumentaryCinemaStageProps {
  currentTimeSec: number;
  isPlaying: boolean;
  hasStarted: boolean;
  playbackRate: number;
  audioState: DocumentaryAudioState;
  onPlayPause: () => void;
  onStartDocumentary: () => void;
  onReplay: () => void;
  onSeek: (sec: number) => void;
  onChangeSpeed: (rate: number) => void;
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onChangeVolume: (vol: number) => void;
  onSelectChapter: (scene: DocumentarySceneSpec) => void;
}

const PROBE_DOMAINS_DISPLAY: Record<string, string[]> = {
  'P-01': ['Thermal Plasma', 'Magnetic Fields', 'Energetic Particles & Cosmic Rays'],
  'P-02': ['Magnetic Fields', 'Energetic Particles & Cosmic Rays', 'Interstellar Dust'],
  'P-03': ['Energetic Particles & Cosmic Rays', 'Interstellar Dust', 'Neutral Atoms'],
  'P-04': ['Interstellar Dust', 'Neutral Atoms', 'Plasma Waves'],
  'P-05': ['Neutral Atoms', 'Plasma Waves', 'Thermal Plasma'],
  'P-06': ['Plasma Waves', 'Thermal Plasma', 'Magnetic Fields'],
};

function formatClock(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function createEarthCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#a8d5f7');
    grad.addColorStop(0.14, '#134e8e');
    grad.addColorStop(0.5, '#0b3668');
    grad.addColorStop(0.86, '#134e8e');
    grad.addColorStop(1, '#cbe3fa');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Stylized continental landmasses
    ctx.fillStyle = 'rgba(72, 134, 96, 0.78)';
    const patches = [
      [110, 88, 62, 34],
      [165, 135, 38, 48],
      [270, 72, 85, 42],
      [295, 128, 48, 52],
      [395, 92, 65, 38],
      [420, 155, 36, 26],
    ];
    patches.forEach(([x, y, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle atmospheric cloud swirls
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(
        (i * 47) % 512,
        24 + ((i * 31) % 208),
        34 + (i % 4) * 14,
        6 + (i % 3) * 3,
        0.15,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const DocumentaryCinemaStage: React.FC<DocumentaryCinemaStageProps> = ({
  currentTimeSec,
  isPlaying,
  hasStarted,
  playbackRate,
  audioState,
  onPlayPause,
  onStartDocumentary,
  onReplay,
  onSeek,
  onChangeSpeed,
  onToggleVoice,
  onToggleMusic,
  onChangeVolume,
  onSelectChapter,
}) => {
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [subtitleSize, setSubtitleSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const timeRef = useRef(currentTimeSec);
  timeRef.current = currentTimeSec;

  const activeScene = useMemo(
    () =>
      DOCUMENTARY_SCENES.find(
        (s) => currentTimeSec >= s.startSec && currentTimeSec < s.endSec
      ) || DOCUMENTARY_SCENES[DOCUMENTARY_SCENES.length - 1],
    [currentTimeSec]
  );

  const activeSubtitle = useMemo(() => {
    if (!subtitlesEnabled) return null;
    return (
      ALL_DOCUMENTARY_SUBTITLES.find(
        (c) => currentTimeSec >= c.startSec && currentTimeSec <= c.endSec
      ) || null
    );
  }, [currentTimeSec, subtitlesEnabled]);

  // Active probe highlight in Scene 7 (300..365s)
  const scene7ProbeInfo = useMemo(() => {
    if (currentTimeSec < 300 || currentTimeSec >= 365) return null;
    const elapsed = currentTimeSec - 300;
    const idx = Math.min(5, Math.max(0, Math.floor((elapsed - 8) / 9)));
    if (elapsed < 8) return null;
    const probe = PROBE_FLEET[idx];
    if (!probe) return null;
    return {
      shortId: `P${idx + 1}`,
      probeId: probe.id,
      domains: PROBE_DOMAINS_DISPLAY[probe.id] || probe.domainNames,
    };
  }, [currentTimeSec]);

  // Scene 5 telemetry counter (115 AU -> 182 AU crossing 173.14 AU)
  const scene5Telemetry = useMemo(() => {
    const t = Math.max(0, Math.min(1, (currentTimeSec - 200) / 55));
    const au = 122 + t * 58; // sweeps through 173.14 AU near t=0.88 -> cap cleanly at 173.14 milestone plateau
    const displayAu = t > 0.72 ? 173.14 : au;
    const kmBillions = (displayAu * 149597870.7) / 1e9;
    const lightHours = (displayAu * 499.005) / 3600;
    return {
      au: displayAu,
      kmBillions,
      lightHours,
      reachedBenchmark: t >= 0.65,
    };
  }, [currentTimeSec]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = stageWrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen browser blocks
    }
  };

  // Mount Three.js continuous documentary engine ONLY after documentary starts (avoid heavy load pre-poster)
  useEffect(() => {
    if (!hasStarted) return;
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL hardware context could not be initialized for the 3D documentary.');
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 320);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const textures = createSpacecraftTextures(maxAniso);
    const envRig = setupSpaceEnvironment(scene, renderer, textures);

    // 1. Central Super Voyager Fleet (exact MC-00 + P-01..P-06 continuity!)
    const fleet = createSuperVoyagerFleet(textures);
    scene.add(fleet.root);

    // Store each probe's deployed formation target from createSuperVoyagerFleet
    const probeDeployedTargets: Record<string, THREE.Vector3> = {};
    const probeStowedTargets: Record<string, THREE.Vector3> = {};
    PROBE_FLEET.forEach((p, idx) => {
      const asm = fleet.probes[p.id];
      if (asm) {
        probeDeployedTargets[p.id] = asm.root.position.clone();
        const angle = (p.angleDeg * Math.PI) / 180;
        probeStowedTargets[p.id] = new THREE.Vector3(
          Math.cos(angle) * 1.38,
          -0.42 + (idx % 2) * 0.08,
          Math.sin(angle) * 1.38
        );
      }
    });

    // 2. Earth + Atmosphere Group (Scenes 1, 2, 3, receding in 4)
    const earthTex = createEarthCanvasTexture();
    const earthGroup = new THREE.Group();
    const earthGeo = new THREE.SphereGeometry(3.4, 48, 32);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const atmoGeo = new THREE.SphereGeometry(3.56, 36, 24);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x55c8f2,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    earthGroup.add(atmoMesh);
    scene.add(earthGroup);

    // 3. Sun & Solar System Rings Group (Scenes 1, 4)
    const solarGroup = new THREE.Group();
    const sunGeo = new THREE.SphereGeometry(1.15, 28, 20);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    solarGroup.add(sunMesh);

    const orbitRadii = [2.4, 3.6, 5.2, 7.8, 11.4, 15.6];
    const orbitDisposables: THREE.BufferGeometry[] = [];
    const orbitMat = new THREE.MeshBasicMaterial({
      color: 0x55c8f2,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    orbitRadii.forEach((r) => {
      const rg = new THREE.RingGeometry(r - 0.03, r + 0.03, 72);
      orbitDisposables.push(rg);
      const rm = new THREE.Mesh(rg, orbitMat);
      rm.rotation.x = Math.PI / 2;
      solarGroup.add(rm);
    });
    scene.add(solarGroup);

    // 4. Conceptual Multi-Stage Launch Rocket Assembly (Scene 2)
    const rocketGroup = new THREE.Group();
    const rocketBodyMat = new THREE.MeshStandardMaterial({
      color: 0xe6edf5,
      roughness: 0.38,
      metalness: 0.25,
    });
    const rocketSlateMat = new THREE.MeshStandardMaterial({
      color: 0x26384d,
      roughness: 0.45,
      metalness: 0.45,
    });
    const plumeMat = new THREE.MeshBasicMaterial({
      color: 0xffaa44,
      transparent: true,
      opacity: 0.85,
    });

    const stage1Group = new THREE.Group();
    const stage1Geo = new THREE.CylinderGeometry(0.46, 0.5, 4.4, 24);
    const stage1Mesh = new THREE.Mesh(stage1Geo, rocketBodyMat);
    stage1Mesh.position.y = -2.2;
    stage1Group.add(stage1Mesh);

    const engineBellGeo = new THREE.CylinderGeometry(0.18, 0.34, 0.6, 18);
    const engineBell = new THREE.Mesh(engineBellGeo, rocketSlateMat);
    engineBell.position.y = -4.6;
    stage1Group.add(engineBell);

    const plumeGeo = new THREE.ConeGeometry(0.45, 3.2, 18);
    const plumeMesh = new THREE.Mesh(plumeGeo, plumeMat);
    plumeMesh.rotation.x = Math.PI;
    plumeMesh.position.y = -6.3;
    stage1Group.add(plumeMesh);
    rocketGroup.add(stage1Group);

    const stage2Group = new THREE.Group();
    const stage2Geo = new THREE.CylinderGeometry(0.42, 0.46, 1.8, 24);
    const stage2Mesh = new THREE.Mesh(stage2Geo, rocketSlateMat);
    stage2Mesh.position.y = 0.9;
    stage2Group.add(stage2Mesh);

    const fairingLeftGeo = new THREE.CylinderGeometry(0.1, 0.44, 2.2, 16, 1, false, 0, Math.PI);
    const fairingLeft = new THREE.Mesh(fairingLeftGeo, rocketBodyMat);
    fairingLeft.position.set(0, 2.9, 0);
    stage2Group.add(fairingLeft);

    const fairingRight = new THREE.Mesh(fairingLeftGeo, rocketBodyMat);
    fairingRight.rotation.y = Math.PI;
    fairingRight.position.set(0, 2.9, 0);
    stage2Group.add(fairingRight);
    rocketGroup.add(stage2Group);

    // Launchpad Gantry Silhouette
    const padGroup = new THREE.Group();
    const padBaseGeo = new THREE.BoxGeometry(3.6, 0.35, 3.6);
    const padBase = new THREE.Mesh(padBaseGeo, rocketSlateMat);
    padBase.position.y = -5.05;
    padGroup.add(padBase);

    const towerGeo = new THREE.BoxGeometry(0.45, 7.6, 0.45);
    const tower = new THREE.Mesh(towerGeo, rocketSlateMat);
    tower.position.set(-1.35, -1.2, -0.4);
    padGroup.add(tower);
    rocketGroup.add(padGroup);

    scene.add(rocketGroup);

    // 5. Heliopause & One-Light-Day Benchmark Rings (Scenes 4 & 5)
    const boundaryGroup = new THREE.Group();
    const helioGeo = new THREE.SphereGeometry(14, 36, 24);
    const helioMat = new THREE.MeshBasicMaterial({
      color: 0x55c8f2,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const helioMesh = new THREE.Mesh(helioGeo, helioMat);
    boundaryGroup.add(helioMesh);

    const benchmarkRingGeo = new THREE.TorusGeometry(6.8, 0.04, 12, 96);
    const benchmarkRingMat = new THREE.MeshBasicMaterial({
      color: 0xff9933,
      transparent: true,
      opacity: 0.72,
    });
    const benchmarkRing = new THREE.Mesh(benchmarkRingGeo, benchmarkRingMat);
    benchmarkRing.rotation.x = Math.PI / 2;
    boundaryGroup.add(benchmarkRing);
    scene.add(boundaryGroup);

    // 6. Scene 8 Illustrative Field Particles & Telemetry Pulse Ring
    const fieldGroup = new THREE.Group();
    const waveParticleCount = envRig.isSoftwareGl ? 180 : 420;
    const wavePos = new Float32Array(waveParticleCount * 3);
    const waveCol = new Float32Array(waveParticleCount * 3);
    const cList = [
      new THREE.Color(0x55c8f2),
      new THREE.Color(0xff9933),
      new THREE.Color(0x73d99f),
      new THREE.Color(0xa78bfa),
    ];
    for (let i = 0; i < waveParticleCount; i++) {
      wavePos[i * 3] = (Math.random() - 0.5) * 18;
      wavePos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      wavePos[i * 3 + 2] = (Math.random() - 0.5) * 18;
      const cc = cList[i % cList.length];
      waveCol[i * 3] = cc.r;
      waveCol[i * 3 + 1] = cc.g;
      waveCol[i * 3 + 2] = cc.b;
    }
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePos, 3));
    waveGeo.setAttribute('color', new THREE.BufferAttribute(waveCol, 3));
    const waveMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const wavePoints = new THREE.Points(waveGeo, waveMat);
    fieldGroup.add(wavePoints);
    scene.add(fieldGroup);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 300);
        const h = Math.max(entry.contentRect.height, 220);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const camGoalPos = new THREE.Vector3(0, 3, 12);
    const camGoalTarget = new THREE.Vector3(0, 0, 0);
    const clock = new THREE.Clock();
    let disposed = false;
    let rafId = 0;

    // Pre-allocated vectors for zero-GC updates
    const _vA = new THREE.Vector3();

    const applyTimelinePose = (tSec: number, dt: number) => {
      // Defaults reset cleanly before scene-specific overrides
      earthGroup.visible = false;
      solarGroup.visible = false;
      rocketGroup.visible = false;
      boundaryGroup.visible = false;
      fieldGroup.visible = false;
      fleet.root.visible = true;
      fleet.architectureOverlay.visible = false;
      scene.background = new THREE.Color(0x040b14);

      // Probe separation progress: 0 = stowed inside/near MC-00, 1 = deployed ring
      let deployFactor = 0;
      if (tSec >= 308 && tSec < 365) {
        deployFactor = THREE.MathUtils.clamp((tSec - 308) / 52, 0, 1);
      } else if (tSec >= 365) {
        deployFactor = 1 + Math.min(0.65, (tSec - 365) / 85);
      }

      PROBE_FLEET.forEach((p, idx) => {
        const asm = fleet.probes[p.id];
        if (!asm) return;
        const stowed = probeStowedTargets[p.id];
        const deployed = probeDeployedTargets[p.id];
        if (!stowed || !deployed) return;

        // Stagger probe separation one-by-one during Scene 7 (308..362s)
        let localFrac = 0;
        if (tSec < 308) {
          localFrac = 0;
        } else if (tSec < 365) {
          const probeStart = 308 + idx * 9;
          localFrac = THREE.MathUtils.clamp((tSec - probeStart) / 7.5, 0, 1);
        } else {
          localFrac = 1 + Math.min(0.75, (tSec - 365) / 80);
        }

        _vA.copy(stowed).lerp(deployed, Math.min(1, localFrac));
        if (localFrac > 1) {
          _vA.multiplyScalar(1 + (localFrac - 1) * 0.45);
        }
        asm.root.position.copy(_vA);
        asm.root.visible = tSec >= 100;
      });

      // SCENE 1 (0..50s): The Vision
      if (tSec < 50) {
        const p = tSec / 50;
        fleet.root.visible = false;
        earthGroup.visible = true;
        earthGroup.position.set(-2.2, -0.4, 0);
        earthGroup.scale.setScalar(0.95);
        earthMesh.rotation.y = p * 1.1;

        solarGroup.visible = p > 0.25;
        solarGroup.position.set(6.5, 1.2, -16);
        solarGroup.scale.setScalar(0.55);

        camGoalTarget.set(THREE.MathUtils.lerp(-2.2, 1.6, p), 0.1, THREE.MathUtils.lerp(0, -6, p));
        camGoalPos.set(
          THREE.MathUtils.lerp(0.5, 4.5, p),
          THREE.MathUtils.lerp(1.4, 6.2, p),
          THREE.MathUtils.lerp(10.5, 14.5, p)
        );
      }
      // SCENE 2 (50..100s): The Launch
      else if (tSec < 100) {
        const lt = tSec - 50; // 0..50s
        rocketGroup.visible = true;
        earthGroup.visible = true;

        // Atmospheric blue sky during climb (lt 10..26) fading back to vacuum
        if (lt > 10 && lt < 27) {
          const skyAlpha = Math.sin(((lt - 10) / 17) * Math.PI) * 0.55;
          (scene.background as THREE.Color).setRGB(0.02 + skyAlpha * 0.08, 0.04 + skyAlpha * 0.24, 0.08 + skyAlpha * 0.52);
        }

        const ascent = lt < 10 ? 0 : Math.pow((lt - 10) / 40, 1.45) * 18;
        rocketGroup.position.set(0, ascent, 0);
        padGroup.position.set(0, -ascent, 0);
        padGroup.visible = lt < 24;

        plumeMesh.visible = lt >= 9.5 && lt < 36;
        plumeMesh.scale.set(1, 0.7 + Math.sin(lt * 25) * 0.18, 1);

        // Stage 1 separation at lt=26
        const sep1 = THREE.MathUtils.clamp((lt - 26) / 10, 0, 1);
        stage1Group.position.set(-sep1 * 1.4, -sep1 * 7.5, -sep1 * 1.2);
        stage1Group.rotation.z = sep1 * 0.35;

        // Fairing separation & MC-00 reveal at lt=36
        const sepFairing = THREE.MathUtils.clamp((lt - 36) / 8, 0, 1);
        fairingLeft.position.set(-sepFairing * 2.4, 2.9 - sepFairing * 0.8, 0);
        fairingLeft.rotation.z = sepFairing * 0.45;
        fairingRight.position.set(sepFairing * 2.4, 2.9 - sepFairing * 0.8, 0);
        fairingRight.rotation.z = -sepFairing * 0.45;

        fleet.root.visible = lt >= 36;
        fleet.root.position.set(0, ascent + 2.4 + sepFairing * 1.6, 0);
        fleet.root.scale.setScalar(0.32);

        earthGroup.position.set(0, -11.5 - ascent * 0.4, -18);
        earthGroup.scale.setScalar(2.6);

        camGoalTarget.set(0, ascent + 0.8, 0);
        camGoalPos.set(
          THREE.MathUtils.lerp(5.8, 4.2, lt / 50),
          ascent + THREE.MathUtils.lerp(-1.5, 2.8, lt / 50),
          THREE.MathUtils.lerp(10.8, 7.6, lt / 50)
        );
      }
      // SCENE 3 (100..150s): Spacecraft Initialisation
      else if (tSec < 150) {
        const p = (tSec - 100) / 50;
        fleet.root.position.set(0, 0, 0);
        fleet.root.scale.setScalar(1);
        fleet.root.rotation.y = p * 0.9;

        earthGroup.visible = true;
        earthGroup.position.set(-8.5 - p * 4, -3.5, -14 - p * 6);
        earthGroup.scale.setScalar(1.3);

        camGoalTarget.set(0, 0.25, 0);
        camGoalPos.set(
          Math.cos(p * 1.4) * 5.6,
          1.9 + Math.sin(p * 1.2) * 0.8,
          Math.sin(p * 1.4) * 5.6 + 2.2
        );
      }
      // SCENE 4 (150..200s): Journey Through the Solar System
      else if (tSec < 200) {
        const p = (tSec - 150) / 50;
        fleet.root.position.set(0, 0, 0);
        fleet.root.scale.setScalar(0.9);
        fleet.root.rotation.y = 0.9 + p * 0.4;

        solarGroup.visible = true;
        solarGroup.position.set(-10 - p * 18, -1.5, -12 - p * 22);
        solarGroup.scale.setScalar(THREE.MathUtils.lerp(1.2, 0.45, p));

        boundaryGroup.visible = true;
        boundaryGroup.position.set(16 - p * 18, 0, -4);
        helioMesh.visible = true;
        benchmarkRing.visible = false;

        camGoalTarget.set(0, 0, 0);
        camGoalPos.set(5.5 - p * 2.2, 2.8 + p * 1.4, 8.8 + p * 2.5);
      }
      // SCENE 5 (200..255s): One-Light-Day Benchmark
      else if (tSec < 255) {
        const p = (tSec - 200) / 55;
        fleet.root.position.set(0, 0, 0);
        fleet.root.scale.setScalar(1.0);
        fleet.root.rotation.y += dt * 0.14;

        boundaryGroup.visible = true;
        boundaryGroup.position.set(0, 0, (0.65 - p) * 24);
        helioMesh.visible = false;
        benchmarkRing.visible = true;

        camGoalTarget.set(0, 0.2, 0);
        camGoalPos.set(4.8 - p * 1.2, 2.3, 7.6);
      }
      // SCENE 6 (255..300s): Extended Mothercraft Operations
      else if (tSec < 300) {
        const p = (tSec - 255) / 45;
        fleet.root.position.set(0, 0, 0);
        fleet.root.scale.setScalar(1.08);
        fleet.root.rotation.y = 1.6 + p * 1.2;

        camGoalTarget.set(0, 0.4, 0);
        camGoalPos.set(Math.sin(p * Math.PI) * 4.2 + 2.8, 1.8, 5.4);
      }
      // SCENE 7 (300..365s): Deployment of the Six Probes
      else if (tSec < 365) {
        const p = (tSec - 300) / 65;
        fleet.root.position.set(0, 0, 0);
        fleet.root.scale.setScalar(1.0);
        fleet.root.rotation.y = p * 0.65;
        fleet.architectureOverlay.visible = p > 0.2;

        camGoalTarget.set(0, 0, 0);
        camGoalPos.set(
          THREE.MathUtils.lerp(5.2, 8.4, p),
          THREE.MathUtils.lerp(2.6, 5.4, p),
          THREE.MathUtils.lerp(6.8, 10.6, p)
        );
      }
      // SCENE 8 (365..410s): Distributed Scientific Exploration
      else if (tSec < 410) {
        const p = (tSec - 365) / 45;
        fleet.root.position.set(0, 0, 0);
        fleet.architectureOverlay.visible = true;
        fieldGroup.visible = true;
        wavePoints.rotation.y += dt * 0.09;

        camGoalTarget.set(0, 0, 0);
        camGoalPos.set(9.2 * Math.cos(p * 0.7), 4.8, 11.4 * Math.sin(p * 0.7) + 5.5);
      }
      // SCENE 9 (410..450s): The Future of Exploration
      else {
        const p = (tSec - 410) / 40;
        fleet.root.position.set(0, 0, 0);
        fleet.architectureOverlay.visible = true;
        fleet.root.rotation.y += dt * 0.06;

        camGoalTarget.set(0, 0, 0);
        camGoalPos.set(
          THREE.MathUtils.lerp(7.5, 13.5, p),
          THREE.MathUtils.lerp(4.4, 8.2, p),
          THREE.MathUtils.lerp(11.0, 21.0, p)
        );
      }

      if (dt === 0 || reducedMotion) {
        camera.position.copy(camGoalPos);
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 3.8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 3.8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 3.8, dt);
      }
      camera.lookAt(camGoalTarget);

      if (!reducedMotion) {
        envRig.starsPrimary.rotation.y += dt * 0.008;
        envRig.starsSecondary.rotation.y -= dt * 0.004;
      }
    };

    const renderFrame = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      applyTimelinePose(timeRef.current, dt);
      renderer.render(scene, camera);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            window.setTimeout(cb, 80);
          }
        };
        window.setTimeout(poll, 5);
      } else {
        window.setTimeout(cb, 32);
      }
    };

    const loop = () => {
      if (disposed) return;
      renderFrame();
      if (envRig.isSoftwareGl) {
        afterDraw(() => {
          if (!disposed) rafId = requestAnimationFrame(loop);
        });
      } else {
        rafId = requestAnimationFrame(loop);
      }
    };

    applyTimelinePose(timeRef.current, 0);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      fleet.dispose();
      envRig.dispose();
      textures.dispose();
      earthTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      sunGeo.dispose();
      sunMat.dispose();
      orbitDisposables.forEach((g) => g.dispose());
      orbitMat.dispose();
      stage1Geo.dispose();
      engineBellGeo.dispose();
      plumeGeo.dispose();
      stage2Geo.dispose();
      fairingLeftGeo.dispose();
      padBaseGeo.dispose();
      towerGeo.dispose();
      rocketBodyMat.dispose();
      rocketSlateMat.dispose();
      plumeMat.dispose();
      helioGeo.dispose();
      helioMat.dispose();
      benchmarkRingGeo.dispose();
      benchmarkRingMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hasStarted]);

  const progressPct = (currentTimeSec / DOCUMENTARY_TOTAL_DURATION_SEC) * 100;
  const countdownRemaining =
    currentTimeSec >= 50 && currentTimeSec < 61
      ? Math.max(0, Math.ceil(60 - currentTimeSec))
      : null;

  return (
    <div
      ref={stageWrapperRef}
      className="flex flex-col border border-[#55C8F2]/35 bg-[#040B14] shadow-2xl"
    >
      {/* 16:9 Cinema Stage */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#040B14]">
        {/* Poster Screen before visitor begins documentary */}
        {!hasStarted && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_60%_35%,rgba(85,200,242,0.16),rgba(7,21,37,0.96)_62%,#040B14_100%)] p-6 text-center">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF9933]">
                SUPER VOYAGER · Nine-Scene Continuous Aerospace Documentary
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                THE MISSION JOURNEY — FROM EARTH TO THE INTERSTELLAR FRONTIER
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#B8C6D5] sm:text-sm">
                7:30 continuous 3D simulation film · Gemini narration & dynamic score · Synchronised English subtitles · Grounded in SV-001A / SV-001A-Q3B-3
              </p>

              <button
                type="button"
                onClick={onStartDocumentary}
                className="mt-6 inline-flex items-center gap-2.5 border border-[#55C8F2] bg-[#55C8F2] px-7 py-3 font-display text-sm font-bold uppercase tracking-wider text-[#071525] transition-colors hover:bg-white"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Play Documentary (07:30)</span>
              </button>

              <div className="mt-5 font-mono text-[10px] text-[#B8C6D5]/80">
                Audio starts only after interaction · All mission spacecraft & trajectories shown are conceptual proposals
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Three.js Canvas Mount */}
        <div ref={canvasHostRef} className="h-full w-full" />

        {webglError && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#040B14] p-6 text-center">
            <div className="max-w-md border border-[#FF9933]/45 bg-[#071525] p-5 text-xs text-[#B8C6D5]">
              {webglError}
            </div>
          </div>
        )}

        {/* Top Scene Telemetry Header Overlay (Solid dark surface — NO backdrop-blur over WebGL) */}
        {hasStarted && (
          <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-wrap items-start justify-between gap-2">
            <div className="border border-[#55C8F2]/30 bg-[#071525]/92 px-3 py-1.5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                {activeScene.chapterLabel} · {activeScene.epistemicTag}
              </div>
              <div className="font-display text-xs font-bold text-white sm:text-sm">
                {activeScene.title}
              </div>
            </div>

            <div className="border border-[#55C8F2]/25 bg-[#071525]/90 px-3 py-1.5 font-mono text-[10px] text-[#B8C6D5]">
              CONCEPTUAL MISSION VISUALISATION · NOT AN OPERATIONAL SPACECRAFT
            </div>
          </div>
        )}

        {/* Scene 1 Cinematic Title Overlay */}
        {hasStarted && currentTimeSec >= 18 && currentTimeSec < 48 && (
          <div className="pointer-events-none absolute inset-x-6 top-1/3 z-10 text-center">
            <div className="inline-block bg-[#040B14]/82 px-6 py-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#55C8F2]">
                Proposed Distributed Deep-Space Architecture
              </div>
              <div className="mt-1 font-display text-3xl font-bold tracking-wider text-white sm:text-5xl">
                SUPER VOYAGER
              </div>
              <div className="mt-2 font-mono text-xs tracking-widest text-[#FF9933]">
                OBJECTIVE: ONE LIGHT-DAY WITHIN 25 YEARS
              </div>
            </div>
          </div>
        )}

        {/* Scene 2 Countdown */}
        {hasStarted && currentTimeSec >= 50 && currentTimeSec < 100 && (
          <div className="pointer-events-none absolute right-4 top-20 z-10 border border-[#FF9933]/50 bg-[#071525]/92 px-3.5 py-2 font-mono text-xs text-white tabular-nums">
            {countdownRemaining !== null
              ? `CONCEPTUAL IGNITION IN T−00:${String(countdownRemaining).padStart(2, '0')}`
              : `CONCEPTUAL ASCENT · T+00:${String(Math.floor(currentTimeSec - 60)).padStart(2, '0')}`}
          </div>
        )}

        {/* Scene 5 One-Light-Day Benchmark Display */}
        {hasStarted && currentTimeSec >= 200 && currentTimeSec < 255 && (
          <div className="pointer-events-none absolute left-4 top-20 z-10 max-w-md border border-[#FF9933]/55 bg-[#071525]/94 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
              Deep-Space Distance Counter (Illustrative Cruise)
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
              {scene5Telemetry.au.toFixed(2)} AU · {scene5Telemetry.kmBillions.toFixed(2)} B km ·{' '}
              {scene5Telemetry.lightHours.toFixed(1)} light-hr
            </div>
            {scene5Telemetry.reachedBenchmark && (
              <div className="mt-2 border-t border-[#FF9933]/35 pt-2">
                <div className="font-mono text-xs font-bold text-[#FF9933]">
                  ONE LIGHT-DAY ≈ 25.9 BILLION KILOMETRES
                </div>
                <div className="mt-0.5 font-mono text-[11px] font-semibold text-white">
                  PROPOSED BENCHMARK: ONE LIGHT-DAY WITHIN 25 YEARS
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-[#B8C6D5]">
                  Performance objective (~32.85 km/s avg) — not an already demonstrated capability.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scene 7 Active Probe Highlight Badge */}
        {hasStarted && scene7ProbeInfo && (
          <div className="pointer-events-none absolute left-4 top-20 z-10 max-w-xs border border-[#55C8F2]/60 bg-[#071525]/94 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
              Probe Separation Sequence
            </div>
            <div className="mt-1 font-display text-lg font-bold text-white">
              {scene7ProbeInfo.shortId} ({scene7ProbeInfo.probeId})
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-[#55C8F2]">
              {scene7ProbeInfo.domains.map((d) => (
                <li key={d}>• {d}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Scene 8 Illustrative Visualisation Banner */}
        {hasStarted && currentTimeSec >= 365 && currentTimeSec < 410 && (
          <div className="pointer-events-none absolute right-4 top-20 z-10 border border-[#73D99F]/45 bg-[#071525]/92 px-3 py-1.5 font-mono text-[10px] text-[#73D99F]">
            Illustrative Physical Phenomenon Visualisation · Not Actual Mission Telemetry
          </div>
        )}

        {/* Scene 9 Closing Emblem */}
        {hasStarted && currentTimeSec >= 426 && (
          <div className="pointer-events-none absolute inset-x-6 top-1/3 z-10 text-center">
            <div className="inline-block border border-[#55C8F2]/40 bg-[#040B14]/88 px-6 py-5">
              <div className="font-display text-3xl font-bold tracking-[0.2em] text-white sm:text-4xl">
                SUPER VOYAGER
              </div>
              <div className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-[#FF9933]">
                BEYOND THE SOLAR SYSTEM. TOWARDS A NEW FRONTIER OF SCIENTIFIC EXPLORATION.
              </div>
            </div>
          </div>
        )}

        {/* Synchronised Bottom-Centred English Subtitles */}
        {hasStarted && activeSubtitle && (
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex justify-center">
            <div
              className={`max-w-3xl bg-[#040B14]/90 px-4 py-2 text-center font-sans leading-snug text-white shadow-lg ${
                subtitleSize === 'sm'
                  ? 'text-xs'
                  : subtitleSize === 'lg'
                  ? 'text-base sm:text-lg'
                  : 'text-sm sm:text-base'
              }`}
            >
              {activeSubtitle.text}
            </div>
          </div>
        )}
      </div>

      {/* Player Timeline & Controls */}
      <div className="border-t border-[#55C8F2]/25 bg-[#0A1B2E] px-4 py-3">
        {/* Scrubbing Bar */}
        <div className="relative flex items-center gap-3">
          <span className="font-mono text-xs text-[#55C8F2] tabular-nums">
            {formatClock(currentTimeSec)}
          </span>
          <div className="relative flex-1">
            <input
              type="range"
              min={0}
              max={DOCUMENTARY_TOTAL_DURATION_SEC}
              step={0.5}
              value={currentTimeSec}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              aria-label="Documentary timeline scrubber"
              className="h-2 w-full cursor-pointer accent-[#55C8F2]"
              style={{
                background: `linear-gradient(to right, #55C8F2 0%, #55C8F2 ${progressPct}%, #10243C ${progressPct}%, #10243C 100%)`,
              }}
            />
          </div>
          <span className="font-mono text-xs text-[#B8C6D5] tabular-nums">
            {formatClock(DOCUMENTARY_TOTAL_DURATION_SEC)}
          </span>
        </div>

        {/* Control Buttons Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={hasStarted ? onPlayPause : onStartDocumentary}
              className="inline-flex items-center gap-1.5 border border-[#55C8F2] bg-[#55C8F2] px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#071525] hover:bg-white"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1 border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-1.5 font-mono text-[11px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>

            {/* Playback Speed */}
            <div className="flex items-center border border-[#55C8F2]/25 bg-[#071525]">
              {[0.75, 1, 1.25, 1.5].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onChangeSpeed(spd)}
                  className={`px-2 py-1.5 font-mono text-[10px] tabular-nums ${
                    Math.abs(playbackRate - spd) < 0.01
                      ? 'bg-[#18344F] font-bold text-[#55C8F2]'
                      : 'text-[#B8C6D5] hover:text-white'
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Voice Toggle */}
            <button
              type="button"
              onClick={onToggleVoice}
              title="Toggle Gemini Documentary Voice-Over"
              className={`inline-flex items-center gap-1 border px-2.5 py-1.5 font-mono text-[11px] ${
                audioState.voiceEnabled
                  ? 'border-[#55C8F2]/60 bg-[#10243C] text-[#55C8F2]'
                  : 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5]/60'
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Voice {audioState.voiceEnabled ? 'On' : 'Off'}</span>
            </button>

            {/* Music Toggle */}
            <button
              type="button"
              onClick={onToggleMusic}
              title="Toggle Cinematic Background Score"
              className={`inline-flex items-center gap-1 border px-2.5 py-1.5 font-mono text-[11px] ${
                audioState.musicEnabled
                  ? 'border-[#FF9933]/60 bg-[#10243C] text-[#FF9933]'
                  : 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5]/60'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              <span>Score {audioState.musicEnabled ? 'On' : 'Off'}</span>
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5 border border-[#55C8F2]/25 bg-[#071525] px-2 py-1">
              {audioState.volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5 text-[#B8C6D5]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#55C8F2]" />
              )}
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioState.volume}
                onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                aria-label="Documentary audio volume"
                className="h-1 w-16 cursor-pointer accent-[#55C8F2]"
              />
            </div>

            {/* Subtitles Toggle & Size */}
            <button
              type="button"
              onClick={() => setSubtitlesEnabled((s) => !s)}
              className={`inline-flex items-center gap-1 border px-2.5 py-1.5 font-mono text-[11px] ${
                subtitlesEnabled
                  ? 'border-[#73D99F]/60 bg-[#10243C] text-[#73D99F]'
                  : 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5]/60'
              }`}
            >
              <Captions className="h-3.5 w-3.5" />
              <span>CC {subtitlesEnabled ? 'EN' : 'Off'}</span>
            </button>

            {subtitlesEnabled && (
              <div className="flex items-center border border-[#55C8F2]/25 bg-[#071525]">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSubtitleSize(sz)}
                    className={`px-1.5 py-1.5 font-mono text-[10px] uppercase ${
                      subtitleSize === sz ? 'bg-[#18344F] text-white' : 'text-[#B8C6D5]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label="Toggle fullscreen documentary player"
              className="border border-[#55C8F2]/30 bg-[#071525] p-1.5 text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Voice Status Note */}
        {audioState.voiceNote && (
          <div className="mt-2 font-mono text-[10px] text-[#FF9933]">
            {audioState.voiceNote}
          </div>
        )}
      </div>

      {/* 9-Chapter Strip directly below Player */}
      <div className="border-t border-[#55C8F2]/20 bg-[#071525] p-3">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#B8C6D5]">
          Mission Documentary Chapters (Click to Jump)
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-9">
          {DOCUMENTARY_SCENES.map((scene) => {
            const isActive = scene.sceneNumber === activeScene.sceneNumber;
            return (
              <button
                key={scene.sceneNumber}
                type="button"
                onClick={() => onSelectChapter(scene)}
                className={`border px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? 'border-[#55C8F2] bg-[#10243C] text-white'
                    : 'border-[#55C8F2]/15 bg-[#040B14] text-[#B8C6D5] hover:border-[#55C8F2]/45 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className={isActive ? 'text-[#FF9933]' : 'text-[#55C8F2]'}>
                    {scene.chapterCode}
                  </span>
                  <span className="tabular-nums text-[#B8C6D5]/75">
                    {formatClock(scene.startSec)}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[11px] font-semibold">
                  {scene.chapterLabel.replace(/^\d+ — /, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
