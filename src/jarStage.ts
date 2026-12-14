import Matter from 'matter-js';
import { api, type Jar, type JarMessage } from './api';
import { nauticalAudio } from './nauticalAudio';
import { drawPaperBackground } from './paperTexture';
import { getSeaCreatureImages, type SeaCreatureImages } from './seaCreatures';
import {
  createAmbientMotes,
  createOceanBubbles,
  drawAmbientMotes,
  drawKelpMeadow,
  drawOceanBubbles,
  spawnStarburst,
  stepAndDrawParticles,
  type Ripple,
  type Sparkle,
} from './whimsy';

interface LetterMeta {
  char: string;
  stringId: string;
  senderName: string;
  createdAt: string;
  bodyText: string;
  radius: number;
  lineRow: number;
}

interface TweenEntry {
  body: Matter.Body;
  startX: number;
  startY: number;
  startAngle: number;
  targetX: number;
  targetY: number;
  targetAngle: number;
  delayMs: number;
}

interface SavedPileState {
  x: number;
  y: number;
  angle: number;
}

function formatRevivedDate(sender: string, iso: string): string {
  const date = new Date(iso);
  const datePart = date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `from ${sender || 'Anonymous'} · ${datePart} · ${timePart}`;
}

function measureCharacters(box: HTMLElement): {
  char: string;
  x: number;
  y: number;
  radius: number;
  lineRow: number;
}[] {
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const out: { char: string; x: number; y: number; radius: number; lineRow: number }[] = [];
  const rowYs: number[] = [];

  let node = walker.nextNode() as Text | null;
  while (node) {
    const val = node.nodeValue ?? '';
    for (let i = 0; i < val.length; i++) {
      const ch = val[i];
      if (/\s/.test(ch)) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let rowIdx = rowYs.findIndex((ry) => Math.abs(ry - cy) < 12);
      if (rowIdx === -1) {
        rowYs.push(cy);
        rowIdx = rowYs.length - 1;
      }

      out.push({
        char: ch,
        x: cx,
        y: cy,
        radius: (Math.max(rect.width, 30) / 2) * 0.58,
        lineRow: rowIdx,
      });
    }
    node = walker.nextNode() as Text | null;
  }
  return out;
}

