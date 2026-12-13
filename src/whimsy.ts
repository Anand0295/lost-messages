// Vintage Cartographer's Nautical Whimsy:
// Compass rose (#A33B20 / #2C221E), Coastal Lighthouse (#A33B20 / #D3C5B4),
// Sea Monster Whale (#2D6A6C), Striped Schooner & Origami Boat, Ripples & Sparkles

export interface Ripple {
  x: number;
  y: number;
  rx: number;
  alpha: number;
}

export interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: string;
  alpha: number;
  size: number;
  color: string;
}

export interface PaperBoat {
  x: number;
  speed: number;
  scale: number;
  phase: number;
  kind: 'schooner' | 'origami';
}

export interface AmbientMote {
  u: number;
  v: number;
  r: number;
  speed: number;
  phase: number;
}

export function createAmbientMotes(count = 26): AmbientMote[] {
  return Array.from({ length: count }, () => ({
    u: Math.random(),
    v: Math.random(),
    r: 1 + Math.random() * 1.7,
    speed: 0.008 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
  }));
}

export function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  motes: AmbientMote[],
  width: number,
  height: number,
  tSec: number,
  dtSec: number
): void {
  ctx.save();
  for (const m of motes) {
    m.v = (m.v - m.speed * dtSec + 1) % 1;
    const x = ((m.u + Math.sin(tSec * 0.45 + m.phase) * 0.015 + 1) % 1) * width;
    const y = m.v * height;
    const glow = 0.14 + 0.1 * Math.sin(tSec * 1.8 + m.phase);
    ctx.fillStyle = `rgba(196, 152, 68, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function spawnSplash(
  ripples: Ripple[],
  sparkles: Sparkle[],
  x: number,
  y: number,
  intensity = 1
): void {
  if (ripples.length < 36) {
    ripples.push({ x, y, rx: 8, alpha: Math.min(0.45, 0.28 * intensity) });
  }
  const count = Math.min(7, Math.ceil(3 * intensity));
  for (let i = 0; i < count; i++) {
    if (sparkles.length > 140) break;
    sparkles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y - 2,
      vx: (Math.random() - 0.5) * 48 * intensity,
      vy: -24 - Math.random() * 34 * intensity,
      glyph: Math.random() < 0.35 ? '◦' : '·',
      alpha: 0.58,
      size: 11 + Math.random() * 5,
      color: '#1b3b5b',
    });
  }
}

export function spawnStarburst(sparkles: Sparkle[], x: number, y: number, count = 14): void {
  const glyphs = ['✦', '✧', '·', '˚'];
  const colors = ['#a33b20', '#2d6a6c', '#1b3b5b', '#2c221e'];
  for (let i = 0; i < count; i++) {
    if (sparkles.length > 160) break;
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const speed = 22 + Math.random() * 55;
    sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      glyph: glyphs[i % glyphs.length],
      alpha: 0.85,
      size: 10 + Math.random() * 6,
      color: colors[i % colors.length],
    });
  }
}

export function stepAndDrawParticles(
  ctx: CanvasRenderingContext2D,
  ripples: Ripple[],
  sparkles: Sparkle[],
  dtSec: number
): void {
  ctx.save();
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.rx += 34 * dtSec;
    r.alpha -= 0.24 * dtSec;
    if (r.alpha <= 0) {
      ripples.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = `rgba(27, 59, 91, ${r.alpha.toFixed(2)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.rx, r.rx * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    s.vy += 42 * dtSec;
    s.x += s.vx * dtSec;
    s.y += s.vy * dtSec;
    s.alpha -= 0.72 * dtSec;
    if (s.alpha <= 0) {
      sparkles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = Math.max(0, s.alpha);
    ctx.fillStyle = s.color;
    ctx.font = `400 ${s.size.toFixed(0)}px Georgia, serif`;
    ctx.fillText(s.glyph, s.x, s.y);
  }
  ctx.restore();
}

export function drawPaperBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  kind: PaperBoat['kind'] = 'origami'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  if (kind === 'schooner') {
    // Wooden hull in sepia ink & terracotta trim
    ctx.fillStyle = '#8b5e3c';
    ctx.strokeStyle = '#2c221e';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(25, -2);
    ctx.lineTo(17, 10);
    ctx.lineTo(-17, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mast & fluttering crimson pennant
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillStyle = '#a33b20';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(-12, -30);
    ctx.lineTo(0, -26);
    ctx.closePath();
    ctx.fill();

    // Striped cream & crimson billowing sail
    ctx.fillStyle = '#f3efe0';
    ctx.beginPath();
    ctx.moveTo(2, -30);
    ctx.quadraticCurveTo(20, -18, 16, -4);
    ctx.lineTo(2, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(163, 59, 32, 0.72)';
    ctx.fillRect(3, -18, 13, 3.8);
    ctx.fillRect(3, -10, 12.5, 3.5);
  } else {
    // Classic origami paper boat on #F3EFE0 parchment
    ctx.fillStyle = '#f8f4e8';
    ctx.strokeStyle = '#2c221e';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.lineTo(14, 10);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#eadfc8';
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(1, -18);
    ctx.lineTo(10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCompassRose(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tSec: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(tSec * 0.25) * 0.04);

  // Outer degree rings
  ctx.strokeStyle = 'rgba(44, 34, 30, 0.26)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();

  // Minor intercardinal points (NE, SE, SW, NW)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(27, 59, 91, 0.26)';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(3.2, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(44, 34, 30, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-3.2, 0);
    ctx.lineTo(3.2, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Major 4-point half-shaded compass rose (#A33B20 north + crimson accents)
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = i === 0 ? 'rgba(163, 59, 32, 0.62)' : 'rgba(44, 34, 30, 0.38)';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(4.5, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(44, 34, 30, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-4.5, 0);
    ctx.lineTo(4.5, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(163, 59, 32, 0.58)';
  ctx.font = '600 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -33);
  ctx.fillStyle = 'rgba(44, 34, 30, 0.36)';
  ctx.font = 'italic 8px Georgia, serif';
  ctx.fillText('E', 33, 0);
  ctx.fillText('S', 0, 33);
  ctx.fillText('W', -33, 0);
  ctx.restore();
}

export function drawCoastalLighthouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  waterY: number,
  tSec: number
): void {
  ctx.save();
  ctx.translate(x, waterY + 6);

  // Sweeping warm lantern beam
  const sweep = -0.35 + Math.sin(tSec * 0.7) * 0.35;
  ctx.save();
  ctx.translate(0, -64);
  ctx.rotate(sweep);
  const beamGrad = ctx.createLinearGradient(0, 0, 180, 0);
  beamGrad.addColorStop(0, 'rgba(218, 172, 74, 0.22)');
  beamGrad.addColorStop(1, 'rgba(218, 172, 74, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(185, -34);
  ctx.lineTo(185, 26);
  ctx.lineTo(0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rocky crag (#D3C5B4)
  ctx.fillStyle = '#d3c5b4';
  ctx.strokeStyle = '#2c221e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-40, 8);
  ctx.quadraticCurveTo(-30, -12, -10, -10);
  ctx.quadraticCurveTo(10, -14, 28, -4);
  ctx.quadraticCurveTo(40, 2, 44, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Striped masonry tower (#F3EFE0 & #A33B20)
  ctx.fillStyle = '#f3efe0';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.lineTo(-7, -56);
  ctx.lineTo(7, -56);
  ctx.lineTo(11, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(163, 59, 32, 0.82)';
  ctx.beginPath();
  ctx.moveTo(-9.7, -24);
  ctx.lineTo(-8.8, -34);
  ctx.lineTo(8.8, -34);
  ctx.lineTo(9.7, -24);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-8, -43);
  ctx.lineTo(-7.3, -51);
  ctx.lineTo(7.3, -51);
  ctx.lineTo(8, -43);
  ctx.closePath();
  ctx.fill();

  // Lantern room & cap
  ctx.fillStyle = '#f6d26b';
  ctx.fillRect(-6, -67, 12, 10);
  ctx.strokeRect(-6, -67, 12, 10);
  ctx.fillStyle = '#1b3b5b';
  ctx.beginPath();
  ctx.moveTo(-8, -67);
  ctx.lineTo(0, -76);
  ctx.lineTo(8, -67);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawWhale(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tSec: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const bobAngle = Math.sin(tSec * 1.1) * 0.06;
  ctx.rotate(bobAngle);

  // Sea Monster Teal friendly whale (#2D6A6C)
  ctx.fillStyle = 'rgba(45, 106, 108, 0.72)';
  ctx.strokeStyle = '#2c221e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-28, 6);
  ctx.quadraticCurveTo(-22, -16, 4, -14);
  ctx.quadraticCurveTo(22, -12, 28, 4);
  ctx.quadraticCurveTo(10, 12, -28, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tail fluke
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.quadraticCurveTo(-38, -8, -42, -2);
  ctx.quadraticCurveTo(-34, 4, -40, 11);
  ctx.quadraticCurveTo(-30, 8, -26, 4);
  ctx.fill();
  ctx.stroke();

  // Friendly eye
  ctx.fillStyle = '#2c221e';
  ctx.beginPath();
  ctx.arc(14, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Gentle water spout arcs
  const spoutPhase = (Math.sin(tSec * 1.8) + 1) * 0.5;
  ctx.strokeStyle = `rgba(27, 59, 91, ${(0.25 + 0.3 * spoutPhase).toFixed(2)})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(6, -15);
  ctx.quadraticCurveTo(2, -28 - spoutPhase * 6, -6, -24);
  ctx.moveTo(6, -15);
  ctx.quadraticCurveTo(10, -28 - spoutPhase * 6, 17, -24);
  ctx.stroke();

  ctx.restore();
}

export interface OceanBubble {
  u: number;
  v: number;
  r: number;
  speed: number;
  phase: number;
}

export function createOceanBubbles(count = 16): OceanBubble[] {
  return Array.from({ length: count }, () => ({
    u: 0.05 + Math.random() * 0.9,
    v: Math.random(),
    r: 2.2 + Math.random() * 3.8,
    speed: 0.08 + Math.random() * 0.09,
    phase: Math.random() * Math.PI * 2,
  }));
}

export function drawOceanBubbles(
  ctx: CanvasRenderingContext2D,
  bubbles: OceanBubble[],
  width: number,
  topY: number,
  bottomY: number,
  tSec: number,
  dtSec: number
): void {
  const span = Math.max(40, bottomY - topY);
  ctx.save();
  for (const b of bubbles) {
    b.v -= b.speed * dtSec;
    if (b.v < 0) {
      b.v = 1;
      b.u = 0.06 + Math.random() * 0.88;
    }
    const x = b.u * width + Math.sin(tSec * 2 + b.phase) * 6;
    const y = topY + b.v * span;
    const fade = Math.min(1, b.v * 4) * Math.min(1, (1 - b.v) * 6);
    ctx.globalAlpha = 0.5 * fade;

    ctx.fillStyle = 'rgba(205, 224, 232, 0.42)';
    ctx.strokeStyle = 'rgba(27, 59, 91, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iridescent specular dot
    ctx.fillStyle = 'rgba(255, 252, 244, 0.85)';
    ctx.beginPath();
    ctx.arc(x - b.r * 0.34, y - b.r * 0.34, Math.max(0.8, b.r * 0.28), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawKelpMeadow(
  ctx: CanvasRenderingContext2D,
  width: number,
  bottomY: number,
  tSec: number,
  subtle = false
): void {
  const clusters =
    width > 640
      ? [
          { x: width * 0.035, h: 98, blades: 3, tint: 'rgba(104, 146, 128, 0.28)' },
          { x: width * 0.145, h: 74, blades: 2, tint: 'rgba(45, 106, 108, 0.22)' },
          { x: width * 0.855, h: 80, blades: 2, tint: 'rgba(45, 106, 108, 0.22)' },
          { x: width * 0.962, h: 106, blades: 3, tint: 'rgba(104, 146, 128, 0.28)' },
        ]
      : [
          { x: width * 0.05, h: 76, blades: 2, tint: 'rgba(104, 146, 128, 0.22)' },
          { x: width * 0.94, h: 82, blades: 2, tint: 'rgba(45, 106, 108, 0.20)' },
        ];

  ctx.save();
  if (subtle) ctx.globalAlpha = 0.55;
  for (let c = 0; c < clusters.length; c++) {
    const cl = clusters[c];
    for (let b = 0; b < cl.blades; b++) {
      const bx = cl.x + (b - 1) * 14;
      const bh = cl.h * (b === 1 ? 1.12 : 0.82);
      const sway = Math.sin(tSec * 1.05 + c * 1.3 + b * 0.9) * 11;
      const midX = bx + sway * 0.45;
      const tipX = bx + sway;
      const tipY = bottomY - bh;

      ctx.fillStyle = cl.tint;
      ctx.strokeStyle = 'rgba(44, 34, 30, 0.16)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(bx - 4, bottomY + 4);
      ctx.quadraticCurveTo(midX - 7, bottomY - bh * 0.55, tipX, tipY);
      ctx.quadraticCurveTo(midX + 7, bottomY - bh * 0.48, bx + 4, bottomY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny folk-art kelp leaves along stem
      for (let s = 0.28; s <= 0.78; s += 0.25) {
        const lx = bx + sway * s;
        const ly = bottomY - bh * s;
        const dir = Math.round(s * 10) % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(lx + dir * 6, ly, 5.5, 2.3, dir * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(31, 88, 141, 0.22)';
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawReefFish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  facingRight: boolean,
  tSec: number
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(tSec * 3.2 + x * 0.02) * 3);
  if (!facingRight) ctx.scale(-1, 1);
  ctx.scale(scale, scale);

  // Warm ochre-terracotta striped reef fish (Image 1)
  ctx.fillStyle = '#d79e69';
  ctx.strokeStyle = '#2c221e';
  ctx.lineWidth = 1.1;

  // Tail
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-20, -6);
  ctx.quadraticCurveTo(-17, 0, -20, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stripes
  ctx.strokeStyle = 'rgba(139, 71, 46, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -7);
  ctx.lineTo(-4, 7);
  ctx.moveTo(2, -8);
  ctx.lineTo(2, 8);
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#2c221e';
  ctx.beginPath();
  ctx.arc(8, -2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface CreatureSpeech {
  text: string;
  x: number;
  y: number;
  createdAt: number;
  durationMs: number;
}

export function drawCreatureSpeech(
  ctx: CanvasRenderingContext2D,
  speech: CreatureSpeech | null,
  nowMs: number,
  canvasWidth: number
): boolean {
  if (!speech) return false;
  const age = nowMs - speech.createdAt;
  if (age > speech.durationMs) return false;

  const progress = age / speech.durationMs;
  const alpha = progress < 0.14 ? progress / 0.14 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
  const rise = Math.min(1, progress * 3) * 8;

  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = 'italic 13px "Newsreader", Georgia, serif';
  const metrics = ctx.measureText(speech.text);
  const padX = 12;
  const bw = metrics.width + padX * 2;
  const bh = 28;
  const bx = Math.max(16, Math.min(canvasWidth - bw - 16, speech.x - bw / 2));
  const by = Math.max(18, speech.y - bh - 12 - rise);

  // Soft drop shadow
  ctx.fillStyle = 'rgba(44, 34, 30, 0.12)';
  ctx.beginPath();
  ctx.roundRect(bx + 2, by + 3, bw, bh, 11);
  ctx.fill();

  // Aged parchment speech pill
  ctx.fillStyle = '#f8f4e8';
  ctx.strokeStyle = '#2c221e';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 11);
  ctx.fill();
  ctx.stroke();

  // Tiny pointer tail toward the creature
  const tipX = Math.max(bx + 12, Math.min(bx + bw - 12, speech.x));
  ctx.fillStyle = '#f8f4e8';
  ctx.beginPath();
  ctx.moveTo(tipX - 5, by + bh - 0.5);
  ctx.lineTo(tipX, by + bh + 6);
  ctx.lineTo(tipX + 5, by + bh - 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tipX - 5, by + bh);
  ctx.lineTo(tipX, by + bh + 6);
  ctx.lineTo(tipX + 5, by + bh);
  ctx.stroke();

  ctx.fillStyle = '#2c221e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(speech.text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
  return true;
}
