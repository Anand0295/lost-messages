import './style.css';
import { api, type User } from './api';
import { mountHomeStage } from './homeStage';
import { mountJarStage } from './jarStage';
import { openCreateJarModal, openLoginModal, openMyJarsModal } from './modals';
import { nauticalAudio } from './nauticalAudio';

const appEl = document.getElementById('app')!;
let currentUser: User | null = null;
let unmountView: (() => void) | null = null;

function showToast(msg: string, isError = false): void {
  document.querySelectorAll('.toast').forEach((el) => el.remove());
  const toast = document.createElement('div');
  toast.className = 'toast' + (isError ? ' error' : '');
  toast.textContent = msg;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2200);
}

const BASE_URL = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function toAppSlug(pathname: string): string {
  const withoutBase =
    BASE_URL && pathname.startsWith(BASE_URL) ? pathname.slice(BASE_URL.length) : pathname;
  return withoutBase.replace(/^\/+|\/+$/g, '');
}

function toFullPath(appPath: string): string {
  const clean = appPath.startsWith('/') ? appPath : `/${appPath}`;
  return `${BASE_URL}${clean === '/' ? '/' : clean}`;
}

function navigate(appPath: string): void {
  const target = toFullPath(appPath);
  if (window.location.pathname !== target) {
    window.history.pushState(null, '', target);
  }
  void renderRoute();
}

function renderNotFound(): void {
  appEl.innerHTML = `
    <div class="not-found-wrap">
      <div class="card">
        <h1>Bottle not found</h1>
        <p>This message might be lost at sea or set to private.</p>
        <a href="${toFullPath('/')}" id="not-found-home">Back to the shore</a>
      </div>
    </div>
  `;
  appEl.querySelector('#not-found-home')!.addEventListener('click', (e) => {
    e.preventDefault();
    navigate('/');
  });
}

async function renderRoute(): Promise<void> {
  if (unmountView) {
    unmountView();
    unmountView = null;
  }

  const slug = toAppSlug(window.location.pathname);
  if (!slug) {
    unmountView = mountHomeStage(appEl, {
      getUser: () => currentUser,
      onOpenLogin: () =>
        openLoginModal((user) => {
          currentUser = user;
          const btn = document.getElementById('myjar-button');
          if (btn) btn.textContent = 'My Bottles';
          showToast(`Signed in as ${user.email}`);
        }),
      onOpenMyJars: () =>
        void openMyJarsModal({
          onNavigate: (s) => navigate(`/${s}`),
          onCreateNew: () =>
            openCreateJarModal((jar) => navigate(`/${jar.slug}`)),
          onLogout: () => {
            currentUser = null;
            const btn = document.getElementById('myjar-button');
            if (btn) btn.textContent = 'Login';
            showToast('Logged out');
          },
        }),
      onCreateJar: () =>
        openCreateJarModal((jar) => navigate(`/${jar.slug}`)),
      onNavigateJar: (s) => navigate(`/${s}`),
    });
    return;
  }

  try {
    const { jar, messages } = await api.getJar(slug);
    unmountView = mountJarStage(appEl, jar, messages, {
      onBackHome: () => navigate('/'),
      onToast: showToast,
    });
  } catch {
    renderNotFound();
  }
}

window.addEventListener('popstate', () => {
  void renderRoute();
});

async function boot(): Promise<void> {
  nauticalAudio.wireAutoStartOnFirstGesture();
  try {
    const { user } = await api.me();
    currentUser = user;
  } catch {
    currentUser = null;
  }
  await renderRoute();
}

void boot();
