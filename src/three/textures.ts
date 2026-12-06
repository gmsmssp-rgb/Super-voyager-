import * as THREE from 'three';

export interface ProceduralTextureSet {
  goldMliMap: THREE.CanvasTexture;
  goldMliBump: THREE.CanvasTexture;
  carbonPanelMap: THREE.CanvasTexture;
  carbonPanelBump: THREE.CanvasTexture;
  radiatorMap: THREE.CanvasTexture;
  starSprite: THREE.CanvasTexture;
  nebulaBackdrop: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for procedural textures');
  }
  return [canvas, ctx];
}

function pseudoNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

export function createSpacecraftTextures(maxAnisotropy = 4): ProceduralTextureSet {
  const created: THREE.CanvasTexture[] = [];

  // 1. Gold Kapton MLI Blanket (albedo + crinkled bump)
  const mliSize = 512;
  const [mliCanvas, mliCtx] = createCanvas(mliSize, mliSize);
  const [mliBumpCanvas, mliBumpCtx] = createCanvas(mliSize, mliSize);

  const mliGrad = mliCtx.createLinearGradient(0, 0, mliSize, mliSize);
  mliGrad.addColorStop(0, '#c6922c');
  mliGrad.addColorStop(0.5, '#dfa83f');
  mliGrad.addColorStop(1, '#ad791f');
  mliCtx.fillStyle = mliGrad;
  mliCtx.fillRect(0, 0, mliSize, mliSize);

  mliBumpCtx.fillStyle = '#808080';
  mliBumpCtx.fillRect(0, 0, mliSize, mliSize);

  // Crinkled diamond facets simulating multi-layer Kapton foil seams
  const grid = 16;
  const step = mliSize / grid;
  for (let gx = 0; gx < grid; gx++) {
    for (let gy = 0; gy < grid; gy++) {
      const px = gx * step;
      const py = gy * step;
      const shade = pseudoNoise(gx, gy, 11);
      const bumpVal = Math.floor(95 + shade * 115);

      mliCtx.fillStyle = `rgba(${Math.floor(215 + shade * 35)}, ${Math.floor(155 + shade * 42)}, ${Math.floor(38 + shade * 28)}, 0.35)`;
      mliCtx.beginPath();
      mliCtx.moveTo(px, py);
      mliCtx.lineTo(px + step, py + (shade - 0.5) * 6);
      mliCtx.lineTo(px + step * 0.5, py + step);
      mliCtx.closePath();
      mliCtx.fill();

      mliBumpCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      mliBumpCtx.beginPath();
      mliBumpCtx.moveTo(px, py);
      mliBumpCtx.lineTo(px + step, py + (shade - 0.5) * 8);
      mliBumpCtx.lineTo(px + step * 0.5, py + step);
      mliBumpCtx.closePath();
      mliBumpCtx.fill();
    }
  }

  // Subtle foil seam grid
  mliCtx.strokeStyle = 'rgba(115, 74, 14, 0.32)';
  mliCtx.lineWidth = 1;
  mliBumpCtx.strokeStyle = 'rgba(50, 50, 50, 0.45)';
  mliBumpCtx.lineWidth = 1.5;
  for (let i = 0; i <= mliSize; i += 128) {
    mliCtx.beginPath();
    mliCtx.moveTo(i, 0);
    mliCtx.lineTo(i, mliSize);
    mliCtx.stroke();
    mliCtx.beginPath();
    mliCtx.moveTo(0, i);
    mliCtx.lineTo(mliSize, i);
    mliCtx.stroke();

    mliBumpCtx.beginPath();
    mliBumpCtx.moveTo(i, 0);
    mliBumpCtx.lineTo(i, mliSize);
    mliBumpCtx.stroke();
    mliBumpCtx.beginPath();
    mliBumpCtx.moveTo(0, i);
    mliBumpCtx.lineTo(mliSize, i);
    mliBumpCtx.stroke();
  }

  const goldMliMap = new THREE.CanvasTexture(mliCanvas);
  goldMliMap.colorSpace = THREE.SRGBColorSpace;
  goldMliMap.wrapS = THREE.RepeatWrapping;
  goldMliMap.wrapT = THREE.RepeatWrapping;
  goldMliMap.anisotropy = maxAnisotropy;
  created.push(goldMliMap);

  const goldMliBump = new THREE.CanvasTexture(mliBumpCanvas);
  goldMliBump.wrapS = THREE.RepeatWrapping;
  goldMliBump.wrapT = THREE.RepeatWrapping;
  goldMliBump.anisotropy = maxAnisotropy;
  created.push(goldMliBump);

  // 2. Dark Carbon Composite Bus Panel Texture
  const panelSize = 512;
  const [panelCanvas, panelCtx] = createCanvas(panelSize, panelSize);
  const [panelBumpCanvas, panelBumpCtx] = createCanvas(panelSize, panelSize);

  panelCtx.fillStyle = '#182436';
  panelCtx.fillRect(0, 0, panelSize, panelSize);
  panelBumpCtx.fillStyle = '#787878';
  panelBumpCtx.fillRect(0, 0, panelSize, panelSize);

  // Carbon twill weave micro pattern
  for (let y = 0; y < panelSize; y += 8) {
    for (let x = 0; x < panelSize; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      panelCtx.fillStyle = alt ? 'rgba(34, 49, 71, 0.45)' : 'rgba(14, 22, 34, 0.45)';
      panelCtx.fillRect(x, y, 4, 4);
      panelBumpCtx.fillStyle = alt ? '#8c8c8c' : '#6c6c6c';
      panelBumpCtx.fillRect(x, y, 4, 4);
    }
  }

  // Structural seam lines & inspection bolts
  panelCtx.strokeStyle = 'rgba(85, 200, 242, 0.22)';
  panelCtx.lineWidth = 2;
  panelCtx.strokeRect(16, 16, panelSize - 32, panelSize - 32);
  panelCtx.beginPath();
  panelCtx.moveTo(256, 16);
  panelCtx.lineTo(256, panelSize - 16);
  panelCtx.stroke();

  panelBumpCtx.strokeStyle = '#383838';
  panelBumpCtx.lineWidth = 3;
  panelBumpCtx.strokeRect(16, 16, panelSize - 32, panelSize - 32);

  const carbonPanelMap = new THREE.CanvasTexture(panelCanvas);
  carbonPanelMap.colorSpace = THREE.SRGBColorSpace;
  carbonPanelMap.wrapS = THREE.RepeatWrapping;
  carbonPanelMap.wrapT = THREE.RepeatWrapping;
  carbonPanelMap.anisotropy = maxAnisotropy;
  created.push(carbonPanelMap);

  const carbonPanelBump = new THREE.CanvasTexture(panelBumpCanvas);
  carbonPanelBump.wrapS = THREE.RepeatWrapping;
  carbonPanelBump.wrapT = THREE.RepeatWrapping;
  carbonPanelBump.anisotropy = maxAnisotropy;
  created.push(carbonPanelBump);

  // 3. Thermal Radiator Louvers Texture
  const radSize = 512;
  const [radCanvas, radCtx] = createCanvas(radSize, radSize);
  radCtx.fillStyle = '#c8d6e5';
  radCtx.fillRect(0, 0, radSize, radSize);
  for (let y = 0; y < radSize; y += 32) {
    radCtx.fillStyle = '#8fa3b8';
    radCtx.fillRect(12, y + 4, radSize - 24, 18);
    radCtx.fillStyle = '#1b2b3d';
    radCtx.fillRect(12, y + 22, radSize - 24, 5);
  }
  radCtx.strokeStyle = '#4f657d';
  radCtx.lineWidth = 8;
  radCtx.strokeRect(4, 4, radSize - 8, radSize - 8);

  const radiatorMap = new THREE.CanvasTexture(radCanvas);
  radiatorMap.colorSpace = THREE.SRGBColorSpace;
  radiatorMap.anisotropy = maxAnisotropy;
  created.push(radiatorMap);

  // 4. Crisp Radial Star Point Sprite (zero hard squares)
  const starSize = 64;
  const [starCanvas, starCtx] = createCanvas(starSize, starSize);
  const starGrad = starCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  starGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  starGrad.addColorStop(0.28, 'rgba(215, 238, 255, 0.85)');
  starGrad.addColorStop(0.65, 'rgba(85, 200, 242, 0.22)');
  starGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  starCtx.fillStyle = starGrad;
  starCtx.fillRect(0, 0, starSize, starSize);

  const starSprite = new THREE.CanvasTexture(starCanvas);
  starSprite.colorSpace = THREE.SRGBColorSpace;
  created.push(starSprite);

  // 5. Restrained Deep-Space Nebula Sky Backdrop (1024x512 equirectangular)
  const [nebCanvas, nebCtx] = createCanvas(1024, 512);
  nebCtx.fillStyle = '#030811';
  nebCtx.fillRect(0, 0, 1024, 512);

  // Subtle deep indigo/cyan interstellar dust wisps (restrained per visual design brief)
  const puffs = [
    { x: 260, y: 210, r: 240, c0: 'rgba(24, 72, 130, 0.24)', c1: 'rgba(6, 18, 36, 0)' },
    { x: 520, y: 260, r: 300, c0: 'rgba(38, 102, 158, 0.18)', c1: 'rgba(4, 12, 24, 0)' },
    { x: 760, y: 190, r: 220, c0: 'rgba(18, 56, 104, 0.22)', c1: 'rgba(3, 9, 20, 0)' },
    { x: 380, y: 310, r: 190, c0: 'rgba(85, 200, 242, 0.08)', c1: 'rgba(4, 12, 24, 0)' },
  ];
  for (const puff of puffs) {
    const g = nebCtx.createRadialGradient(puff.x, puff.y, 10, puff.x, puff.y, puff.r);
    g.addColorStop(0, puff.c0);
    g.addColorStop(1, puff.c1);
    nebCtx.fillStyle = g;
    nebCtx.fillRect(0, 0, 1024, 512);
  }

  const nebulaBackdrop = new THREE.CanvasTexture(nebCanvas);
  nebulaBackdrop.colorSpace = THREE.SRGBColorSpace;
  created.push(nebulaBackdrop);

  return {
    goldMliMap,
    goldMliBump,
    carbonPanelMap,
    carbonPanelBump,
    radiatorMap,
    starSprite,
    nebulaBackdrop,
    dispose: () => {
      created.forEach((tex) => tex.dispose());
    },
  };
}
