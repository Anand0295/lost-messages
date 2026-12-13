import Matter from 'matter-js';
import { api, type Jar, type User } from './api';
import { drawPaperBackground } from './paperTexture';
import { getSeaCreatureImages, type SeaCreatureImages } from './seaCreatures';
import { nauticalAudio } from './nauticalAudio';
import { getBottleImages, HERO_BOTTLE_DATA_URL } from './sprites';
import {
  createAmbientMotes,
  createOceanBubbles,
  drawAmbientMotes,
  drawCoastalLighthouse,
  drawCompassRose,
  drawCreatureSpeech,
  drawKelpMeadow,
  drawOceanBubbles,
  drawPaperBoat,
  drawReefFish,
  spawnSplash,
  spawnStarburst,
  stepAndDrawParticles,
  type CreatureSpeech,
  type PaperBoat,
  type Ripple,
  type Sparkle,
} from './whimsy';

interface DriftBottleMeta {
  jar: Jar | null;
  w: number;
  h: number;
  variant: number;
  phase: number;
  targetDepth: number;
  wasInWater: boolean;
  label: string;
  sprite: HTMLCanvasElement;
  spriteW: number;
  spriteH: number;
}

function buildBottleSprite(
  baseImg: HTMLCanvasElement,
  w: number,
  h: number,
  label: string,
  fontSizePx: number
): { sprite: HTMLCanvasElement; spriteW: number; spriteH: number } {
  const padX = label ? Math.max(w, label.length * fontSizePx * 0.65 + 24) : w;
  const spriteW = Math.ceil(Math.max(w, padX));
  const labelExtraH = label ? 22 : 0;
  const spriteH = Math.ceil(h + labelExtraH);
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = spriteW * scale;
  c.height = spriteH * scale;
  const sctx = c.getContext('2d')!;
  sctx.scale(scale, scale);
  sctx.drawImage(baseImg, (spriteW - w) / 2, 0, w, h);
  if (label) {
    sctx.font = `400 ${fontSizePx}px "Newsreader", Georgia, serif`;
    sctx.textAlign = 'center';
    sctx.textBaseline = 'top';
    sctx.lineWidth = 3;
    sctx.strokeStyle = 'rgba(244, 237, 220, 0.86)';
    sctx.strokeText(label, spriteW / 2, h + 3);
    sctx.fillStyle = 'rgba(25, 23, 20, 0.9)';
    sctx.fillText(label, spriteW / 2, h + 3);
  }
  return { sprite: c, spriteW, spriteH };
}

