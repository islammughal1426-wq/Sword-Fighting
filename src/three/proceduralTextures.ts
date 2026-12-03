import * as THREE from 'three';

export interface ProceduralTextureSet {
  damascusSteel: THREE.CanvasTexture;
  ashenSteel: THREE.CanvasTexture;
  roughnessMetal: THREE.CanvasTexture;
  charredWood: THREE.CanvasTexture;
  leatherWrap: THREE.CanvasTexture;
  brigandineWool: THREE.CanvasTexture;
  pedestalSlate: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Folded Crucible / Damascus Steel
  const [damCanvas, damCtx] = makeCanvas(512, 512);
  damCtx.fillStyle = '#aeb6bf';
  damCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x += 4) {
      const wave =
        Math.sin(y * 0.09 + Math.sin(x * 0.04) * 2.5) * 0.5 +
        Math.cos(x * 0.06 - y * 0.03) * 0.5;
      const v = Math.floor(158 + wave * 34);
      damCtx.fillStyle = `rgb(${v - 4}, ${v}, ${v + 8})`;
      damCtx.fillRect(x, y, 4, 1);
    }
  }
  // Fine vertical brush streaks
  damCtx.strokeStyle = 'rgba(255,255,255,0.08)';
  damCtx.lineWidth = 1;
  for (let i = 0; i < 180; i++) {
    const x = (i * 37) % 512;
    damCtx.beginPath();
    damCtx.moveTo(x, 0);
    damCtx.lineTo(x + ((i % 5) - 2), 512);
    damCtx.stroke();
  }
  const damascusSteel = configureTexture(damCanvas, true, maxAnisotropy, 1, 3);

  // 2. Ashen Steel Patina (matte charcoal + heat-blued bevel tones)
  const [ashCanvas, ashCtx] = makeCanvas(512, 512);
  const ashGrad = ashCtx.createLinearGradient(0, 0, 512, 0);
  ashGrad.addColorStop(0, '#3a5368');
  ashGrad.addColorStop(0.22, '#242930');
  ashGrad.addColorStop(0.5, '#1d2128');
  ashGrad.addColorStop(0.78, '#242930');
  ashGrad.addColorStop(1, '#3a5368');
  ashCtx.fillStyle = ashGrad;
  ashCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.14) * 10;
    ashCtx.fillStyle = `rgba(110, 155, 190, ${0.04 + Math.abs(wave) * 0.004})`;
    ashCtx.fillRect(0, y, 512, 1);
  }
  const ashenSteel = configureTexture(ashCanvas, true, maxAnisotropy, 1, 2);

  // 3. Linear Roughness Variation Map for Metals
  const [roughCanvas, roughCtx] = makeCanvas(256, 256);
  roughCtx.fillStyle = '#555555';
  roughCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const w = 12 + (i % 40);
    const shade = 48 + (i % 64);
    roughCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    roughCtx.fillRect(x, y, w, 2);
  }
  const roughnessMetal = configureTexture(roughCanvas, false, maxAnisotropy, 2, 2);

  // 4. Charred Ash Wood Grain (Axe haft & Oak shield back)
  const [woodCanvas, woodCtx] = makeCanvas(256, 512);
  woodCtx.fillStyle = '#332924';
  woodCtx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 2) {
    const grain = Math.sin(x * 0.22) * 14 + Math.cos(x * 0.07) * 10;
    const r = Math.max(20, Math.min(90, Math.floor(48 + grain)));
    const g = Math.max(16, Math.min(75, Math.floor(38 + grain * 0.8)));
    const b = Math.max(14, Math.min(68, Math.floor(34 + grain * 0.7)));
    woodCtx.fillStyle = `rgb(${r},${g},${b})`;
    woodCtx.fillRect(x, 0, 2, 512);
  }
  const charredWood = configureTexture(woodCanvas, true, maxAnisotropy, 1, 2);

  // 5. Ribbed Leather Grip
  const [leatherCanvas, leatherCtx] = makeCanvas(256, 256);
  leatherCtx.fillStyle = '#241e1b';
  leatherCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    leatherCtx.fillStyle = 'rgba(0,0,0,0.38)';
    leatherCtx.fillRect(0, y, 256, 3);
    leatherCtx.fillStyle = 'rgba(255,220,190,0.06)';
    leatherCtx.fillRect(0, y + 4, 256, 2);
  }
  const leatherWrap = configureTexture(leatherCanvas, true, maxAnisotropy, 1, 2);

  // 6. Waxed Slate Wool / Brigandine Weave
  const [woolCanvas, woolCtx] = makeCanvas(256, 256);
  woolCtx.fillStyle = '#272c34';
  woolCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const checker = ((x + y) / 4) % 2 === 0;
      woolCtx.fillStyle = checker ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)';
      woolCtx.fillRect(x, y, 4, 4);
    }
  }
  const brigandineWool = configureTexture(woolCanvas, true, maxAnisotropy, 3, 3);

  // 7. Pedestal Slate Concentric Ring Surface
  const [pedCanvas, pedCtx] = makeCanvas(512, 512);
  pedCtx.fillStyle = '#14181e';
  pedCtx.fillRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;
  const grad = pedCtx.createRadialGradient(cx, cy, 20, cx, cy, 250);
  grad.addColorStop(0, '#222831');
  grad.addColorStop(0.7, '#161a21');
  grad.addColorStop(1, '#0e1116');
  pedCtx.fillStyle = grad;
  pedCtx.fillRect(0, 0, 512, 512);
  pedCtx.strokeStyle = 'rgba(155, 205, 239, 0.16)';
  pedCtx.lineWidth = 2;
  [110, 175, 238].forEach((radius) => {
    pedCtx.beginPath();
    pedCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    pedCtx.stroke();
  });
  const pedestalSlate = configureTexture(pedCanvas, true, maxAnisotropy, 1, 1);

  // 8. Soft Radial Contact Shadow
  const [shadCanvas, shadCtx] = makeCanvas(256, 256);
  const sGrad = shadCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.72)');
  sGrad.addColorStop(0.55, 'rgba(0,0,0,0.32)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0.0)');
  shadCtx.fillStyle = sGrad;
  shadCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  return {
    damascusSteel,
    ashenSteel,
    roughnessMetal,
    charredWood,
    leatherWrap,
    brigandineWool,
    pedestalSlate,
    contactShadow,
    dispose: () => {
      damascusSteel.dispose();
      ashenSteel.dispose();
      roughnessMetal.dispose();
      charredWood.dispose();
      leatherWrap.dispose();
      brigandineWool.dispose();
      pedestalSlate.dispose();
      contactShadow.dispose();
    },
  };
}
