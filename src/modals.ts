import { api, type Jar, type User } from './api';
import { MINI_BOTTLE_DATA_URL } from './sprites';

function closeExistingModals(): void {
  document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());
}

function isOwnerMode(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('owner') === '1' || params.get('demo') === '1') {
      localStorage.setItem('lost_messages.owner_mode', '1');
      return true;
    }
    if (params.get('owner') === '0' || params.get('demo') === '0') {
      localStorage.removeItem('lost_messages.owner_mode');
      return false;
    }
    if (localStorage.getItem('lost_messages.owner_mode') === '1') {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export function openLoginModal(onAuthed: (user: User) => void): void {
  closeExistingModals();
  const showDemo = isOwnerMode();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <div class="modal-header">
        <h2 id="login-title">Log in</h2>
        <button type="button" class="modal-close" aria-label="Close">×</button>
      </div>
      <p class="modal-sub">Sign in to cast bottles and collect messages.</p>
      <p class="form-error hidden" id="auth-error"></p>
      <form id="auth-form">
        <div class="form-field">
          <label for="auth-email">Email</label>
          <input id="auth-email" type="email" required placeholder="you@example.com" />
        </div>
        <div class="form-field">
          <label for="auth-password">Password</label>
          <input id="auth-password" type="password" required minlength="8" placeholder="At least 8 characters" />
        </div>
        <div class="btn-row">
          ${showDemo ? '<button type="button" class="btn ghost-link" id="btn-demo-fill">Use Demo Account</button>' : ''}
          <button type="button" class="btn" id="btn-register">Register</button>
          <button type="submit" class="btn primary">Log in</button>
        </div>
      </form>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('.modal-close')!.addEventListener('click', close);

  const emailEl = backdrop.querySelector('#auth-email') as HTMLInputElement;
  const passEl = backdrop.querySelector('#auth-password') as HTMLInputElement;
  const errEl = backdrop.querySelector('#auth-error')!;
  const form = backdrop.querySelector('#auth-form') as HTMLFormElement;
  const regBtn = backdrop.querySelector('#btn-register') as HTMLButtonElement;
  const demoBtn = backdrop.querySelector('#btn-demo-fill') as HTMLButtonElement | null;

  const submitAuth = async (mode: 'login' | 'register') => {
    errEl.classList.add('hidden');
    try {
      const res =
        mode === 'login'
          ? await api.login(emailEl.value, passEl.value)
          : await api.register(emailEl.value, passEl.value);
      close();
      onAuthed(res.user);
    } catch (err) {
      errEl.textContent = (err as Error).message;
      errEl.classList.remove('hidden');
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void submitAuth('login');
  });
  regBtn.addEventListener('click', () => {
    void submitAuth('register');
  });
  demoBtn?.addEventListener('click', () => {
    emailEl.value = 'demo@textjar.local';
    passEl.value = 'textjar-demo-123';
  });

  document.body.appendChild(backdrop);
  emailEl.focus();
}

export function openCreateJarModal(onCreated: (jar: Jar) => void): void {
  closeExistingModals();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-title">
      <div class="modal-header">
        <h2 id="create-title">Create a Bottle</h2>
        <button type="button" class="modal-close" aria-label="Close">×</button>
      </div>
      <p class="modal-sub">Give your bottle a name, a link, and choose who can peek inside.</p>
      <p class="form-error hidden" id="create-error"></p>
      <form id="create-form">
        <div class="form-field">
          <label for="jar-name">Name</label>
          <input id="jar-name" type="text" required minlength="2" maxlength="80" placeholder="late night thoughts" />
        </div>
        <div class="form-field">
          <label for="jar-desc">Description (optional)</label>
          <input id="jar-desc" type="text" maxlength="200" placeholder="leave a note and double click any letter" />
        </div>
        <div class="form-field">
          <label for="jar-slug">URL slug</label>
          <input id="jar-slug" type="text" required minlength="3" maxlength="30" pattern="[a-z0-9][a-z0-9\\-]{1,28}[a-z0-9]" placeholder="late-night-thoughts" />
        </div>
        <label class="check-row">
          <input id="jar-public" type="checkbox" checked />
          <span>Public bottle (drifts on home shore &amp; open to friends)</span>
        </label>
        <div class="btn-row">
          <button type="button" class="btn" id="btn-create-back">Back</button>
          <button type="submit" class="btn primary">Create</button>
        </div>
      </form>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('.modal-close')!.addEventListener('click', close);
  backdrop.querySelector('#btn-create-back')!.addEventListener('click', close);

  const nameEl = backdrop.querySelector('#jar-name') as HTMLInputElement;
  const descEl = backdrop.querySelector('#jar-desc') as HTMLInputElement;
  const slugEl = backdrop.querySelector('#jar-slug') as HTMLInputElement;
  const pubEl = backdrop.querySelector('#jar-public') as HTMLInputElement;
  const errEl = backdrop.querySelector('#create-error')!;
  const form = backdrop.querySelector('#create-form') as HTMLFormElement;

  let slugTouched = false;
  slugEl.addEventListener('input', () => {
    slugTouched = true;
  });
  nameEl.addEventListener('input', () => {
    if (slugTouched) return;
    slugEl.value = nameEl.value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.classList.add('hidden');
    try {
      const { jar } = await api.createJar({
        title: nameEl.value.trim(),
        description: descEl.value.trim(),
        slug: slugEl.value.trim().toLowerCase(),
        isPublic: pubEl.checked,
      });
      close();
      onCreated(jar);
    } catch (err) {
      errEl.textContent = (err as Error).message;
      errEl.classList.remove('hidden');
    }
  });

  document.body.appendChild(backdrop);
  nameEl.focus();
}

export async function openMyJarsModal(opts: {
  onNavigate: (slug: string) => void;
  onCreateNew: () => void;
  onLogout: () => void;
}): Promise<void> {
  closeExistingModals();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-card wide" role="dialog" aria-modal="true" aria-labelledby="myjars-title">
      <div class="modal-header">
        <h2 id="myjars-title">My Bottles</h2>
        <button type="button" class="modal-close" aria-label="Close">×</button>
      </div>
      <p class="modal-sub">Click a bottle to open it, or share its link with friends.</p>
      <div id="myjars-grid" class="myjars-grid"></div>
      <div class="btn-row">
        <button type="button" class="btn ghost-link" id="btn-logout">Log out</button>
        <button type="button" class="btn primary" id="btn-myjars-create">Create a Bottle</button>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('.modal-close')!.addEventListener('click', close);
  backdrop.querySelector('#btn-myjars-create')!.addEventListener('click', () => {
    close();
    opts.onCreateNew();
  });
  backdrop.querySelector('#btn-logout')!.addEventListener('click', async () => {
    await api.logout();
    close();
    opts.onLogout();
  });

  document.body.appendChild(backdrop);

  const grid = backdrop.querySelector('#myjars-grid')!;
  const renderTiles = (jars: Jar[]) => {
    grid.innerHTML = '';
    if (jars.length === 0) {
      grid.innerHTML =
        '<p class="muted" style="grid-column: 1 / -1; text-align:center; padding: 24px 0;">You have not cast any bottles yet.</p>';
      return;
    }
    for (const jar of jars) {
      const tile = document.createElement('div');
      tile.className = 'myjar-tile';
      tile.innerHTML = `
        <button type="button" class="myjar-del-btn" title="Delete bottle">×</button>
        <img src="${MINI_BOTTLE_DATA_URL}" alt="" />
        <span class="myjar-tile-title"></span>
        <span class="myjar-tile-badge">${jar.isPublic ? 'public' : 'private'}</span>
      `;
      tile.querySelector('.myjar-tile-title')!.textContent = jar.title;

      const delBtn = tile.querySelector('.myjar-del-btn') as HTMLButtonElement;
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (tile.querySelector('.myjar-confirm')) return;
        const confirmRow = document.createElement('div');
        confirmRow.className = 'myjar-confirm';
        confirmRow.innerHTML = `
          <button type="button" class="cancel-del">Cancel</button>
          <button type="button" class="confirm-del">Delete</button>
        `;
        confirmRow.addEventListener('click', (ev) => ev.stopPropagation());
        confirmRow.querySelector('.cancel-del')!.addEventListener('click', () => {
          confirmRow.remove();
        });
        confirmRow.querySelector('.confirm-del')!.addEventListener('click', async () => {
          await api.deleteJar(jar.slug);
          tile.remove();
        });
        tile.appendChild(confirmRow);
      });

      tile.addEventListener('click', () => {
        close();
        opts.onNavigate(jar.slug);
      });

      grid.appendChild(tile);
    }
  };

  try {
    const { jars } = await api.listMyJars();
    renderTiles(jars);
  } catch {
    grid.innerHTML = '<p class="form-error">Could not load your bottles.</p>';
  }
}