export function mountHomeStage(
  root: HTMLElement,
  opts: {
    getUser: () => User | null;
    onOpenLogin: () => void;
    onOpenMyJars: () => void;
    onCreateJar: () => void;
    onNavigateJar: (slug: string) => void;
  }
): () => void {
  root.innerHTML = `
    <section class="home-stage">
      <canvas id="home-canvas" aria-hidden="true"></canvas>
      <button id="sound-toggle" class="sound-corner-btn" type="button" title="Toggle whimsical nautical waltz"></button>
      <button id="myjar-button" class="myjar-corner-link" type="button"></button>
      <div class="home-hero">
        <svg class="hero-arc-title" viewBox="0 0 320 76" aria-label="lost messages" role="img">
          <defs>
            <path id="hero-title-arc" d="M 32 66 Q 160 14 288 66" />
          </defs>
          <text class="hero-arc-text">
            <textPath href="#hero-title-arc" startOffset="50%" text-anchor="middle">lost messages</textPath>
          </text>
        </svg>
        <div class="home-logo-wrap" id="home-logo-wrap">
          <img class="home-logo-jar" id="home-logo-jar" src="${HERO_BOTTLE_DATA_URL}" alt="lost messages" />
        </div>
        <button id="make-jar-button" class="hero-cta" type="button">Create a Bottle</button>
      </div>
    </section>
  `;

  const canvas = root.querySelector('#home-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const myJarBtn = root.querySelector('#myjar-button') as HTMLButtonElement;
  const soundBtn = root.querySelector('#sound-toggle') as HTMLButtonElement;
  const logoWrap = root.querySelector('#home-logo-wrap')!;
  const logoImg = root.querySelector('#home-logo-jar') as HTMLImageElement;
  const makeJarBtn = root.querySelector('#make-jar-button') as HTMLButtonElement;

  const syncSoundBtn = (playing: boolean) => {
    const muted = nauticalAudio.isMutedByPref();
    soundBtn.textContent = muted ? '♪ muted' : playing ? '♪ sea waltz' : '♪ play music';
    soundBtn.classList.toggle('is-muted', muted);
  };
  syncSoundBtn(nauticalAudio.getActive());
  const unsubAudio = nauticalAudio.onChange(syncSoundBtn);
  soundBtn.addEventListener('click', () => {
    void nauticalAudio.toggle();
  });

  const updateCornerLabel = () => {
    myJarBtn.textContent = opts.getUser() ? 'My Bottles' : 'Login';
  };
  updateCornerLabel();

  myJarBtn.addEventListener('click', () => {
    if (opts.getUser()) opts.onOpenMyJars();
    else opts.onOpenLogin();
  });
  makeJarBtn.addEventListener('click', () => {
    if (opts.getUser()) opts.onCreateJar();
    else opts.onOpenLogin();
  });

  const ripples: Ripple[] = [];
  const sparkles: Sparkle[] = [];
  const motes = createAmbientMotes(26);
  const oceanBubbles = createOceanBubbles(16);
  const paperBoats: PaperBoat[] = [
    { x: window.innerWidth * 0.24, speed: 15, scale: 0.95, phase: 0.4, kind: 'schooner' },
    { x: window.innerWidth * 0.78, speed: -11, scale: 0.78, phase: 2.8, kind: 'origami' },
  ];

  const creatureQuips: Record<string, string[]> = {
    pufferfish: [
      "that's deep. i'm bloated.",
      'side-eyeing the abyss rn',
      'did not ask for your hot take',
    ],
    crab: [
      'pinch to zoom on your regrets',
      'walking sideways out of this convo',
      'emotionally hard-shelled',
    ],
    seahorse: [
      'overthinking at 4 knots',
      'built like a question mark tbh',
      'vibing vertically since 1800',
    ],
    jellyfish: [
      'no spine, still floating',
      'drifting past all accountability',
      '95% water, 5% audacity',
    ],
    octopus: [
      '8 arms, zero texts back',
      'multitasking my existential dread',
      'brb releasing ink & logging off',
    ],
    whale: [
      'sorry i swallowed your draft',
      'carrying 42 tons of unread feelings',
      'big mood, low frequency',
    ],
  };

  interface CreatureHitbox {
    id: string;
    x: number;
    y: number;
    r: number;
  }
  let creatureHitboxes: CreatureHitbox[] = [];
  let activeSpeech: CreatureSpeech | null = null;
  let reactedId = '';
  let reactedUntil = 0;
  const quipIndex: Record<string, number> = {};

  let lastHeroSparkleAt = 0;
  logoWrap.addEventListener('pointermove', (e: Event) => {
    const pe = e as PointerEvent;
    const rect = logoImg.getBoundingClientRect();
    const rel = (pe.clientX - rect.left) / Math.max(1, rect.width);
    logoImg.classList.remove('tilt-left', 'tilt-right', 'wobble');
    if (rel < 0.34) logoImg.classList.add('tilt-right');
    else if (rel > 0.66) logoImg.classList.add('tilt-left');
    else logoImg.classList.add('wobble');

    if (performance.now() - lastHeroSparkleAt > 420) {
      lastHeroSparkleAt = performance.now();
      spawnStarburst(sparkles, pe.clientX, pe.clientY - 12, 4);
    }
  });
  logoWrap.addEventListener('pointerleave', () => {
    logoImg.classList.remove('tilt-left', 'tilt-right', 'wobble');
  });

  // Physics world (tuned solver iterations for smooth 60fps across 85+ floating bottles)
  const engine = Matter.Engine.create({
    gravity: { x: 0, y: 1, scale: 0.0012 },
    enableSleeping: false,
    positionIterations: 4,
    velocityIterations: 3,
  });

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const wallThickness = 300;
  let floor = Matter.Bodies.rectangle(width / 2, height + wallThickness / 2, width + 600, wallThickness, {
    isStatic: true,
  });
  let wallLeft = Matter.Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height * 4, {
    isStatic: true,
  });
  let wallRight = Matter.Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height * 4, {
    isStatic: true,
  });
  Matter.World.add(engine.world, [floor, wallLeft, wallRight]);

  const mouse = Matter.Mouse.create(canvas);
  const mouseConstraint = Matter.MouseConstraint.create(engine, {
    mouse,
    constraint: { stiffness: 0.24, damping: 0.12, render: { visible: false } },
  });
  Matter.World.add(engine.world, mouseConstraint);

  const metaMap = new Map<number, DriftBottleMeta>();
  const bottleBodies: Matter.Body[] = [];
  let draggedBody: Matter.Body | null = null;

  Matter.Events.on(mouseConstraint, 'startdrag', (evt) => {
    const dragEvt = evt as unknown as { body?: Matter.Body };
    draggedBody = dragEvt.body ?? null;
    if (draggedBody) {
      draggedBody.frictionAir = 0.08;
      canvas.style.cursor = 'grabbing';
    }
  });

  Matter.Events.on(mouseConstraint, 'enddrag', (evt) => {
    const dragEvt = evt as unknown as { body?: Matter.Body };
    const body = dragEvt.body ?? draggedBody;
    draggedBody = null;
    canvas.style.cursor = 'default';
    if (body) {
      const meta = metaMap.get(body.id);
      if (meta) {
        const baseWaterY = height * (width <= 720 ? 0.73 : 0.71);
        const surfaceY = waveHeightAt(body.position.x, performance.now() / 1000, baseWaterY);
        if (body.position.y >= surfaceY - 10) {
          const span = Math.max(40, height - baseWaterY - 46);
          meta.targetDepth = Math.max(0.02, Math.min(0.9, (body.position.y - surfaceY - 14) / span));
        }
      }
    }
  });

  const syncSize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mouse.pixelRatio = dpr;

    Matter.World.remove(engine.world, [floor, wallLeft, wallRight]);
    floor = Matter.Bodies.rectangle(width / 2, height + wallThickness / 2, width + 600, wallThickness, {
      isStatic: true,
    });
    wallLeft = Matter.Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height * 4, {
      isStatic: true,
    });
    wallRight = Matter.Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height * 4, {
      isStatic: true,
    });
    Matter.World.add(engine.world, [floor, wallLeft, wallRight]);
  };
  window.addEventListener('resize', syncSize);
  syncSize();

  let downTime = 0;
  let downPos = { x: 0, y: 0 };

  canvas.addEventListener('pointerdown', (e) => {
    downTime = performance.now();
    downPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (draggedBody) {
      canvas.style.cursor = 'grabbing';
      return;
    }
    const bottleHits = Matter.Query.point(bottleBodies, { x: e.clientX, y: e.clientY });
    const overCreature = creatureHitboxes.some(
      (c) => Math.hypot(e.clientX - c.x, e.clientY - c.y) <= c.r
    );
    if (bottleHits.length > 0) canvas.style.cursor = 'grab';
    else if (overCreature) canvas.style.cursor = 'pointer';
    else canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerup', (e) => {
    const elapsed = performance.now() - downTime;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (elapsed <= 400 && dist <= 10) {
      const hits = Matter.Query.point(bottleBodies, { x: e.clientX, y: e.clientY });
      for (const hit of hits) {
        const meta = metaMap.get(hit.id);
        if (meta?.jar) {
          nauticalAudio.playBottleClink();
          opts.onNavigateJar(meta.jar.slug);
          return;
        }
      }
      // Check witty sea creatures when not clicking a bottle
      for (const c of creatureHitboxes) {
        if (Math.hypot(e.clientX - c.x, e.clientY - c.y) <= c.r) {
          const list = creatureQuips[c.id];
          if (list && list.length > 0) {
            const nextIdx = (quipIndex[c.id] ?? 0) % list.length;
            quipIndex[c.id] = nextIdx + 1;
            const now = performance.now();
            activeSpeech = {
              text: list[nextIdx],
              x: c.x,
              y: c.y - c.r * 0.65,
              createdAt: now,
              durationMs: 3200,
            };
            reactedId = c.id;
            reactedUntil = now + 900;
            spawnStarburst(sparkles, c.x, c.y, 7);
            nauticalAudio.playCreaturePop();
          }
          break;
        }
      }
    }
  });

  let bottleImgs: HTMLCanvasElement[] = [];
  let creatureImgs: SeaCreatureImages | null = null;
  let spawnTimer: number | null = null;
  let destroyed = false;

  void Promise.all([api.listPublicJars(), getBottleImages(), getSeaCreatureImages()]).then(
    ([res, imgs, creatures]) => {
      if (destroyed) return;
      bottleImgs = imgs;
      creatureImgs = creatures;
    const realJars = res.jars;
    const isMobile = width <= 720;
    const totalCount = isMobile ? Math.max(realJars.length, 22) : Math.max(realJars.length, 42);

    const queue: (Jar | null)[] = [...realJars];
    while (queue.length < totalCount) queue.push(null);

    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }

    let idx = 0;
    const densityFactor = queue.length > 60 ? (isMobile ? 0.62 : 0.76) : 1;
    const labelFontPx = queue.length > 55 ? 11.5 : 13.5;
    const spawnNext = () => {
      if (destroyed || idx >= queue.length) {
        if (spawnTimer !== null) window.clearInterval(spawnTimer);
        return;
      }
      const jar = queue[idx++];
      const baseScale = jar ? 0.86 + Math.random() * 0.22 : 0.65 + Math.random() * 0.4;
      const scale = baseScale * densityFactor;
      const variant = idx % 3;
      const w = (variant === 0 ? 58 : 62) * scale;
      const h = 86 * scale;
      const x = 56 + Math.random() * Math.max(120, width - 112);
      const y = -h * 1.8 - Math.random() * 240;
      const label = jar ? jar.title || jar.slug : '';
      const { sprite, spriteW, spriteH } = buildBottleSprite(
        bottleImgs[variant % bottleImgs.length],
        w,
        h,
        label,
        labelFontPx
      );

      const body = Matter.Bodies.rectangle(x, y, w * 0.78, h * 0.86, {
        chamfer: { radius: 8 * scale },
        restitution: 0.16,
        friction: 0.35,
        frictionAir: 0.015,
        density: 0.0014,
        angle: (Math.random() - 0.5) * 0.9,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.025);
      metaMap.set(body.id, {
        jar,
        w,
        h,
        variant,
        phase: Math.random() * Math.PI * 2,
        targetDepth: Math.random() * 0.85,
        wasInWater: false,
        label,
        sprite,
        spriteW,
        spriteH,
      });
      bottleBodies.push(body);
      Matter.World.add(engine.world, body);
    };

    spawnTimer = window.setInterval(spawnNext, queue.length > 55 ? 24 : 55);
  });

  function waveHeightAt(x: number, t: number, baseY: number): number {
    return (
      baseY +
      Math.sin(x * 0.011 + t * 1.15) * 7 +
      Math.sin(x * 0.023 - t * 0.8) * 3.5
    );
  }

  function drawOceanTide(t: number): number {
    const baseY = height * (width <= 720 ? 0.73 : 0.71);

    // Subtle sea-glass watercolor tint below waterline
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 24) {
      ctx.lineTo(x, waveHeightAt(x, t, baseY));
    }
    ctx.lineTo(width, height);
    ctx.closePath();

    const seaGrad = ctx.createLinearGradient(0, baseY - 10, 0, height);
    seaGrad.addColorStop(0, 'rgba(45, 106, 108, 0.16)');
    seaGrad.addColorStop(0.55, 'rgba(27, 59, 91, 0.22)');
    seaGrad.addColorStop(1, 'rgba(27, 59, 91, 0.32)');
    ctx.fillStyle = seaGrad;
    ctx.fill();

    // 3 hand-inked wave contour lines in Deep Maritime Navy & Teal
    const layers = [
      { dy: 0, amp: 1, speed: 1, lw: 1.6, color: '27, 59, 91', alpha: 0.38 },
      { dy: 34, amp: 0.75, speed: -0.75, lw: 1.2, color: '45, 106, 108', alpha: 0.26 },
      { dy: 74, amp: 0.55, speed: 0.55, lw: 0.95, color: '44, 34, 30', alpha: 0.15 },
    ];
    for (const layer of layers) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 18) {
        const y =
          baseY +
          layer.dy +
          Math.sin(x * 0.011 + t * 1.15 * layer.speed) * 7 * layer.amp +
          Math.sin(x * 0.023 - t * 0.8) * 3.5 * layer.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${layer.color}, ${layer.alpha})`;
      ctx.lineWidth = layer.lw;
      ctx.stroke();
    }
    ctx.restore();

    return baseY;
  }

  let lastTs = performance.now();
  let rafId = 0;

  const render = (now: number) => {
    if (destroyed) return;
    const dt = Math.min(32, now - lastTs);
    const dtSec = dt / 1000;
    lastTs = now;
    const tSec = now / 1000;

    const baseWaterY = height * (width <= 720 ? 0.73 : 0.71);

    // Apply gentle Archimedes buoyancy & tide drift to submerged bottles (skip currently held bottle)
    for (const body of bottleBodies) {
      if (body === draggedBody) continue;
      const meta = metaMap.get(body.id);
      if (!meta) continue;
      const surfaceY = waveHeightAt(body.position.x, tSec, baseWaterY);
      const targetFloatY = surfaceY + meta.targetDepth * (height - baseWaterY - 46) + 14;

      if (body.position.y > surfaceY - 8) {
        if (!meta.wasInWater) {
          meta.wasInWater = true;
          if (body.velocity.y > 1.5) {
            spawnSplash(ripples, sparkles, body.position.x, surfaceY, Math.min(1.3, body.velocity.y * 0.25));
          }
        }
        body.frictionAir = 0.062;
        const submersion = body.position.y - targetFloatY;
        if (submersion > -10) {
          const buoy = -body.mass * 0.00125 * (1 + Math.max(-0.4, Math.min(1.4, submersion * 0.03)));
          const driftX = Math.sin(tSec * 0.65 + meta.phase) * 0.00018 * body.mass;
          Matter.Body.applyForce(body, body.position, { x: driftX, y: buoy });
        }
        const desiredAngle = Math.sin(tSec * 1.1 + meta.phase) * 0.34 + (meta.phase % 2 > 1 ? 0.35 : -0.35);
        const angleDiff = desiredAngle - body.angle;
        Matter.Body.setAngularVelocity(body, body.angularVelocity * 0.92 + angleDiff * 0.015);
      } else {
        meta.wasInWater = false;
        body.frictionAir = 0.012;
      }
    }

    Matter.Engine.update(engine, dt);

    // 1. Aged crumpled sea-chart background, compass rose & ambient motes
    drawPaperBackground(ctx, width, height);
    drawAmbientMotes(ctx, motes, width, height, tSec, dtSec);
    if (width > 540) {
      drawCompassRose(ctx, 64, 64, tSec);
    }

    const nextHitboxes: CreatureHitbox[] = [];

    // Drifting translucent watercolor jellyfish in upper-right chart space
    if (creatureImgs && width > 560) {
      const jx = width * 0.87 + Math.sin(tSec * 0.42) * 14;
      const jy = height * 0.25 + Math.sin(tSec * 1.1) * 10;
      const jPulse = 1 + Math.sin(tSec * 2.2) * 0.04;
      const jReact = reactedId === 'jellyfish' && now < reactedUntil ? 1.14 : 1;
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.translate(jx, jy);
      ctx.rotate(Math.sin(tSec * 0.7) * 0.08);
      ctx.scale(jPulse * jReact, (2 - jPulse) * jReact);
      ctx.drawImage(creatureImgs.jellyfish, -34, -42, 68, 86);
      ctx.restore();
      nextHitboxes.push({ id: 'jellyfish', x: jx, y: jy, r: 36 });
    }

    // 2. Coastal lighthouse & big majestic speckled whale along the horizon before ocean waves
    if (width > 640) {
      drawCoastalLighthouse(ctx, 84, waveHeightAt(84, tSec, baseWaterY), tSec);
    }
    if (creatureImgs) {
      const whaleW = width > 720 ? 290 : 190;
      const whaleH = whaleW * (190 / 360);
      const whaleX = width * (width > 720 ? 0.8 : 0.77) + Math.sin(tSec * 0.22) * 24;
      const whaleY = waveHeightAt(whaleX, tSec, baseWaterY) - whaleH * 0.18 + Math.sin(tSec * 0.95) * 4;
      const wReact = reactedId === 'whale' && now < reactedUntil ? 1.09 : 1;
      const wTilt = Math.sin(tSec * 0.85) * 0.045;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(whaleX, whaleY);
      ctx.rotate(wTilt);
      ctx.scale(wReact, wReact);
      ctx.drawImage(creatureImgs.bigWhale, -whaleW / 2, -whaleH / 2, whaleW, whaleH);

      // Animated gentle blowhole mist spout above the head
      const spoutPhase = (Math.sin(tSec * 1.65) + 1) * 0.5;
      ctx.strokeStyle = `rgba(27, 59, 91, ${(0.22 + 0.28 * spoutPhase).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      const bhX = -whaleW * 0.22;
      const bhY = -whaleH * 0.28;
      ctx.beginPath();
      ctx.moveTo(bhX, bhY);
      ctx.quadraticCurveTo(bhX - 10, bhY - 22 - spoutPhase * 12, bhX - 24, bhY - 16 - spoutPhase * 6);
      ctx.moveTo(bhX, bhY);
      ctx.quadraticCurveTo(bhX + 10, bhY - 22 - spoutPhase * 12, bhX + 22, bhY - 15 - spoutPhase * 6);
      ctx.stroke();
      ctx.restore();
      nextHitboxes.push({ id: 'whale', x: whaleX, y: whaleY, r: whaleW * 0.34 });
    }

    // 3. Ocean tide ink layers, swaying kelp meadow, bubbles & striped reef fish
    drawOceanTide(tSec);
    drawKelpMeadow(ctx, width, height, tSec, false);
    drawOceanBubbles(ctx, oceanBubbles, width, baseWaterY + 8, height - 16, tSec, dtSec);

    // Striped reef fish pair gliding near the lower tide
    const fishCycle = ((tSec * 22) % (width + 180)) - 90;
    const fishY = baseWaterY + (height - baseWaterY) * 0.56;
    drawReefFish(ctx, fishCycle, fishY, 0.82, true, tSec);
    drawReefFish(ctx, fishCycle - 32, fishY + 14, 0.62, true, tSec + 0.8);

    for (const boat of paperBoats) {
      boat.x += boat.speed * dtSec;
      if (boat.x > width + 45) boat.x = -45;
      if (boat.x < -45) boat.x = width + 45;
      const by = waveHeightAt(boat.x, tSec, baseWaterY) - 4;
      const slope =
        (waveHeightAt(boat.x + 8, tSec, baseWaterY) -
          waveHeightAt(boat.x - 8, tSec, baseWaterY)) /
        16;
      const angle = Math.atan(slope) + Math.sin(tSec * 1.5 + boat.phase) * 0.05;
      drawPaperBoat(ctx, boat.x, by, angle, boat.scale, boat.kind);
    }

    // 3b. Seabed shells & watercolor / cobalt folk-art sea creatures (behind drifting bottles)
    if (creatureImgs) {
      // Static seabed indigo shells & starfish resting quietly near floor margins
      ctx.save();
      ctx.globalAlpha = 0.72;
      if (width > 540) {
        ctx.drawImage(creatureImgs.conch, width * 0.16 - 20, height - 56, 42, 38);
        ctx.drawImage(creatureImgs.sandDollar, width * 0.24 - 16, height - 48, 32, 32);
        ctx.drawImage(creatureImgs.coralStar, width * 0.31 - 15, height - 46, 30, 30);
        ctx.drawImage(creatureImgs.scallop, width * 0.69 - 18, height - 48, 36, 32);
        ctx.drawImage(creatureImgs.starfish, width * 0.78 - 18, height - 52, 38, 38);
      } else {
        ctx.drawImage(creatureImgs.sandDollar, width * 0.16 - 14, height - 44, 28, 28);
        ctx.drawImage(creatureImgs.starfish, width * 0.82 - 16, height - 46, 32, 32);
      }
      ctx.restore();

      // Ornate folk-art indigo seahorse floating gracefully left-tide
      if (width > 580) {
        const sx = width * 0.14;
        const sy = baseWaterY + (height - baseWaterY) * 0.34 + Math.sin(tSec * 1.4) * 6;
        const sReact = reactedId === 'seahorse' && now < reactedUntil ? 1.15 : 1;
        ctx.save();
        ctx.globalAlpha = 0.82;
        ctx.translate(sx, sy);
        ctx.rotate(Math.sin(tSec * 1.1) * 0.07);
        ctx.scale(sReact, sReact);
        ctx.drawImage(creatureImgs.seahorse, -22, -35, 44, 70);
        ctx.restore();
        nextHitboxes.push({ id: 'seahorse', x: sx, y: sy, r: 30 });
      }

      // Grumpy side-eye spiky pufferfish cruising mid-tide
      const px = width * 0.38 + Math.sin(tSec * 0.32) * (width * 0.16);
      const py = baseWaterY + (height - baseWaterY) * 0.42 + Math.sin(tSec * 1.9) * 5;
      const pFacingRight = Math.cos(tSec * 0.32) > 0;
      const pReact = reactedId === 'pufferfish' && now < reactedUntil ? 1.22 : 1;
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.translate(px, py);
      if (pFacingRight) ctx.scale(-1, 1);
      ctx.scale(pReact, pReact);
      ctx.drawImage(creatureImgs.pufferfish, -34, -26, 68, 52);
      ctx.restore();
      nextHitboxes.push({ id: 'pufferfish', x: px, y: py, r: 30 });

      // Folk-art indigo crab on bottom-left seabed
      const cx = width * (width > 540 ? 0.075 : 0.12) + Math.sin(tSec * 0.85) * 6;
      const cy = height - 42;
      const crabWiggle = reactedId === 'crab' && now < reactedUntil ? Math.sin(tSec * 28) * 0.14 : 0;
      ctx.save();
      ctx.globalAlpha = 0.84;
      ctx.translate(cx, cy);
      ctx.rotate(crabWiggle);
      ctx.drawImage(creatureImgs.crab, -28, -24, 56, 48);
      ctx.restore();
      nextHitboxes.push({ id: 'crab', x: cx, y: cy, r: 28 });

      // Cheeky watercolor octopus peeking at bottom-right seabed
      const ox = width * (width > 540 ? 0.905 : 0.88);
      const oy = height - 44 + Math.sin(tSec * 1.25 + 1) * 3;
      const oReact = reactedId === 'octopus' && now < reactedUntil ? 1.15 : 1;
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.translate(ox, oy);
      ctx.scale(oReact, oReact);
      ctx.drawImage(creatureImgs.octopus, -30, -28, 60, 56);
      ctx.restore();
      nextHitboxes.push({ id: 'octopus', x: ox, y: oy, r: 30 });
    }
    creatureHitboxes = nextHitboxes;

    // 4. Pre-composited Bottle + Label sprites (draw carried bottle last with subtle lift shadow)
    if (bottleImgs.length > 0) {
      for (const body of bottleBodies) {
        if (body === draggedBody) continue;
        const meta = metaMap.get(body.id);
        if (!meta) continue;
        ctx.save();
        ctx.translate(body.position.x, body.position.y);
        ctx.rotate(body.angle);
        ctx.drawImage(meta.sprite, -meta.spriteW / 2, -meta.h / 2, meta.spriteW, meta.spriteH);
        ctx.restore();
      }
      if (draggedBody) {
        const meta = metaMap.get(draggedBody.id);
        if (meta) {
          ctx.save();
          ctx.translate(draggedBody.position.x, draggedBody.position.y);
          ctx.rotate(draggedBody.angle);
          ctx.scale(1.07, 1.07);
          ctx.shadowColor = 'rgba(44, 34, 30, 0.24)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 6;
          ctx.drawImage(meta.sprite, -meta.spriteW / 2, -meta.h / 2, meta.spriteW, meta.spriteH);
          ctx.restore();
        }
      }
    }

    // 5. Water ripples, storybook sparkles & witty creature speech bubble
    stepAndDrawParticles(ctx, ripples, sparkles, dtSec);
    if (!drawCreatureSpeech(ctx, activeSpeech, now, width)) {
      activeSpeech = null;
    }

    rafId = requestAnimationFrame(render);
  };
  rafId = requestAnimationFrame(render);

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    unsubAudio();
    if (spawnTimer !== null) window.clearInterval(spawnTimer);
    window.removeEventListener('resize', syncSize);
    Matter.World.clear(engine.world, false);
    Matter.Engine.clear(engine);
  };
}
