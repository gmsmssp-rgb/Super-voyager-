import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MOTHERCRAFT_SUBSYSTEMS } from '../data/explorer3dData';
import { PROBE_FLEET } from '../data/missionData';
import { setupSpaceEnvironment } from '../three/SpaceEnvironment';
import { createSuperVoyagerFleet, type CraftAssembly, type FleetSceneGraph } from '../three/spacecraftModels';
import { createSpacecraftTextures } from '../three/textures';
import type { CameraPreset, ExplorerMode, SpacecraftCraftId } from '../types/mission';

interface SpacecraftViewportProps {
  mode: ExplorerMode;
  selectedCraft: SpacecraftCraftId;
  selectedSubsystemId: string | null;
  cameraPreset: CameraPreset;
  presetTrigger: number;
  resetTrigger: number;
  zoomTrigger: { dir: 1 | -1; seq: number };
  autoRotate: boolean;
  explodeAmount: number;
  onSelectPart: (craftId: SpacecraftCraftId, subsystemId: string | null) => void;
}

const PRESET_VECTORS: Record<CameraPreset, THREE.Vector3> = {
  iso: new THREE.Vector3(0.68, 0.44, 0.82).normalize(),
  front: new THREE.Vector3(0, 0.14, 1).normalize(),
  side: new THREE.Vector3(1, 0.14, 0).normalize(),
  top: new THREE.Vector3(0.01, 1, 0.08).normalize(),
  rear: new THREE.Vector3(0, 0.14, -1).normalize(),
};

function getTargetCraftAssembly(
  fleet: FleetSceneGraph,
  craftId: SpacecraftCraftId
): CraftAssembly {
  if (craftId === 'MC-00') return fleet.mothercraft;
  return fleet.probes[craftId] || fleet.mothercraft;
}

function getCameraDistanceForView(
  mode: ExplorerMode,
  craftId: SpacecraftCraftId,
  subsystemId: string | null
): number {
  if (mode === 'full' || mode === 'architecture') return 11.2;
  if (mode === 'exploded') return craftId === 'MC-00' ? 7.2 : 10.2;
  if (mode === 'payload') return craftId === 'MC-00' ? 5.6 : 3.1;
  if (mode === 'mothercraft') return subsystemId ? 3.9 : 5.4;
  if (mode === 'probe') return 2.85;
  return 10.5;
}

