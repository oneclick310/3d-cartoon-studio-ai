import * as THREE from 'three';

interface StudioTexturePack {
  woodPlank: THREE.CanvasTexture;
  curtainFold: THREE.CanvasTexture;
  wovenMat: THREE.CanvasTexture;
  villageGround: THREE.CanvasTexture;
  kramaCloth: THREE.CanvasTexture;
  stoneWell: THREE.CanvasTexture;
}

let cachedPack: StudioTexturePack | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createWoodPlankTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#6A472F';
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal wooden plank bands with warm/dark tonal variation
  const plankCount = 8;
  const plankH = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const shade = (i % 3) * 10 - 10;
    ctx.fillStyle = `rgb(${106 + shade}, ${71 + Math.round(shade * 0.7)}, ${47 + Math.round(shade * 0.5)})`;
    ctx.fillRect(0, y, 512, plankH - 3);

    // Subtle wood grain streaks
    for (let g = 0; g < 18; g++) {
      const gy = y + 4 + ((g * 19 + i * 7) % Math.max(8, Math.floor(plankH - 8)));
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(35, 20, 10, 0.22)' : 'rgba(180, 130, 90, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + 3, 340, gy - 3, 512, gy);
      ctx.stroke();
    }

    // Dark plank seam
    ctx.fillStyle = '#2B1B12';
    ctx.fillRect(0, y + plankH - 3, 512, 3);
  }
  return finalizeTexture(canvas, 1, 1);
}

function createCurtainFoldTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  const folds = 10;
  for (let i = 0; i <= folds; i++) {
    const t = i / folds;
    grad.addColorStop(t, i % 2 === 0 ? '#ECEAE3' : '#C8C5BD');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft top-to-bottom vertical shadow gradient for depth
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0, 'rgba(20, 18, 28, 0.28)');
  vGrad.addColorStop(0.25, 'rgba(255, 250, 235, 0.05)');
  vGrad.addColorStop(1, 'rgba(18, 16, 26, 0.32)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 512, 512);

  return finalizeTexture(canvas, 1, 1);
}

function createWovenMatTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#C9A875';
  ctx.fillRect(0, 0, 512, 256);

  // Fine woven reed pattern
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(120, 88, 45, 0.22)' : 'rgba(255, 238, 195, 0.16)';
    ctx.fillRect(0, y, 512, 3);
  }
  for (let x = 0; x < 512; x += 12) {
    ctx.fillStyle = 'rgba(95, 68, 35, 0.15)';
    ctx.fillRect(x, 0, 2, 256);
  }

  // Traditional red & green decorative Khmer woven mat borders
  ctx.fillStyle = '#9D2E29';
  ctx.fillRect(0, 14, 512, 22);
  ctx.fillStyle = '#2B6E43';
  ctx.fillRect(0, 220, 512, 22);
  ctx.fillStyle = '#E5BE5C';
  ctx.fillRect(0, 38, 512, 5);
  ctx.fillRect(0, 213, 512, 5);

  return finalizeTexture(canvas, 1, 1);
}

function createVillageGroundTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#33302B';
  ctx.fillRect(0, 0, 512, 512);

  // Deterministic earth, moss & pebble speckles for 3D surface realism
  for (let i = 0; i < 650; i++) {
    const x = (i * 197 + 41) % 512;
    const y = (i * 313 + 89) % 512;
    const r = 3 + (i % 14);
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(58, 72, 48, 0.28)'
        : i % 3 === 0
          ? 'rgba(84, 72, 56, 0.25)'
          : 'rgba(22, 20, 18, 0.32)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, 4, 4);
}

function createKramaClothTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const cell = 32;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const ix = (x / cell) % 2;
      const iy = (y / cell) % 2;
      if (ix === 0 && iy === 0) ctx.fillStyle = '#2B62A8';
      else if (ix === 1 && iy === 1) ctx.fillStyle = '#F2F4F8';
      else ctx.fillStyle = '#7AA7D8';
      ctx.fillRect(x, y, cell, cell);
    }
  }
  // Fine fabric weave lines
  ctx.fillStyle = 'rgba(20, 30, 50, 0.1)';
  for (let i = 0; i < 256; i += 4) {
    ctx.fillRect(0, i, 256, 1);
    ctx.fillRect(i, 0, 1, 256);
  }
  return finalizeTexture(canvas, 2, 4);
}

function createStoneWellTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#6B7068';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 44;
    for (let c = -1; c < 6; c++) {
      const x = c * 96 + offset;
      const y = r * rowH;
      const shade = ((r * 7 + c * 13) % 24) - 12;
      ctx.fillStyle = `rgb(${106 + shade}, ${112 + shade}, ${103 + shade})`;
      ctx.fillRect(x + 3, y + 3, 90, rowH - 6);
    }
  }
  // Subtle damp moss patches near bottom
  const moss = ctx.createLinearGradient(0, 300, 0, 512);
  moss.addColorStop(0, 'rgba(35, 62, 38, 0)');
  moss.addColorStop(1, 'rgba(30, 58, 34, 0.55)');
  ctx.fillStyle = moss;
  ctx.fillRect(0, 300, 512, 212);

  return finalizeTexture(canvas, 2, 1);
}

export function getStudioTextures(): StudioTexturePack {
  if (!cachedPack) {
    cachedPack = {
      woodPlank: createWoodPlankTexture(),
      curtainFold: createCurtainFoldTexture(),
      wovenMat: createWovenMatTexture(),
      villageGround: createVillageGroundTexture(),
      kramaCloth: createKramaClothTexture(),
      stoneWell: createStoneWellTexture(),
    };
  }
  return cachedPack;
}
