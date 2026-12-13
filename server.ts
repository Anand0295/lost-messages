import cookieParser from 'cookie-parser';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { PHILOSOPHER_JARS } from './src/seedData';
import { TEXTJAR_SEED_JARS } from './src/textjarSeed';

interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
}

interface JarRecord {
  id: string;
  ownerId: string;
  slug: string;
  title: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
}

interface MessageRecord {
  id: string;
  jarId: string;
  body: string;
  senderName: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: UserRecord[];
  sessions: SessionRecord[];
  jars: JarRecord[];
  messages: MessageRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const SESSION_COOKIE = 'textjar_session';
const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function ensureSeedJars(db: DatabaseSchema): boolean {
  let changed = false;
  const seedUserId = db.users[0]?.id ?? 'seed-owner-1';
  const existingSlugs = new Set(db.jars.map((j) => j.slug.toLowerCase()));
  const baseNow = Date.now();
  const isoOffset = (minsAgo: number) => new Date(baseNow - minsAgo * 60_000).toISOString();

  PHILOSOPHER_JARS.forEach((entry, idx) => {
    if (existingSlugs.has(entry.slug.toLowerCase())) return;
    changed = true;
    existingSlugs.add(entry.slug.toLowerCase());
    const jarId = `jar-${entry.slug}`;
    const minsAgo = (PHILOSOPHER_JARS.length - idx) * 180;
    db.jars.push({
      id: jarId,
      ownerId: seedUserId,
      slug: entry.slug,
      title: entry.title,
      description: entry.description,
      isPublic: true,
      createdAt: isoOffset(minsAgo),
    });
    db.messages.push({
      id: `msg-${entry.slug}-1`,
      jarId,
      body: entry.quote,
      senderName: entry.sender,
      createdAt: isoOffset(Math.max(10, minsAgo - 45)),
    });
  });

  TEXTJAR_SEED_JARS.forEach((entry, idx) => {
    if (existingSlugs.has(entry.slug.toLowerCase())) return;
    changed = true;
    existingSlugs.add(entry.slug.toLowerCase());
    const jarId = `jar-tj-${entry.slug}`;
    const minsAgo = 7000 + (TEXTJAR_SEED_JARS.length - idx) * 90;
    db.jars.push({
      id: jarId,
      ownerId: seedUserId,
      slug: entry.slug,
      title: entry.title,
      description: entry.description,
      isPublic: true,
      createdAt: isoOffset(minsAgo),
    });
    entry.messages.forEach((m, mIdx) => {
      db.messages.push({
        id: `msg-tj-${entry.slug}-${mIdx + 1}`,
        jarId,
        body: m.body,
        senderName: m.sender,
        createdAt: isoOffset(Math.max(10, minsAgo - 20 - mIdx * 7)),
      });
    });
  });

  return changed;
}

function createInitialDb(): DatabaseSchema {
  const seedUserId = 'seed-owner-1';
  const db: DatabaseSchema = {
    users: [
      {
        id: seedUserId,
        email: 'demo@textjar.local',
        passwordHash: hashPassword('textjar-demo-123'),
        createdAt: new Date(Date.now() - 10000 * 60_000).toISOString(),
      },
    ],
    sessions: [],
    jars: [],
    messages: [],
  };
  ensureSeedJars(db);
  return db;
}

function loadDb(): DatabaseSchema {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const existing = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')) as DatabaseSchema;
  if (ensureSeedJars(existing)) {
    saveDb(existing);
  }
  return existing;
}

function saveDb(db: DatabaseSchema): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

const db = loadDb();
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

interface AuthedRequest extends Request {
  user?: UserRecord;
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === 'string') {
    const session = db.sessions.find((s) => s.token === token);
    if (session) {
      req.user = db.users.find((u) => u.id === session.userId);
    }
  }
  next();
}

app.use(attachUser);

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

// Auth routes
app.get('/api/auth/me', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.json({ user: null });
    return;
  }
  res.json({ user: { id: req.user.id, email: req.user.email } });
});

