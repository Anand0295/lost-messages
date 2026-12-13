import type { Jar, JarMessage, User } from './api';
import { PHILOSOPHER_JARS } from './seedData';
import { TEXTJAR_SEED_JARS } from './textjarSeed';

interface LocalUser extends User {
  password: string;
}

interface LocalDb {
  currentUserId: string | null;
  users: LocalUser[];
  jars: Jar[];
  messages: JarMessage[];
}

const STORAGE_KEY = 'lost_messages.static_db.v1';

function buildSeededStore(): LocalDb {
  const seedOwnerId = 'seed-owner-1';
  const now = Date.now();
  const isoOffset = (minsAgo: number) => new Date(now - minsAgo * 60_000).toISOString();

  const jars: Jar[] = [];
  const messages: JarMessage[] = [];
  const seen = new Set<string>();

  PHILOSOPHER_JARS.forEach((entry, idx) => {
    const slug = entry.slug.toLowerCase();
    if (seen.has(slug)) return;
    seen.add(slug);
    const jarId = `jar-${slug}`;
    const minsAgo = (PHILOSOPHER_JARS.length - idx) * 180;
    jars.push({
      id: jarId,
      ownerId: seedOwnerId,
      slug,
      title: entry.title,
      description: entry.description,
      isPublic: true,
      createdAt: isoOffset(minsAgo),
    });
    messages.push({
      id: `msg-${slug}-1`,
      jarId,
      body: entry.quote,
      senderName: entry.sender,
      createdAt: isoOffset(Math.max(10, minsAgo - 45)),
    });
  });

  TEXTJAR_SEED_JARS.forEach((entry, idx) => {
    const slug = entry.slug.toLowerCase();
    if (seen.has(slug)) return;
    seen.add(slug);
    const jarId = `jar-tj-${slug}`;
    const minsAgo = 7000 + (TEXTJAR_SEED_JARS.length - idx) * 90;
    jars.push({
      id: jarId,
      ownerId: seedOwnerId,
      slug,
      title: entry.title,
      description: entry.description,
      isPublic: true,
      createdAt: isoOffset(minsAgo),
    });
    entry.messages.forEach((m, mIdx) => {
      messages.push({
        id: `msg-tj-${slug}-${mIdx + 1}`,
        jarId,
        body: m.body,
        senderName: m.sender,
        createdAt: isoOffset(Math.max(10, minsAgo - 20 - mIdx * 7)),
      });
    });
  });

  return {
    currentUserId: null,
    users: [
      {
        id: 'seed-owner-1',
        email: 'demo@textjar.local',
        password: 'textjar-demo-123',
      },
    ],
    jars,
    messages,
  };
}

function loadStore(): LocalDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDb;
      if (Array.isArray(parsed.jars) && parsed.jars.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage read errors and re-seed
  }
  const seeded = buildSeededStore();
  saveStore(seeded);
  return seeded;
}

function saveStore(db: LocalDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota issues
  }
}

export const localStore = {
  me(): { user: User | null } {
    const db = loadStore();
    const u = db.currentUserId ? db.users.find((x) => x.id === db.currentUserId) : null;
    return { user: u ? { id: u.id, email: u.email } : null };
  },

  login(email: string, password: string): { user: User } {
    const db = loadStore();
    const cleanEmail = email.trim().toLowerCase();
    const found = db.users.find((u) => u.email === cleanEmail && u.password === password);
    if (!found) {
      throw new Error('Invalid email or password.');
    }
    db.currentUserId = found.id;
    saveStore(db);
    return { user: { id: found.id, email: found.email } };
  },

  register(email: string, password: string): { user: User } {
    const db = loadStore();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email.');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }
    if (db.users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with that email already exists.');
    }
    const created: LocalUser = {
      id: `user-${Date.now()}`,
      email: cleanEmail,
      password,
    };
    db.users.push(created);
    db.currentUserId = created.id;
    saveStore(db);
    return { user: { id: created.id, email: created.email } };
  },

  logout(): { ok: boolean } {
    const db = loadStore();
    db.currentUserId = null;
    saveStore(db);
    return { ok: true };
  },

  listPublicJars(): { jars: Jar[] } {
    const db = loadStore();
    const jars = db.jars
      .filter((j) => j.isPublic)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { jars };
  },

  listMyJars(): { jars: Jar[] } {
    const db = loadStore();
    if (!db.currentUserId) {
      throw new Error('Sign in required.');
    }
    return {
      jars: db.jars
        .filter((j) => j.ownerId === db.currentUserId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  },

  createJar(input: {
    title: string;
    description: string;
    slug: string;
    isPublic: boolean;
  }): { jar: Jar } {
    const db = loadStore();
    if (!db.currentUserId) {
      throw new Error('Sign in to create a bottle.');
    }
    const cleanSlug = input.slug.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(cleanSlug)) {
      throw new Error('Slug must be 3-30 lowercase letters, numbers, or hyphens.');
    }
    if (db.jars.some((j) => j.slug.toLowerCase() === cleanSlug)) {
      throw new Error('That bottle slug is already taken.');
    }
    const jar: Jar = {
      id: `jar-${cleanSlug}-${Date.now()}`,
      ownerId: db.currentUserId,
      slug: cleanSlug,
      title: input.title.trim() || cleanSlug,
      description: input.description.trim().slice(0, 200),
      isPublic: Boolean(input.isPublic),
      createdAt: new Date().toISOString(),
    };
    db.jars.push(jar);
    saveStore(db);
    return { jar };
  },

  deleteJar(slug: string): { ok: boolean } {
    const db = loadStore();
    const cleanSlug = slug.trim().toLowerCase();
    const target = db.jars.find((j) => j.slug.toLowerCase() === cleanSlug);
    if (!target || target.ownerId !== db.currentUserId) {
      throw new Error('Bottle not found or access denied.');
    }
    db.jars = db.jars.filter((j) => j.id !== target.id);
    db.messages = db.messages.filter((m) => m.jarId !== target.id);
    saveStore(db);
    return { ok: true };
  },

  getJar(slug: string): { jar: Jar; messages: JarMessage[] } {
    const db = loadStore();
    const cleanSlug = slug.trim().toLowerCase();
    const jar = db.jars.find((j) => j.slug.toLowerCase() === cleanSlug);
    if (!jar) {
      throw new Error('Bottle not found.');
    }
    if (!jar.isPublic && jar.ownerId !== db.currentUserId) {
      throw new Error('This bottle is private.');
    }
    const messages = db.messages
      .filter((m) => m.jarId === jar.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return {
      jar: { ...jar, isOwner: jar.ownerId === db.currentUserId },
      messages,
    };
  },

  postMessage(slug: string, body: string, senderName: string): { message: JarMessage } {
    const db = loadStore();
    const cleanSlug = slug.trim().toLowerCase();
    const jar = db.jars.find((j) => j.slug.toLowerCase() === cleanSlug);
    if (!jar) {
      throw new Error('Bottle not found.');
    }
    const trimmed = body.trim();
    if (!trimmed) {
      throw new Error('Message cannot be empty.');
    }
    const message: JarMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      jarId: jar.id,
      body: trimmed,
      senderName: senderName.trim().slice(0, 50) || 'Anonymous',
      createdAt: new Date().toISOString(),
    };
    db.messages.push(message);
    saveStore(db);
    return { message };
  },
};
