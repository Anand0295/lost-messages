import { localStore } from './localStore';

export interface User {
  id: string;
  email: string;
}

export interface Jar {
  id: string;
  ownerId: string;
  slug: string;
  title: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
  isOwner?: boolean;
}

export interface JarMessage {
  id: string;
  jarId: string;
  body: string;
  senderName: string;
  createdAt: string;
}

let forceStaticFallback =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io');

async function request<T>(url: string, fallback: () => T, init?: RequestInit): Promise<T> {
  if (forceStaticFallback) {
    return fallback();
  }
  try {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      forceStaticFallback = true;
      return fallback();
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err) {
    // Only fall back on transport failures or static hosting, not explicit JSON API errors
    if (err instanceof TypeError) {
      forceStaticFallback = true;
      return fallback();
    }
    throw err;
  }
}

export const api = {
  me(): Promise<{ user: User | null }> {
    return request('/api/auth/me', () => localStore.me());
  },
  login(email: string, password: string): Promise<{ user: User }> {
    return request(
      '/api/auth/login',
      () => localStore.login(email, password),
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  },
  register(email: string, password: string): Promise<{ user: User }> {
    return request(
      '/api/auth/register',
      () => localStore.register(email, password),
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  },
  logout(): Promise<{ ok: boolean }> {
    return request('/api/auth/logout', () => localStore.logout(), { method: 'POST' });
  },
  listPublicJars(): Promise<{ jars: Jar[] }> {
    return request('/api/jars/public', () => localStore.listPublicJars());
  },
  listMyJars(): Promise<{ jars: Jar[] }> {
    return request('/api/jars/mine', () => localStore.listMyJars());
  },
  createJar(input: {
    title: string;
    description: string;
    slug: string;
    isPublic: boolean;
  }): Promise<{ jar: Jar }> {
    return request('/api/jars', () => localStore.createJar(input), {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  deleteJar(slug: string): Promise<{ ok: boolean }> {
    return request(
      `/api/jars/${encodeURIComponent(slug)}`,
      () => localStore.deleteJar(slug),
      { method: 'DELETE' }
    );
  },
  getJar(slug: string): Promise<{ jar: Jar; messages: JarMessage[] }> {
    return request(`/api/jars/${encodeURIComponent(slug)}`, () => localStore.getJar(slug));
  },
  postMessage(
    slug: string,
    body: string,
    senderName: string
  ): Promise<{ message: JarMessage }> {
    return request(
      `/api/jars/${encodeURIComponent(slug)}/messages`,
      () => localStore.postMessage(slug, body, senderName),
      {
        method: 'POST',
        body: JSON.stringify({ body, senderName }),
      }
    );
  },
};