app.post('/api/auth/register', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Please enter a valid email.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }
  if (db.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with that email already exists.' });
    return;
  }

  const user: UserRecord = {
    id: crypto.randomUUID(),
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  const token = crypto.randomBytes(32).toString('hex');
  db.users.push(user);
  db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  saveDb(db);

  setSessionCookie(res, token);
  res.status(201).json({ user: { id: user.id, email: user.email } });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  saveDb(db);

  setSessionCookie(res, token);
  res.json({ user: { id: user.id, email: user.email } });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === 'string') {
    db.sessions = db.sessions.filter((s) => s.token !== token);
    saveDb(db);
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.json({ ok: true });
});

// Jar routes
app.get('/api/jars/public', (_req, res) => {
  const publicJars = db.jars
    .filter((j) => j.isPublic)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ jars: publicJars });
});

app.get('/api/jars/mine', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const mine = db.jars
    .filter((j) => j.ownerId === req.user!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ jars: mine });
});

app.post('/api/jars', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Sign in to create a jar.' });
    return;
  }
  const title = String(req.body?.title ?? '').trim();
  const description = String(req.body?.description ?? '').trim().slice(0, 200);
  const slug = String(req.body?.slug ?? '').trim().toLowerCase();
  const isPublic = req.body?.isPublic !== false;

  if (title.length < 2 || title.length > 80) {
    res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    return;
  }
  if (!SLUG_REGEX.test(slug)) {
    res.status(400).json({
      error: 'URL slug must be 3–30 lowercase letters, numbers, or hyphens.',
    });
    return;
  }
  if (db.jars.some((j) => j.slug === slug)) {
    res.status(409).json({ error: 'That URL slug is already taken.' });
    return;
  }

  const jar: JarRecord = {
    id: crypto.randomUUID(),
    ownerId: req.user.id,
    slug,
    title,
    description,
    isPublic,
    createdAt: new Date().toISOString(),
  };
  db.jars.push(jar);
  saveDb(db);
  res.status(201).json({ jar });
});

app.delete('/api/jars/:slug', (req: AuthedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const slug = String(req.params.slug ?? '').toLowerCase();
  const jar = db.jars.find((j) => j.slug === slug);
  if (!jar) {
    res.status(404).json({ error: 'Jar not found.' });
    return;
  }
  if (jar.ownerId !== req.user.id) {
    res.status(403).json({ error: 'You do not own this jar.' });
    return;
  }

  db.jars = db.jars.filter((j) => j.id !== jar.id);
  db.messages = db.messages.filter((m) => m.jarId !== jar.id);
  saveDb(db);
  res.json({ ok: true });
});

app.get('/api/jars/:slug', (req: AuthedRequest, res) => {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const jar = db.jars.find((j) => j.slug === slug);
  if (!jar) {
    res.status(404).json({ error: 'Jar not found.' });
    return;
  }
  if (!jar.isPublic && jar.ownerId !== req.user?.id) {
    res.status(404).json({ error: 'Jar not found.' });
    return;
  }

  const messages = db.messages
    .filter((m) => m.jarId === jar.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-500);

  res.json({
    jar: {
      ...jar,
      isOwner: jar.ownerId === req.user?.id,
    },
    messages,
  });
});

app.post('/api/jars/:slug/messages', (req: AuthedRequest, res) => {
  const slug = String(req.params.slug ?? '').toLowerCase();
  const jar = db.jars.find((j) => j.slug === slug);
  if (!jar) {
    res.status(404).json({ error: 'Jar not found.' });
    return;
  }
  if (!jar.isPublic && jar.ownerId !== req.user?.id) {
    res.status(403).json({ error: 'This jar is private.' });
    return;
  }

  const body = String(req.body?.body ?? '').trim();
  const rawSender = String(req.body?.senderName ?? '').trim().slice(0, 50);
  const senderName = rawSender || 'Anonymous';

  if (body.length < 1 || body.length > 1500) {
    res.status(400).json({ error: 'Message must be 1 to 1,500 characters.' });
    return;
  }

  const msg: MessageRecord = {
    id: crypto.randomUUID(),
    jarId: jar.id,
    body,
    senderName,
    createdAt: new Date().toISOString(),
  };
  db.messages.push(msg);
  saveDb(db);
  res.status(201).json({ message: msg });
});

if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(process.cwd(), 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Text Jar API listening on http://localhost:${port}`);
});
