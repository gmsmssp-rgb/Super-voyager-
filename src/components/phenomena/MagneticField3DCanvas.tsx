import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from '../../three/SpaceEnvironment';

export interface MagneticField3DCanvasProps {
  fieldStrengthNt: number;
  thetaDeg: number;
  phiDeg: number;
  particleSpeedKmS: number;
  isPlaying: boolean;
  zoomScale: number;
  resetSeq: number;
  showAnnotations: boolean;
}

interface HelicalParticle {
  charge: 1 | -1;
  phase: number;
  radialFraction: number;
  vParSign: 1 | -1;
  offsetX: number;
  offsetZ: number;
  mesh: THREE.Mesh;
  trailPositions: Float32Array;
  trailLine: THREE.Line;
}

export const MagneticField3DCanvas: React.FC<MagneticField3DCanvasProps> = ({
  fieldStrengthNt,
  thetaDeg,
  phiDeg,
  particleSpeedKmS,
  isPlaying,
  zoomScale,
  resetSeq,
  showAnnotations,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const stateRef = useRef({
    fieldStrengthNt,
    thetaDeg,
    phiDeg,
    particleSpeedKmS,
    isPlaying,
    zoomScale,
  });
  stateRef.current = {
    fieldStrengthNt,
    thetaDeg,
    phiDeg,
    particleSpeedKmS,
    isPlaying,
    zoomScale,
  };

  const resetFlagRef = useRef(0);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    resetFlagRef.current += 1;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (cam && ctrl) {
      ctrl.target.set(0, 0, 0);
      cam.position.set(5.4 / stateRef.current.zoomScale, 3.8 / stateRef.current.zoomScale, 6.4 / stateRef.current.zoomScale);
      ctrl.update();
    }
  }, [resetSeq]);

  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const baseDist = 8.8 / THREE.MathUtils.clamp(zoomScale, 0.5, 2.0);
    const dir = cam.position.clone().sub(ctrl.target);
    if (dir.lengthSq() > 0.0001) {
      dir.setLength(baseDist);
      cam.position.copy(ctrl.target).add(dir);
      ctrl.update();
    }
  }, [zoomScale]);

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
      setWebglError('WebGL could not be initialized for the 3D Magnetic Field simulation.');
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040b14);
    scene.fog = new THREE.FogExp2(0x040b14, 0.015);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const pmremTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = pmremTarget.texture;
    scene.environmentIntensity = 0.5;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(5.4, 3.8, 6.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 18;
    controlsRef.current = controls;

    // Lights
    const hemi = new THREE.HemisphereLight(0x7cc8f5, 0x091322, 0.7);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
    keyLight.position.set(8, 10, 9);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x55c8f2, 1.1);
    rimLight.position.set(-9, -4, -8);
    scene.add(rimLight);

    // Subtle deep-space background stars
    const starCount = isSoftwareGl ? 320 : 750;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 24 + Math.random() * 38;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
      starPos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      starPos[i * 3 + 2] = r * Math.cos(p);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xb8dcff,
      size: 0.14,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Coordinate reference grid & triad
    const gridHelper = new THREE.GridHelper(9, 12, 0x1e4a73, 0x0f2740);
    gridHelper.position.y = -2.35;
    scene.add(gridHelper);

    const triadGroup = new THREE.Group();
    const makeAxis = (color: number, dir: THREE.Vector3) => {
      const len = 1.6;
      const cylGeo = new THREE.CylinderGeometry(0.015, 0.015, len, 8);
      const cylMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 });
      const mesh = new THREE.Mesh(cylGeo, cylMat);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      mesh.position.copy(dir).multiplyScalar(len * 0.5);
      triadGroup.add(mesh);
      return { cylGeo, cylMat };
    };
    const axisDisposables = [
      makeAxis(0x55c8f2, new THREE.Vector3(1, 0, 0)),
      makeAxis(0x73d99f, new THREE.Vector3(0, 1, 0)),
      makeAxis(0xff9933, new THREE.Vector3(0, 0, 1)),
    ];
    scene.add(triadGroup);

    // Conceptual dual-fluxgate boom core at origin
    const coreGroup = new THREE.Group();
    const coreGeo = new THREE.OctahedronGeometry(0.24, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xd9a74a,
      metalness: 0.8,
      roughness: 0.28,
      emissive: 0x3b2204,
      emissiveIntensity: 0.35,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const boomGeo = new THREE.CylinderGeometry(0.028, 0.036, 1.4, 10);
    const boomMat = new THREE.MeshStandardMaterial({
      color: 0x9bb2c9,
      metalness: 0.65,
      roughness: 0.35,
    });
    const boomMesh = new THREE.Mesh(boomGeo, boomMat);
    boomMesh.position.y = -0.7;
    coreGroup.add(boomMesh);
    scene.add(coreGroup);

    // Orientable Magnetic Field Group (local +Y = Magnetic field B direction)
    const fieldGroup = new THREE.Group();
    scene.add(fieldGroup);

    const fieldLineOffsets: Array<[number, number]> = [
      [0, 0],
      [1.3, 0],
      [-1.3, 0],
      [0, 1.3],
      [0, -1.3],
      [0.92, 0.92],
      [-0.92, 0.92],
      [0.92, -0.92],
      [-0.92, -0.92],
    ];

    const fieldLineMat = new THREE.MeshStandardMaterial({
      color: 0xff9933,
      emissive: 0xff7711,
      emissiveIntensity: 0.45,
      metalness: 0.25,
      roughness: 0.35,
      transparent: true,
      opacity: 0.62,
    });
    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0xffb35c,
      transparent: true,
      opacity: 0.85,
    });

    const lineMeshes: THREE.Mesh[] = [];
    const arrowMeshes: THREE.Mesh[] = [];
    const fieldGeos: THREE.BufferGeometry[] = [];

    const tubeGeo = new THREE.CylinderGeometry(0.018, 0.018, 6.2, 8);
    const coneGeo = new THREE.ConeGeometry(0.075, 0.22, 10);
    fieldGeos.push(tubeGeo, coneGeo);

    fieldLineOffsets.forEach(([ox, oz], idx) => {
      const lineMesh = new THREE.Mesh(tubeGeo, fieldLineMat);
      lineMesh.position.set(ox, 0, oz);
      fieldGroup.add(lineMesh);
      lineMeshes.push(lineMesh);

      const arrowTop = new THREE.Mesh(coneGeo, arrowMat);
      arrowTop.position.set(ox, idx === 0 ? 3.1 : 1.75, oz);
      fieldGroup.add(arrowTop);
      arrowMeshes.push(arrowTop);

      if (idx === 0) {
        const arrowMid = new THREE.Mesh(coneGeo, arrowMat);
        arrowMid.position.set(ox, -1.45, oz);
        fieldGroup.add(arrowMid);
        arrowMeshes.push(arrowMid);
      }
    });

    // Charged Particles (Protons + and Electrons -) gyrating in fieldGroup frame
    const TRAIL_LEN = isSoftwareGl ? 32 : 56;
    const particles: HelicalParticle[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.085, 12, 12);
    const protonMat = new THREE.MeshBasicMaterial({ color: 0xff9933 });
    const electronMat = new THREE.MeshBasicMaterial({ color: 0x55c8f2 });

    const particleSpecs: Array<{ charge: 1 | -1; ox: number; oz: number; phase: number; sign: 1 | -1 }> = [
      { charge: 1, ox: 0.55, oz: 0.35, phase: 0.0, sign: 1 },
      { charge: 1, ox: -0.75, oz: -0.45, phase: 2.1, sign: -1 },
      { charge: 1, ox: 0.15, oz: -0.85, phase: 4.0, sign: 1 },
      { charge: -1, ox: -0.45, oz: 0.75, phase: 1.2, sign: 1 },
      { charge: -1, ox: 0.82, oz: -0.25, phase: 3.5, sign: -1 },
      { charge: -1, ox: -0.25, oz: -0.35, phase: 5.1, sign: 1 },
    ];

    particleSpecs.forEach((spec, idx) => {
      const mesh = new THREE.Mesh(sphereGeo, spec.charge === 1 ? protonMat : electronMat);
      mesh.scale.setScalar(spec.charge === 1 ? 1.05 : 0.72);
      fieldGroup.add(mesh);

      const trailPositions = new Float32Array(TRAIL_LEN * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
      const trailMat = new THREE.LineBasicMaterial({
        color: spec.charge === 1 ? 0xff9933 : 0x55c8f2,
        transparent: true,
        opacity: 0.58,
      });
      const trailLine = new THREE.Line(trailGeo, trailMat);
      fieldGroup.add(trailLine);

      particles.push({
        charge: spec.charge,
        phase: spec.phase,
        radialFraction: 0.8 + (idx % 3) * 0.22,
        vParSign: spec.sign,
        offsetX: spec.ox,
        offsetZ: spec.oz,
        mesh,
        trailPositions,
        trailLine,
      });
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D WebGL context was suspended by the browser.');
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
    let simTime = 0;
    let lastResetSeq = resetFlagRef.current;
    let rafId = 0;
    let disposed = false;

    // Pre-allocated vectors/quaternions for zero-GC RAF loop
    const bVec = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);
    const targetQuat = new THREE.Quaternion();

    const updatePhysics = (tSim: number) => {
      const { fieldStrengthNt: bNt, thetaDeg: tDeg, phiDeg: pDeg, particleSpeedKmS: spd } = stateRef.current;

      const thetaRad = (tDeg * Math.PI) / 180;
      const phiRad = (pDeg * Math.PI) / 180;
      bVec.set(
        Math.cos(phiRad) * Math.cos(thetaRad),
        Math.sin(phiRad),
        Math.cos(phiRad) * Math.sin(thetaRad)
      ).normalize();

      targetQuat.setFromUnitVectors(upVec, bVec);
      fieldGroup.quaternion.copy(targetQuat);

      // Visual intensity & thickness feedback for |B|
      const clampedB = THREE.MathUtils.clamp(bNt, 0.05, 2.0);
      fieldLineMat.emissiveIntensity = 0.22 + clampedB * 0.42;
      fieldLineMat.opacity = 0.35 + clampedB * 0.26;
      const tubeWidthScale = 0.72 + clampedB * 0.58;
      for (let i = 0; i < lineMeshes.length; i++) {
        lineMeshes[i].scale.set(tubeWidthScale, 1, tubeWidthScale);
      }

      // Helical Lorentz trajectories around fieldGroup local +Y
      const normSpeed = THREE.MathUtils.clamp(spd / 200, 0.25, 2.4);
      const baseGyroRadius = THREE.MathUtils.clamp((0.46 * normSpeed) / Math.sqrt(clampedB), 0.14, 1.35);
      const omegaBase = 2.6 * clampedB + 0.9;
      const vParMag = 0.85 * normSpeed;

      for (let pIdx = 0; pIdx < particles.length; pIdx++) {
        const pt = particles[pIdx];
        // Electrons have tighter gyroradius and faster frequency visually than protons
        const rGyro = pt.charge === 1 ? baseGyroRadius * pt.radialFraction : baseGyroRadius * 0.42 * pt.radialFraction;
        const omega = pt.charge === 1 ? omegaBase : -omegaBase * 2.1;

        for (let k = 0; k < TRAIL_LEN; k++) {
          const sampleT = Math.max(0, tSim - k * 0.022);
          const angle = pt.phase + omega * sampleT;
          // Wrap parallel drift cleanly inside [-2.85, +2.85]
          const rawY = sampleT * vParMag * pt.vParSign + (pIdx - 2.5) * 0.75;
          const wrappedY = ((((rawY + 2.85) % 5.7) + 5.7) % 5.7) - 2.85;
          const px = pt.offsetX + rGyro * Math.cos(angle);
          const pz = pt.offsetZ + rGyro * Math.sin(angle);

          // Avoid wrap jump artifacts along trail line by clamping tail if wrapped
          if (k > 0) {
            const prevY = pt.trailPositions[(k - 1) * 3 + 1];
            if (Math.abs(wrappedY - prevY) > 2.2) {
              for (let rem = k; rem < TRAIL_LEN; rem++) {
                pt.trailPositions[rem * 3] = pt.trailPositions[(k - 1) * 3];
                pt.trailPositions[rem * 3 + 1] = prevY;
                pt.trailPositions[rem * 3 + 2] = pt.trailPositions[(k - 1) * 3 + 2];
              }
              break;
            }
          }

          pt.trailPositions[k * 3] = px;
          pt.trailPositions[k * 3 + 1] = wrappedY;
          pt.trailPositions[k * 3 + 2] = pz;

          if (k === 0) {
            pt.mesh.position.set(px, wrappedY, pz);
          }
        }
        (pt.trailLine.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }
    };

    const renderFrame = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);

      if (resetFlagRef.current !== lastResetSeq) {
        lastResetSeq = resetFlagRef.current;
        simTime = 0;
      }

      if (stateRef.current.isPlaying && !reducedMotion) {
        simTime += dt;
      }

      updatePhysics(simTime);
      if (!reducedMotion) {
        stars.rotation.y += dt * 0.008;
      }
      controls.update();
      renderer.render(scene, camera);
    };

    const scheduleNextFrame = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(loop);
    };

    const loop = () => {
      if (disposed) return;
      renderFrame();
      if (isSoftwareGl) {
        gl.finish();
        setTimeout(scheduleNextFrame, 16);
      } else {
        scheduleNextFrame();
      }
    };

    renderFrame();
    setIsReady(true);
    scheduleNextFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      starGeo.dispose();
      starMat.dispose();
      axisDisposables.forEach((a) => {
        a.cylGeo.dispose();
        a.cylMat.dispose();
      });
      coreGeo.dispose();
      coreMat.dispose();
      boomGeo.dispose();
      boomMat.dispose();
      fieldGeos.forEach((g) => g.dispose());
      fieldLineMat.dispose();
      arrowMat.dispose();
      sphereGeo.dispose();
      protonMat.dispose();
      electronMat.dispose();
      particles.forEach((p) => {
        p.trailLine.geometry.dispose();
        (p.trailLine.material as THREE.Material).dispose();
      });
      pmremTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full min-h-[360px] w-full items-center justify-center bg-[#040B14] p-6 text-center">
        <div className="max-w-md border border-[#FF9933]/45 bg-[#071525] p-5">
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            3D Renderer Unavailable
          </div>
          <p className="mt-2 text-xs text-[#B8C6D5]">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full min-h-[360px] w-full select-none bg-[#040B14]">
      {!isReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#040B14]">
          <div className="border border-[#FF9933]/40 bg-[#071525] px-4 py-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Initializing 3D Lorentz Field Lab...
          </div>
        </div>
      )}

      {showAnnotations && (
        <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-xs border border-[#55C8F2]/30 bg-[#071525]/92 px-3 py-2 font-mono text-[10px] leading-relaxed text-[#B8C6D5]">
          <div className="font-semibold uppercase tracking-wider text-[#FF9933]">
            3D Lorentz Gyration Frame · B = {fieldStrengthNt.toFixed(2)} nT
          </div>
          <div className="mt-0.5">
            Azimuth {thetaDeg}° · Elevation {phiDeg}° · Drag to orbit, scroll to zoom
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[#FF9933]">
              <span className="h-2 w-2 rounded-full bg-[#FF9933]" /> Protons (+q)
            </span>
            <span className="inline-flex items-center gap-1 text-[#55C8F2]">
              <span className="h-2 w-2 rounded-full bg-[#55C8F2]" /> Electrons (−q)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
