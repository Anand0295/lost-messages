// Cached offscreen Vintage Nautical Cartographer's crumpled parchment generator

let cachedCanvas: HTMLCanvasElement | null = null;
let cachedW = 0;
let cachedH = 0;

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildPaperCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  const rand = seeded(1776);

  // 1. Aged parchment base (#F3EFE0 -> warm weathered edge vignette)
  const baseGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    Math.min(width, height) * 0.16,
    width * 0.5,
    height * 0.5,
    Math.hypot(width, height) * 0.62
  );
  baseGrad.addColorStop(0, '#f5f1e4');
  baseGrad.addColorStop(0.62, '#efe8d5');
  baseGrad.addColorStop(1, '#dfd2b8');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle tea/salt-water archival mottling
  for (let i = 0; i < 8; i++) {
    const wx = rand() * width;
    const wy = rand() * height;
    const wr = Math.min(width, height) * (0.2 + rand() * 0.28);
    const wash = ctx.createRadialGradient(wx, wy, 0, wx, wy, wr);
    wash.addColorStop(
      0,
      i % 2 === 0 ? 'rgba(176, 146, 102, 0.048)' : 'rgba(45, 106, 108, 0.025)'
    );
    wash.addColorStop(1, 'rgba(176, 146, 102, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Faint cartographer's rhumb lines radiating from top-left compass point
  const originX = width > 540 ? 64 : 44;
  const originY = width > 540 ? 64 : 44;
  ctx.save();
  ctx.strokeStyle = 'rgba(44, 34, 30, 0.045)';
  ctx.lineWidth = 0.85;
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    ctx.beginPath();
    ctx.moveTo(originX + Math.cos(a) * 34, originY + Math.sin(a) * 34);
    ctx.lineTo(originX + Math.cos(a) * Math.hypot(width, height), originY + Math.sin(a) * Math.hypot(width, height));
    ctx.stroke();
  }
  ctx.restore();

  // 4. Crumpled paper creases (paired highlight + soft sepia fold shadow)
  const creaseCount = Math.max(20, Math.floor((width * height) / 50000));
  for (let i = 0; i < creaseCount; i++) {
    const x1 = (rand() - 0.1) * width * 1.2;
    const y1 = (rand() - 0.1) * height * 1.2;
    const angle = rand() * Math.PI * 2;
    const len = 110 + rand() * 250;
    const midBend = (rand() - 0.5) * 32;
    const x2 = x1 + Math.cos(angle) * len;
    const y2 = y1 + Math.sin(angle) * len;
    const mx = (x1 + x2) * 0.5 - Math.sin(angle) * midBend;
    const my = (y1 + y2) * 0.5 + Math.cos(angle) * midBend;

    const distFromCenter = Math.hypot((mx - width * 0.5) / width, (my - height * 0.5) / height);
    const strength = 0.52 + Math.min(0.68, distFromCenter * 1.15);

    ctx.save();
    ctx.lineCap = 'round';

    ctx.strokeStyle = `rgba(105, 84, 58, ${(0.072 * strength).toFixed(3)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1 - 1, y1 - 1);
    ctx.quadraticCurveTo(mx - 1, my - 1, x2 - 1, y2 - 1);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 252, 244, ${(0.4 * strength).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x1 + 1, y1 + 1);
    ctx.quadraticCurveTo(mx + 1, my + 1, x2 + 1, y2 + 1);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Fine cellulose paper grain
  const specks = Math.min(2200, Math.floor((width * height) / 480));
  for (let i = 0; i < specks; i++) {
    const gx = rand() * width;
    const gy = rand() * height;
    ctx.fillStyle = rand() < 0.55 ? 'rgba(44, 34, 30, 0.032)' : 'rgba(255, 253, 248, 0.05)';
    ctx.fillRect(gx, gy, 1.2, 1.2);
  }

  // 6. Vintage sea-chart latitude/longitude double border frame
  if (width > 420 && height > 420) {
    const m = 10;
    const bw = width - m * 2;
    const bh = height - m * 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(44, 34, 30, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(m, m, bw, bh);
    ctx.strokeStyle = 'rgba(44, 34, 30, 0.09)';
    ctx.strokeRect(m + 4, m + 4, bw - 8, bh - 8);

    // Subtle alternating degree bars along top & bottom edges
    const seg = 44;
    ctx.fillStyle = 'rgba(44, 34, 30, 0.11)';
    for (let x = m + 4, idx = 0; x < width - m - 4; x += seg, idx++) {
      if (idx % 2 === 0) {
        const wSeg = Math.min(seg, width - m - 4 - x);
        ctx.fillRect(x, m, wSeg, 3.5);
        ctx.fillRect(x, height - m - 3.5, wSeg, 3.5);
      }
    }
    ctx.restore();
  }

  return c;
}

export function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  if (!cachedCanvas || cachedW !== w || cachedH !== h) {
    cachedCanvas = buildPaperCanvas(w, h);
    cachedW = w;
    cachedH = h;
  }
  ctx.drawImage(cachedCanvas, 0, 0, w, h);
}