export function mountJarStage(
  root: HTMLElement,
  jar: Jar,
  initialMessages: JarMessage[],
  opts: {
    onBackHome: () => void;
    onToast: (msg: string, isError?: boolean) => void;
  }
): () => void {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const attrKey = `textjar.attr.${jar.slug}`;
  const draftKey = `lost_messages.draft.${jar.slug}`;

  root.innerHTML = `
    <section class="jar-stage" id="jar-stage">
      <canvas id="jar-canvas" aria-hidden="true"></canvas>

      <header class="jar-header">
        <div class="jar-header-top">
          <a href="/" class="jar-header-back" id="jar-back">← bottles</a>
          <button type="button" class="jar-share-inline" id="jar-copy-link">copy link</button>
          <button type="button" class="jar-share-inline" id="jar-stir" title="Stir the fallen letters">~ stir</button>
          <button type="button" class="jar-share-inline" id="jar-sound-toggle" title="Toggle whimsical nautical waltz"></button>
        </div>
        <h1 id="jar-title"></h1>
        <p class="muted" id="jar-desc"></p>
      </header>

      <div id="jar-letter-count">0</div>

      <div class="typing-wrap" id="typing-wrap">
        <div
          id="typing-box"
          contenteditable="true"
          spellcheck="false"
          data-placeholder="type here…"
        ></div>
        <div id="jar-revived-date" class="hidden"></div>
        <div id="jar-attribution" class="jar-attribution hidden">
          <span>from</span>
          <input id="jar-attribution-name" type="text" placeholder="your name" maxlength="50" />
          <label>
            <input id="jar-attribution-anon-toggle" type="checkbox" />
            <span>anonymous</span>
          </label>
          <button type="button" class="jar-share-inline" id="jar-attr-send">send ↵</button>
        </div>
      </div>

      <div id="jar-hint"></div>
    </section>
  `;

  const stageEl = root.querySelector('#jar-stage')!;
  const canvas = root.querySelector('#jar-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const backLink = root.querySelector('#jar-back') as HTMLAnchorElement;
  const copyLinkBtn = root.querySelector('#jar-copy-link') as HTMLButtonElement;
  const stirBtn = root.querySelector('#jar-stir') as HTMLButtonElement;
  const jarSoundBtn = root.querySelector('#jar-sound-toggle') as HTMLButtonElement;
  const titleEl = root.querySelector('#jar-title')!;
  const descEl = root.querySelector('#jar-desc')!;
  const countEl = root.querySelector('#jar-letter-count')!;
  const typingBox = root.querySelector('#typing-box') as HTMLDivElement;
  const revivedDateEl = root.querySelector('#jar-revived-date')!;
  const attrWrap = root.querySelector('#jar-attribution')!;
  const attrNameInput = root.querySelector('#jar-attribution-name') as HTMLInputElement;
  const attrAnonToggle = root.querySelector('#jar-attribution-anon-toggle') as HTMLInputElement;
  const attrSendBtn = root.querySelector('#jar-attr-send') as HTMLButtonElement;
  const hintEl = root.querySelector('#jar-hint')!;

  let savedDraftPending = '';
  try {
    savedDraftPending = localStorage.getItem(draftKey) || '';
  } catch {
    // ignore storage read error
  }

  titleEl.textContent = jar.title;
  if (jar.description) descEl.textContent = jar.description;
  else descEl.classList.add('hidden');

  const syncJarSound = (playing: boolean) => {
    const muted = nauticalAudio.isMutedByPref();
    jarSoundBtn.textContent = muted ? '♪ muted' : playing ? '♪ sea waltz' : '♪ music';
  };
  syncJarSound(nauticalAudio.getActive());
  const unsubJarAudio = nauticalAudio.onChange(syncJarSound);
  jarSoundBtn.addEventListener('click', () => {
    void nauticalAudio.toggle();
  });

  backLink.addEventListener('click', (e) => {
    e.preventDefault();
    opts.onBackHome();
  });

  copyLinkBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      opts.onToast('Bottle link copied');
    } catch {
      opts.onToast('Copy failed', true);
    }
  });

  // Matter.js world
  const engine = Matter.Engine.create({
    gravity: { x: 0, y: 1, scale: 0.0014 },
    enableSleeping: true,
    positionIterations: 5,
    velocityIterations: 4,
  });

  const glyphCache = new Map<string, HTMLCanvasElement>();
  void document.fonts?.load('32px "Henny Penny"').then(() => {
    glyphCache.clear();
  });
  void document.fonts?.ready.then(() => {
    glyphCache.clear();
  });
  const getGlyphBitmap = (ch: string): HTMLCanvasElement => {
    const existing = glyphCache.get(ch);
    if (existing) return existing;
    const c = document.createElement('canvas');
    c.width = 88;
    c.height = 88;
    const gctx = c.getContext('2d')!;
    gctx.font = '400 32px "Henny Penny", "Mystery Quest", "Emilys Candy", cursive';
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    gctx.fillStyle = 'rgba(44, 34, 30, 0.92)';
    gctx.scale(2, 2);
    gctx.fillText(ch, 22, 22);
    glyphCache.set(ch, c);
    return c;
  };

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const wallT = 300;
  let walls: Matter.Body[] = [];

  const createWalls = () => {
    if (walls.length) Matter.World.remove(engine.world, walls);
    walls = [
      Matter.Bodies.rectangle(width / 2, height + wallT / 2, width + 600, wallT, { isStatic: true }),
      Matter.Bodies.rectangle(width / 2, -wallT / 2, width + 600, wallT, { isStatic: true }),
      Matter.Bodies.rectangle(-wallT / 2, height / 2, wallT, height * 2 + 600, { isStatic: true }),
      Matter.Bodies.rectangle(width + wallT / 2, height / 2, wallT, height * 2 + 600, { isStatic: true }),
    ];
    Matter.World.add(engine.world, walls);
  };

  const mouse = Matter.Mouse.create(canvas);
  const mouseConstraint = Matter.MouseConstraint.create(engine, {
    mouse,
    constraint: { stiffness: 0.22, damping: 0.1, render: { visible: false } },
  });
  Matter.World.add(engine.world, mouseConstraint);

  const syncSize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mouse.pixelRatio = dpr;
    createWalls();
  };
  window.addEventListener('resize', syncSize);
  syncSize();

  const onViewportResize = () => {
    if (!window.visualViewport) return;
    const kbLift = Math.max(0, window.innerHeight - window.visualViewport.height) * 0.42;
    document.documentElement.style.setProperty('--kb-lift', `${kbLift}px`);
  };
  window.visualViewport?.addEventListener('resize', onViewportResize);

  const ripples: Ripple[] = [];
  const sparkles: Sparkle[] = [];
  const motes = createAmbientMotes(22);
  const oceanBubbles = createOceanBubbles(10);
  let creatureImgs: SeaCreatureImages | null = null;
  void getSeaCreatureImages().then((imgs) => {
    creatureImgs = imgs;
  });

  stirBtn.addEventListener('click', () => {
    const dir = Math.random() < 0.5 ? 1 : -1;
    for (const body of letterBodies) {
      if (body.isStatic) continue;
      Matter.Sleeping.set(body, false);
      Matter.Body.setVelocity(body, {
        x: dir * (2 + Math.random() * 6) + (Math.random() - 0.5) * 4,
        y: -5 - Math.random() * 8,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);
    }
    spawnStarburst(sparkles, width * 0.5, height * 0.78, 10);
  });

  const HOLD_BEFORE_FALL_MS = 2000;
  const letterBodies: Matter.Body[] = [];
  const letterMeta = new Map<number, LetterMeta>();
  let revivedId: string | null = null;
  let pendingHoldId: string | null = null;
  let pendingHoldTimer: number | null = null;
  let pendingHoldDone: (() => void) | null = null;
  let heldCardBounds: { l: number; r: number; t: number; b: number } | null = null;
  let queuedInitialMsgs: JarMessage[] = [];
  let activeTweens: TweenEntry[] = [];
  let tweenStartedAt = 0;
  let tweenMode: 'revive' | 'return' | null = null;
  const savedPile = new Map<number, SavedPileState>();

  const updateCountAndHint = () => {
    countEl.textContent = String(letterBodies.length);
    if (pendingHoldId) {
      hintEl.textContent = isTouch
        ? 'holding 2s before falling…'
        : 'holding 2s before falling · ↵ to drop now';
    } else if (revivedId) {
      hintEl.textContent = isTouch
        ? 'Double-tap to break it apart.'
        : 'Enter to let it fall · Esc to put it back.';
    } else if (letterBodies.length > 0) {
      hintEl.textContent = isTouch
        ? 'Double-tap any letter to read.'
        : 'Double-click any letter to revive · Esc hides UI.';
    } else {
      hintEl.textContent = '';
    }
  };

  const releasePendingHold = () => {
    if (pendingHoldTimer !== null) {
      window.clearTimeout(pendingHoldTimer);
      pendingHoldTimer = null;
    }
    if (!pendingHoldId) return;
    const id = pendingHoldId;
    const onDone = pendingHoldDone;
    pendingHoldId = null;
    pendingHoldDone = null;
    heldCardBounds = null;
    if (!revivedId) {
      revivedDateEl.classList.add('hidden');
      typingBox.classList.remove('reviving');
      typingBox.style.minHeight = '';
      typingBox.contentEditable = 'true';
      typingBox.textContent = '';
    }

    for (const body of letterBodies) {
      const meta = letterMeta.get(body.id);
      if (meta?.stringId === id) {
        Matter.Body.setStatic(body, false);
        Matter.Sleeping.set(body, false);
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 1.4,
          y: -0.4 + Math.random() * 1.2,
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.05);
      }
    }
    updateCountAndHint();
    if (onDone && !destroyed) {
      onDone();
    } else if (!revivedId) {
      if (savedDraftPending && !typingBox.textContent) {
        typingBox.textContent = savedDraftPending;
        savedDraftPending = '';
      }
      typingBox.focus();
    }
  };

  const shatterMessage = (
    msg: JarMessage,
    textOverride?: string,
    mode: 'rain' | 'hold-typed' | 'hold-read' = 'hold-typed',
    onHoldDone?: () => void
  ) => {
    const bodyText = textOverride ?? msg.body;
    const wasReviving = typingBox.classList.contains('reviving');
    const isRain = mode === 'rain';

    if (isRain || mode === 'hold-read') {
      typingBox.classList.add('reviving');
      typingBox.contentEditable = 'false';
      typingBox.textContent = bodyText;
    }

    const chars = measureCharacters(typingBox);

    if (isRain) {
      typingBox.textContent = '';
      if (!wasReviving) {
        typingBox.classList.remove('reviving');
        typingBox.contentEditable = 'true';
      }
    }

    const holdStatic = !isRain;
    if (holdStatic && pendingHoldId) {
      releasePendingHold();
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const c of chars) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;

      const jitterY = isRain ? -Math.min(180, height * 0.25) - Math.random() * 60 : 0;
      const body = Matter.Bodies.circle(c.x, c.y + jitterY, c.radius, {
        restitution: 0.25,
        friction: 0.7,
        frictionStatic: 0.9,
        density: 0.002,
        slop: 0.02,
        angle: holdStatic ? 0 : (Math.random() - 0.5) * 0.25,
      });
      if (holdStatic) {
        Matter.Body.setStatic(body, true);
      } else {
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 1.4,
          y: 1.5 + Math.random() * 1.5,
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.05);
      }

      letterBodies.push(body);
      letterMeta.set(body.id, {
        char: c.char,
        stringId: msg.id,
        senderName: msg.senderName,
        createdAt: msg.createdAt,
        bodyText,
        radius: c.radius,
        lineRow: c.lineRow,
      });
      Matter.World.add(engine.world, body);
    }

    if (holdStatic && chars.length > 0) {
      pendingHoldId = msg.id;
      pendingHoldDone = onHoldDone ?? null;
      heldCardBounds = {
        l: minX - 32,
        r: maxX + 32,
        t: minY - 26,
        b: maxY + 38,
      };
      typingBox.classList.add('reviving');
      typingBox.style.minHeight = `${Math.max(48, Math.ceil(maxY - minY + 42))}px`;
      typingBox.contentEditable = 'false';
      typingBox.textContent = '';
      revivedDateEl.textContent = formatRevivedDate(msg.senderName, msg.createdAt);
      revivedDateEl.classList.remove('hidden');
      pendingHoldTimer = window.setTimeout(() => {
        if (!destroyed) releasePendingHold();
      }, HOLD_BEFORE_FALL_MS);
    }

    updateCountAndHint();
  };

  const releaseRevivedToFall = () => {
    if (!revivedId) return;
    const id = revivedId;
    revivedId = null;
    tweenMode = null;
    activeTweens = [];
    savedPile.clear();
    revivedDateEl.classList.add('hidden');
    typingBox.classList.remove('reviving');
    typingBox.contentEditable = 'true';
    typingBox.textContent = '';

    for (const body of letterBodies) {
      const meta = letterMeta.get(body.id);
      if (meta?.stringId === id) {
        Matter.Body.setStatic(body, false);
        Matter.Sleeping.set(body, false);
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 1.2,
          y: 0.4 + Math.random() * 1.0,
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.04);
      }
    }
    updateCountAndHint();
  };

  const returnRevivedToPile = () => {
    if (!revivedId) return;
    const group = letterBodies.filter((b) => letterMeta.get(b.id)?.stringId === revivedId);
    revivedDateEl.classList.add('hidden');
    activeTweens = group.map((body, idx) => {
      const pile = savedPile.get(body.id) ?? {
        x: body.position.x,
        y: height - 60,
        angle: 0,
      };
      return {
        body,
        startX: body.position.x,
        startY: body.position.y,
        startAngle: body.angle,
        targetX: pile.x,
        targetY: pile.y,
        targetAngle: pile.angle,
        delayMs: idx * 4,
      };
    });
    tweenStartedAt = performance.now();
    tweenMode = 'return';
  };

  const reviveByStringId = (stringId: string) => {
    if (pendingHoldId) {
      pendingHoldDone = null;
      releasePendingHold();
    }
    if (queuedInitialMsgs.length > 0) {
      for (const m of queuedInitialMsgs.splice(0)) {
        shatterMessage(m, undefined, 'rain');
      }
    }
    if (revivedId === stringId) {
      releaseRevivedToFall();
      return;
    }
    if (revivedId) releaseRevivedToFall();

    const group = letterBodies.filter((b) => letterMeta.get(b.id)?.stringId === stringId);
    if (group.length === 0) return;
    const sampleMeta = letterMeta.get(group[0].id)!;

    revivedId = stringId;
    savedPile.clear();
    for (const b of group) {
      savedPile.set(b.id, { x: b.position.x, y: b.position.y, angle: b.angle });
      Matter.Body.setStatic(b, true);
    }

    typingBox.classList.add('reviving');
    typingBox.contentEditable = 'false';
    typingBox.textContent = sampleMeta.bodyText;
    const targets = measureCharacters(typingBox);

    activeTweens = group.map((body, idx) => {
      const target = targets[idx] ?? {
        x: width / 2,
        y: height / 2,
        lineRow: 0,
      };
      return {
        body,
        startX: body.position.x,
        startY: body.position.y,
        startAngle: body.angle,
        targetX: target.x,
        targetY: target.y,
        targetAngle: 0,
        delayMs: target.lineRow * 60,
      };
    });

    tweenStartedAt = performance.now();
    tweenMode = 'revive';
    revivedDateEl.textContent = formatRevivedDate(sampleMeta.senderName, sampleMeta.createdAt);
    revivedDateEl.classList.remove('hidden');
    spawnStarburst(sparkles, width * 0.5, height * 0.48, 16);
    nauticalAudio.playLetterChime();
    updateCountAndHint();
  };

  // Attribution helper
  const loadSavedAttr = (): { name: string; anon: boolean } | null => {
    try {
      const raw = localStorage.getItem(attrKey);
      return raw ? (JSON.parse(raw) as { name: string; anon: boolean }) : null;
    } catch {
      return null;
    }
  };

  const sendTypedMessage = async (senderName: string) => {
    const bodyText = typingBox.innerText.trim();
    if (!bodyText) return;
    try {
      const { message } = await api.postMessage(jar.slug, bodyText, senderName);
      try {
        localStorage.removeItem(draftKey);
      } catch {
        // ignore storage remove error
      }
      attrWrap.classList.add('hidden');
      nauticalAudio.playLetterChime();
      shatterMessage(message, bodyText, 'hold-typed');
    } catch (err) {
      opts.onToast((err as Error).message, true);
    }
  };

  // Plain-text paste enforcement
  typingBox.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = e.clipboardData?.getData('text/plain') ?? '';
    document.execCommand('insertText', false, text);
  });

  typingBox.addEventListener('input', () => {
    if (!revivedId) revivedDateEl.classList.add('hidden');
    if (typingBox.innerText.length > 1500) {
      typingBox.innerText = typingBox.innerText.slice(0, 1500);
    }
    if (!revivedId) {
      try {
        const draft = typingBox.innerText;
        if (draft.trim()) localStorage.setItem(draftKey, draft);
        else localStorage.removeItem(draftKey);
      } catch {
        // ignore storage write error
      }
    }
  });

  typingBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      if (pendingHoldId) {
        releasePendingHold();
        return;
      }
      if (revivedId) {
        releaseRevivedToFall();
        return;
      }
      const text = typingBox.innerText.trim();
      if (!text) return;

      const saved = loadSavedAttr();
      if (saved) {
        void sendTypedMessage(saved.anon ? 'Anonymous' : saved.name);
      } else {
        attrWrap.classList.remove('hidden');
        attrNameInput.focus();
      }
    }
  });

  attrAnonToggle.addEventListener('change', () => {
    if (attrAnonToggle.checked) {
      attrNameInput.value = 'Anonymous';
      attrNameInput.disabled = true;
    } else {
      attrNameInput.value = '';
      attrNameInput.disabled = false;
      attrNameInput.focus();
    }
  });

  const submitWithAttr = () => {
    const anon = attrAnonToggle.checked || !attrNameInput.value.trim();
    const name = anon ? 'Anonymous' : attrNameInput.value.trim().slice(0, 50);
    localStorage.setItem(attrKey, JSON.stringify({ name, anon }));
    void sendTypedMessage(name);
  };

  attrSendBtn.addEventListener('click', submitWithAttr);

  attrNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      attrWrap.classList.add('hidden');
      typingBox.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      submitWithAttr();
    }
  });

  // Global key handler for revived state, anonymous Enter submit & UI hiding
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target === attrNameInput || e.target === typingBox) return;
    if (e.key === 'Enter' && !attrWrap.classList.contains('hidden')) {
      e.preventDefault();
      submitWithAttr();
      return;
    }
    if (e.key === 'Enter' && pendingHoldId) {
      e.preventDefault();
      // If user skips queued intro messages manually, rain remaining ones cleanly
      if (queuedInitialMsgs.length > 0 && pendingHoldDone) {
        const rest = queuedInitialMsgs.splice(0);
        pendingHoldDone = null;
        releasePendingHold();
        for (const m of rest) {
          shatterMessage(m, undefined, 'rain');
        }
        if (savedDraftPending && !typingBox.textContent) {
          typingBox.textContent = savedDraftPending;
          savedDraftPending = '';
        }
        typingBox.focus();
      } else {
        releasePendingHold();
      }
      return;
    }
    if (e.key === 'Enter' && revivedId && document.activeElement !== typingBox) {
      e.preventDefault();
      releaseRevivedToFall();
    } else if (e.key === 'Escape') {
      if (revivedId) {
        e.preventDefault();
        returnRevivedToPile();
      } else if (!attrWrap.classList.contains('hidden')) {
        attrWrap.classList.add('hidden');
        typingBox.focus();
      } else {
        stageEl.classList.toggle('ui-hidden');
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Double-click / double-tap detection on fallen letter bodies
  let lastTapTime = 0;
  let lastTapBodyId: number | null = null;

  canvas.addEventListener('dblclick', (e) => {
    const hits = Matter.Query.point(letterBodies, { x: e.clientX, y: e.clientY });
    if (hits.length > 0) {
      const meta = letterMeta.get(hits[0].id);
      if (meta) reviveByStringId(meta.stringId);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch') return;
    const hits = Matter.Query.point(letterBodies, { x: e.clientX, y: e.clientY });
    if (hits.length === 0) return;
    const now = performance.now();
    const hitId = hits[0].id;
    if (lastTapBodyId === hitId && now - lastTapTime <= 320) {
      const meta = letterMeta.get(hitId);
      if (meta) reviveByStringId(meta.stringId);
      lastTapBodyId = null;
    } else {
      lastTapBodyId = hitId;
      lastTapTime = now;
    }
  });

  // Hydrate initial messages: rain any older overflow into pile, then hold latest messages 2s each to read
  let destroyed = false;
  let hydrateTimer: number | null = null;
  if (initialMessages.length > 0) {
    const splitAt = Math.max(0, initialMessages.length - 4);
    const rainFirst = initialMessages.slice(0, splitAt);
    queuedInitialMsgs = initialMessages.slice(splitAt);

    for (const m of rainFirst) {
      shatterMessage(m, undefined, 'rain');
    }

    const showNextInitial = () => {
      if (destroyed || revivedId) return;
      const nextMsg = queuedInitialMsgs.shift();
      if (!nextMsg) {
        if (savedDraftPending && !typingBox.textContent) {
          typingBox.textContent = savedDraftPending;
          savedDraftPending = '';
        }
        typingBox.focus();
        updateCountAndHint();
        return;
      }
      shatterMessage(nextMsg, undefined, 'hold-read', showNextInitial);
    };

    // Wait briefly for Henny Penny font before measuring pre-existing letters
    const fontsReady = Promise.all([
      document.fonts?.load('32px "Henny Penny"').catch(() => {}),
      document.fonts?.ready ?? Promise.resolve(),
    ]);
    void Promise.race([fontsReady, new Promise((r) => window.setTimeout(r, 450))]).then(() => {
      if (!destroyed) showNextInitial();
    });
  } else {
    if (savedDraftPending) {
      typingBox.textContent = savedDraftPending;
      savedDraftPending = '';
    }
    updateCountAndHint();
    typingBox.focus();
  }

  let lastTs = performance.now();
  let rafId = 0;

  const render = (now: number) => {
    if (destroyed) return;
    const dt = Math.min(32, now - lastTs);
    const dtSec = dt / 1000;
    const tSec = now / 1000;
    lastTs = now;

    // Step active revive/return tweens
    if (tweenMode && activeTweens.length > 0) {
      let allDone = true;
      for (const tw of activeTweens) {
        const elapsed = now - tweenStartedAt - tw.delayMs;
        const rawT = Math.max(0, Math.min(1, elapsed / 420));
        if (rawT < 1) allDone = false;
        const ease = 1 - Math.pow(1 - rawT, 3);
        const nx = tw.startX + (tw.targetX - tw.startX) * ease;
        const ny = tw.startY + (tw.targetY - tw.startY) * ease;
        const na = tw.startAngle + (tw.targetAngle - tw.startAngle) * ease;
        Matter.Body.setPosition(tw.body, { x: nx, y: ny });
        Matter.Body.setAngle(tw.body, na);
      }
      if (allDone) {
        if (tweenMode === 'return') {
          for (const tw of activeTweens) {
            Matter.Body.setStatic(tw.body, false);
          }
          revivedId = null;
          typingBox.classList.remove('reviving');
          typingBox.contentEditable = 'true';
          typingBox.textContent = '';
          updateCountAndHint();
        }
        tweenMode = null;
        activeTweens = [];
      }
    }

    Matter.Engine.update(engine, dt);

    drawPaperBackground(ctx, width, height);
    drawAmbientMotes(ctx, motes, width, height, tSec, dtSec);
    drawKelpMeadow(ctx, width, height, tSec, true);
    drawOceanBubbles(ctx, oceanBubbles, width, height * 0.42, height - 12, tSec, dtSec);
    if (creatureImgs) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(creatureImgs.conch, width * 0.06, height - 52, 38, 34);
      ctx.drawImage(creatureImgs.sandDollar, width * 0.14, height - 42, 26, 26);
      ctx.drawImage(creatureImgs.starfish, width * 0.91 - 32, height - 50, 34, 34);
      ctx.drawImage(creatureImgs.coralStar, width * 0.85 - 24, height - 42, 24, 24);
      ctx.restore();
    }

    // Subtle storybook wax seal & inked note card around revived or 2s-held message
    if (revivedId || heldCardBounds) {
      let l = 0;
      let r = 0;
      let t = 0;
      let b = 0;
      if (heldCardBounds) {
        l = heldCardBounds.l;
        r = heldCardBounds.r;
        t = heldCardBounds.t;
        b = heldCardBounds.b;
      } else {
        const boxRect = typingBox.getBoundingClientRect();
        if (boxRect.width > 40) {
          l = boxRect.left - 24;
          r = boxRect.right + 24;
          t = boxRect.top - 18;
          b = boxRect.bottom + 18 + 26;
        }
      }
      if (r - l > 40) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 251, 242, 0.42)';
        ctx.strokeStyle = 'rgba(97, 82, 60, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(l, t, r - l, b - t, 10);
        ctx.fill();
        ctx.stroke();

        // Tiny Compass Rose Crimson wax seal dot at top-left corner of note
        ctx.fillStyle = 'rgba(163, 59, 32, 0.82)';
        ctx.beginPath();
        ctx.arc(l + 10, t + 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (const body of letterBodies) {
      const meta = letterMeta.get(body.id);
      if (!meta) continue;
      const glyph = getGlyphBitmap(meta.char);
      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      ctx.drawImage(glyph, -22, -22, 44, 44);
      ctx.restore();
    }

    stepAndDrawParticles(ctx, ripples, sparkles, dtSec);

    rafId = requestAnimationFrame(render);
  };
  rafId = requestAnimationFrame(render);

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    unsubJarAudio();
    if (hydrateTimer !== null) window.clearInterval(hydrateTimer);
    if (pendingHoldTimer !== null) window.clearTimeout(pendingHoldTimer);
    window.removeEventListener('resize', syncSize);
    window.removeEventListener('keydown', onKeyDown);
    window.visualViewport?.removeEventListener('resize', onViewportResize);
    Matter.World.clear(engine.world, false);
    Matter.Engine.clear(engine);
  };
}