export const SpacecraftViewport: React.FC<SpacecraftViewportProps> = ({
  mode,
  selectedCraft,
  selectedSubsystemId,
  cameraPreset,
  presetTrigger,
  resetTrigger,
  zoomTrigger,
  autoRotate,
  explodeAmount,
  onSelectPart,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Latest React props kept in ref so animation loop reads cleanly without remounting WebGL
  const stateRef = useRef({
    mode,
    selectedCraft,
    selectedSubsystemId,
    cameraPreset,
    autoRotate,
    explodeAmount,
    onSelectPart,
  });
  stateRef.current = {
    mode,
    selectedCraft,
    selectedSubsystemId,
    cameraPreset,
    autoRotate,
    explodeAmount,
    onSelectPart,
  };

  // Camera transition target refs
  const camTransitionRef = useRef({
    active: true,
    goalTarget: new THREE.Vector3(0, 0, 0),
    goalPos: new THREE.Vector3(6.8, 4.4, 8.2),
  });

  const fleetRef = useRef<FleetSceneGraph | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Trigger camera framing whenever craft, mode, subsystem, preset, or reset changes
  useEffect(() => {
    const fleet = fleetRef.current;
    if (!fleet) return;

    const effectiveCraft: SpacecraftCraftId =
      mode === 'mothercraft'
        ? 'MC-00'
        : mode === 'probe' && selectedCraft === 'MC-00'
        ? 'P-01'
        : selectedCraft;

    const targetPos = new THREE.Vector3(0, 0, 0);
    if (mode === 'probe' || (effectiveCraft !== 'MC-00' && (mode === 'payload' || mode === 'exploded'))) {
      const probeAssembly = fleet.probes[effectiveCraft];
      if (probeAssembly) {
        targetPos.copy(probeAssembly.defaultTarget);
      }
    } else if (effectiveCraft === 'MC-00' && selectedSubsystemId && (mode === 'mothercraft' || mode === 'payload')) {
      const subSpec = MOTHERCRAFT_SUBSYSTEMS.find((s) => s.id === selectedSubsystemId);
      if (subSpec) {
        targetPos.set(subSpec.focusOffset[0], subSpec.focusOffset[1], subSpec.focusOffset[2]);
      }
    }

    const dir = PRESET_VECTORS[cameraPreset] || PRESET_VECTORS.iso;
    const dist = getCameraDistanceForView(mode, effectiveCraft, selectedSubsystemId);

    camTransitionRef.current.goalTarget.copy(targetPos);
    camTransitionRef.current.goalPos.copy(targetPos).addScaledVector(dir, dist);
    camTransitionRef.current.active = true;
  }, [mode, selectedCraft, selectedSubsystemId, cameraPreset, presetTrigger, resetTrigger]);

  // Explicit +/- Zoom button control
  useEffect(() => {
    if (zoomTrigger.seq === 0) return;
    const cam = cameraRef.current;
    const controls = controlsRef.current;
    if (!cam || !controls) return;

    const offset = cam.position.clone().sub(controls.target);
    const currentDist = offset.length();
    const factor = zoomTrigger.dir === 1 ? 0.8 : 1.24;
    const nextDist = THREE.MathUtils.clamp(currentDist * factor, controls.minDistance, controls.maxDistance);
    offset.setLength(nextDist);
    camTransitionRef.current.goalTarget.copy(controls.target);
    camTransitionRef.current.goalPos.copy(controls.target).add(offset);
    camTransitionRef.current.active = true;
  }, [zoomTrigger]);

  // Mount Three.js scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL hardware/software context could not be initialized in this browser.');
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 240);
    camera.position.set(7.6, 4.9, 9.1);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 1.6;
    controls.maxDistance = 24;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controlsRef.current = controls;

    // Cancel scripted fly-to if user grabs the camera manually
    const onControlStart = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const textures = createSpacecraftTextures(maxAniso);
    const envRig = setupSpaceEnvironment(scene, renderer, textures);
    const fleet = createSuperVoyagerFleet(textures);
    fleetRef.current = fleet;
    scene.add(fleet.root);

    // Subtle spacecraft selection reticle ring on XZ plane
    const reticleGeo = new THREE.RingGeometry(0.68, 0.75, 48);
    const reticleMat = new THREE.MeshBasicMaterial({
      color: 0x55c8f2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
    });
    const reticleMesh = new THREE.Mesh(reticleGeo, reticleMat);
    reticleMesh.rotation.x = -Math.PI / 2;
    reticleMesh.position.y = -1.95;
    scene.add(reticleMesh);

    // Track original emissive state per mesh so hover/selection highlights never corrupt materials
    fleet.allSelectableMeshes.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat && mat.emissive) {
        mesh.userData.baseEmissiveHex = mat.emissive.getHex();
        mesh.userData.baseEmissiveIntensity = mat.emissiveIntensity ?? 0.25;
      }
    });

    // Raycaster for hover + click/tap
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredMesh: THREE.Mesh | null = null;
    let pointerDownX = 0;
    let pointerDownY = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownX;
      const dy = e.clientY - pointerDownY;
      if (Math.hypot(dx, dy) > 6) return; // Dragged camera, not a tap/click

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(fleet.allSelectableMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        const craftId = hitMesh.userData.craftId as SpacecraftCraftId | undefined;
        const compId = (hitMesh.userData.componentId as string | undefined) || null;
        if (craftId) {
          stateRef.current.onSelectPart(craftId, compId);
        }
      }
    };

    let lastHoverTime = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 45) return;
      lastHoverTime = now;

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(fleet.allSelectableMeshes, false);
      hoveredMesh = hits.length > 0 ? (hits[0].object as THREE.Mesh) : null;
      renderer.domElement.style.cursor = hoveredMesh ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('The 3D graphics context was paused by the browser.');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 260);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let currentExplode = 0;
    let rafId = 0;
    let disposed = false;

    // Pre-allocated vectors for zero-GC animation loop
    const tempVec = new THREE.Vector3();
    const hoveredCraftColor = new THREE.Color(0x55c8f2);
    const selectedColor = new THREE.Color(0xff9933);
    const payloadGlowColor = new THREE.Color(0x55c8f2);

    const renderFrame = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.1);
      const {
        mode: curMode,
        selectedCraft: curCraft,
        selectedSubsystemId: curSubId,
        autoRotate: curAutoRotate,
        explodeAmount: curExplodeGoal,
      } = stateRef.current;

      // 1. Damped Camera Fly-To
      if (camTransitionRef.current.active) {
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          camTransitionRef.current.goalTarget.x,
          5.5,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          camTransitionRef.current.goalTarget.y,
          5.5,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          camTransitionRef.current.goalTarget.z,
          5.5,
          dt
        );
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          camTransitionRef.current.goalPos.x,
          5.5,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          camTransitionRef.current.goalPos.y,
          5.5,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          camTransitionRef.current.goalPos.z,
          5.5,
          dt
        );

        if (
          camera.position.distanceTo(camTransitionRef.current.goalPos) < 0.04 &&
          controls.target.distanceTo(camTransitionRef.current.goalTarget) < 0.02
        ) {
          camTransitionRef.current.active = false;
        }
      }

      // 2. OrbitControls auto-rotate
      controls.autoRotate = !reducedMotion && curAutoRotate && !camTransitionRef.current.active;
      controls.autoRotateSpeed = 0.55;
      controls.update();

      // 3. Subtle starfield drift
      if (!reducedMotion) {
        envRig.starsPrimary.rotation.y += dt * 0.008;
        envRig.starsSecondary.rotation.y -= dt * 0.004;
      }

      // 4. Architecture mode overlay toggle
      fleet.architectureOverlay.visible = curMode === 'architecture' || curMode === 'full';
      fleet.architectureOverlay.children.forEach((child) => {
        const mat = (child as THREE.Mesh).material as THREE.Material & { opacity?: number };
        if (mat && typeof mat.opacity === 'number') {
          mat.opacity = curMode === 'architecture' ? 0.85 : 0.24;
        }
      });

      // 5. Exploded View damped separation
      const targetExplode = curMode === 'exploded' ? Math.max(curExplodeGoal, 0.85) : curExplodeGoal;
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6.0, dt);

      const applyExplode = (assembly: CraftAssembly) => {
        for (let i = 0; i < assembly.explodableParts.length; i++) {
          const part = assembly.explodableParts[i];
          tempVec.copy(part.basePosition).addScaledVector(part.explodeOffset, currentExplode);
          part.object.position.copy(tempVec);
        }
      };
      applyExplode(fleet.mothercraft);
      PROBE_FLEET.forEach((p) => {
        const probeAsm = fleet.probes[p.id];
        if (probeAsm) applyExplode(probeAsm);
      });

      // 6. Reticle alignment around active craft
      const activeAsm = getTargetCraftAssembly(fleet, curCraft);
      if (curCraft === 'MC-00') {
        reticleMesh.position.set(0, -1.95, 0);
        reticleMesh.scale.setScalar(1.9);
      } else {
        reticleMesh.position.set(
          activeAsm.defaultTarget.x,
          activeAsm.defaultTarget.y - 0.65,
          activeAsm.defaultTarget.z
        );
        reticleMesh.scale.setScalar(0.95);
      }

      // 7. Highlight selected/hovered/payload meshes cleanly without touching non-selected
      const hoverCraft = hoveredMesh?.userData.craftId as SpacecraftCraftId | undefined;
      const hoverComp = hoveredMesh?.userData.componentId as string | undefined;

      for (let i = 0; i < fleet.allSelectableMeshes.length; i++) {
        const mesh = fleet.allSelectableMeshes[i];
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat || !mat.emissive) continue;

        const mCraft = mesh.userData.craftId as SpacecraftCraftId;
        const mComp = mesh.userData.componentId as string;
        const isPayload = Boolean(mesh.userData.isPayload);
        const baseHex = (mesh.userData.baseEmissiveHex as number) ?? 0x000000;
        const baseInt = (mesh.userData.baseEmissiveIntensity as number) ?? 0.25;

        const isSelected =
          mCraft === curCraft &&
          (curCraft !== 'MC-00' || !curSubId || mComp === curSubId);
        const isHovered =
          hoverCraft !== undefined &&
          mCraft === hoverCraft &&
          (hoverCraft !== 'MC-00' || mComp === hoverComp);

        if (isSelected) {
          mat.emissive.copy(selectedColor);
          mat.emissiveIntensity = 0.42;
        } else if (isHovered) {
          mat.emissive.copy(hoveredCraftColor);
          mat.emissiveIntensity = 0.35;
        } else if (curMode === 'payload' && isPayload) {
          mat.emissive.copy(payloadGlowColor);
          mat.emissiveIntensity = 0.55;
        } else {
          mat.emissive.setHex(baseHex);
          mat.emissiveIntensity = baseInt;
        }
      }

      renderer.render(scene, camera);
    };

    const scheduleNextFrame = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(loop);
    };

    const loop = () => {
      if (disposed) return;
      renderFrame();

      if (envRig.isSoftwareGl) {
        // Software rasterizer (SwiftShader) pacing prevents GPU saturation
        const gl = renderer.getContext();
        gl.finish();
        setTimeout(scheduleNextFrame, 16);
      } else {
        scheduleNextFrame();
      }
    };

    // Initial synchronous draw before signalling ready
    renderFrame();
    setIsReady(true);
    scheduleNextFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      controls.dispose();
      fleet.dispose();
      envRig.dispose();
      textures.dispose();
      reticleGeo.dispose();
      reticleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      fleetRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#040B14] p-8 text-center">
        <div className="max-w-md border border-[#FF9933]/45 bg-[#071525] p-6">
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            3D WebGL Renderer Unavailable
          </div>
          <h3 className="mt-2 font-display text-lg font-bold text-white">
            Conceptual Architecture Fallback
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
            {webglError} You can still inspect all Mothercraft subsystems, six probes (P-01–P-06), instruments, and two-probe comparisons in the adjacent telemetry panels.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full select-none bg-[#040B14]">
      {!isReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#040B14]">
          <div className="border border-[#55C8F2]/35 bg-[#071525] px-5 py-3 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
            Initializing 3D Spacecraft Laboratory...
          </div>
        </div>
      )}
    </div>
  );
};
