import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ProceduralTextureSet } from './textures';

export interface SpaceEnvironmentRig {
  starsPrimary: THREE.Points;
  starsSecondary: THREE.Points;
  nebulaDome: THREE.Mesh;
  pmremTarget: THREE.WebGLRenderTarget;
  isSoftwareGl: boolean;
  dispose: () => void;
}

export function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(rendererStr);
  } catch {
    return false;
  }
}

export function setupSpaceEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  textures: ProceduralTextureSet
): SpaceEnvironmentRig {
  const gl = renderer.getContext();
  const isSoftwareGl = detectSoftwareWebGL(gl);

  // Tone mapping & color management
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Background & depth fog
  scene.background = new THREE.Color(0x040b14);
  scene.fog = new THREE.FogExp2(0x040b14, 0.0085);

  // Subtle PMREM environment lighting so metallic Kapton foil and titanium catch realistic highlights
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const pmremTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = pmremTarget.texture;
  scene.environmentIntensity = 0.58;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Three-point deep-space studio lighting
  const hemiLight = new THREE.HemisphereLight(0x7cc8f5, 0x0a1626, 0.55);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
  keyLight.position.set(10, 12, 11);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x55c8f2, 1.05);
  rimLight.position.set(-12, -5, -10);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffb56b, 0.45);
  fillLight.position.set(-6, 7, 8);
  scene.add(fillLight);

  // Restrained distant nebula sky sphere
  const domeGeo = new THREE.SphereGeometry(95, 32, 24);
  const domeMat = new THREE.MeshBasicMaterial({
    map: textures.nebulaBackdrop,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const nebulaDome = new THREE.Mesh(domeGeo, domeMat);
  scene.add(nebulaDome);

  // Dual-layer subtle starfield (zero visual clutter, sharp circular points)
  const createStarLayer = (count: number, minR: number, maxR: number, size: number, opacity: number) => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xcceaff),
      new THREE.Color(0xffe6cc),
      new THREE.Color(0x88c8f2),
    ];

    for (let i = 0; i < count; i++) {
      const r = minR + Math.random() * (maxR - minR);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size,
      map: textures.starSprite,
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      sizeAttenuation: true,
    });

    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    return pts;
  };

  const starCountPrimary = isSoftwareGl ? 600 : 1400;
  const starCountSecondary = isSoftwareGl ? 250 : 650;
  const starsPrimary = createStarLayer(starCountPrimary, 32, 78, 0.36, 0.82);
  const starsSecondary = createStarLayer(starCountSecondary, 36, 82, 0.54, 0.55);

  const dispose = () => {
    domeGeo.dispose();
    domeMat.dispose();
    starsPrimary.geometry.dispose();
    (starsPrimary.material as THREE.Material).dispose();
    starsSecondary.geometry.dispose();
    (starsSecondary.material as THREE.Material).dispose();
    pmremTarget.dispose();
  };

  return {
    starsPrimary,
    starsSecondary,
    nebulaDome,
    pmremTarget,
    isSoftwareGl,
    dispose,
  };
}
