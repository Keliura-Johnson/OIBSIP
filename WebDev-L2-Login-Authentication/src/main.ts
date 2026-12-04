import './styles.css';

const USERS_KEY = 'secure-simple.users.v1';
const SESSION_KEY = 'secure-simple.session.v1';
const authView = document.querySelector('#authView') as HTMLElement;
const dashboard = document.querySelector('#dashboard') as HTMLElement;
const form = document.querySelector('#authForm') as HTMLFormElement;
const emailInput = document.querySelector('#email') as HTMLInputElement;
const passwordInput = document.querySelector('#password') as HTMLInputElement;
const message = document.querySelector('#message') as HTMLElement;
const encoder = new TextEncoder();
let mode: 'login' | 'register' = 'login';
let currentPage = 'overview';

type UserRecord = { email: string; fullName: string; salt: string; hash: string; createdAt: string };
type UserStore = Record<string, UserRecord>;

function users(): UserStore {
  try {
    const value = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function saveUsers(value: UserStore) { localStorage.setItem(USERS_KEY, JSON.stringify(value)); }
function bytesToBase64(bytes: ArrayBuffer | Uint8Array) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes as ArrayBuffer)));
}
function base64ToBytes(value: string) { return Uint8Array.from(atob(value), c => c.charCodeAt(0)); }
function randomSalt() { const salt = new Uint8Array(16); crypto.getRandomValues(salt); return salt; }
async function hashPassword(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, key, 256);
  return bytesToBase64(bits);
}
function validPassword(value: string) { return value.length >= 8 && /[0-9]/.test(value); }
function activeUser(): UserRecord | null {
  const email = sessionStorage.getItem(SESSION_KEY);
  if (!email) return null;
  return users()[email] || null;
}
function displayName(user: UserRecord) { return user.fullName || user.email.split('@')[0].replace(/[._-]/g, ' '); }
function setMode(next: 'login' | 'register') {
  mode = next;
  message.textContent = '';
  document.querySelector('#loginTab')?.classList.toggle('active', mode === 'login');
  document.querySelector('#registerTab')?.classList.toggle('active', mode === 'register');
  (document.querySelector('#formTitle') as HTMLElement).textContent = mode === 'login' ? 'Welcome back.' : 'Create your account.';
  (document.querySelector('#formSub') as HTMLElement).textContent = mode === 'login' ? 'Sign in to continue to your workspace.' : 'Set up your personal workspace in a moment.';
  (document.querySelector('#submitButton') as HTMLElement).innerHTML = mode === 'login' ? 'Sign in <span>↗</span>' : 'Create account <span>↗</span>';
  (document.querySelector('#nameField') as HTMLElement).hidden = mode !== 'register';
  (document.querySelector('#meterWrap') as HTMLElement).hidden = mode !== 'register';
  (document.querySelector('#passwordHint') as HTMLElement).hidden = mode !== 'register';
  (document.querySelector('#fullName') as HTMLInputElement).required = mode === 'register';
  passwordInput.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
}
function showAuth(next: 'login' | 'register' = 'login') {
  authView.classList.remove('hidden');
  dashboard.classList.remove('visible');
  setMode(next);
}
function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'U'; }
function setText(id: string, value: string) { const el = document.querySelector('#' + id); if (el) el.textContent = value; }
function showDashboard(user: UserRecord) {
  authView.classList.add('hidden');
  dashboard.classList.add('visible');
  const name = displayName(user);
  const first = name.split(/\s+/)[0];
  const initial = initials(name);
  setText('welcomeTitle', 'Welcome, ' + first + '.');
  setText('welcomeAvatar', initial); setText('profileAvatar', initial); setText('sideAvatar', initial);
  setText('sideName', name); setText('sideEmail', user.email);
  setText('overviewName', name); setText('overviewEmail', user.email);
  setText('profileDisplayName', name); setText('profileDisplayEmail', user.email);
  setText('memberSince', new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }));
  setText('createdTime', 'Registered ' + new Date(user.createdAt).toLocaleDateString());
  setText('loginTime', new Date().toLocaleString() + ' · This browser');
  (document.querySelector('#profileName') as HTMLInputElement).value = name;
  (document.querySelector('#profileEmail') as HTMLInputElement).value = user.email;
  setText('todayDate', new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
  location.hash = 'dashboard';
  showPage(currentPage);
}
function showPage(page: string) {
  currentPage = page;
  document.querySelectorAll('.page').forEach(el => el.classList.toggle('active', el.id === 'page-' + page));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', (el as HTMLElement).dataset.page === page));
}
function route() {
  const wanted = location.hash.replace('#', '');
  if (wanted === 'dashboard' || wanted.startsWith('dashboard/')) {
    const user = activeUser();
    if (user) { currentPage = wanted.split('/')[1] || currentPage; showDashboard(user); return; }
    showAuth('login'); location.hash = 'login'; return;
  }
  if (wanted === 'register') showAuth('register');
  else showAuth('login');
}
document.querySelector('#loginTab')?.addEventListener('click', () => { location.hash = 'login'; setMode('login'); });
document.querySelector('#registerTab')?.addEventListener('click', () => { location.hash = 'register'; setMode('register'); });
document.querySelector('#showPassword')?.addEventListener('click', () => {
  const reveal = passwordInput.type === 'password'; passwordInput.type = reveal ? 'text' : 'password';
  setText('showPassword', reveal ? 'HIDE' : 'SHOW');
});
passwordInput.addEventListener('input', () => {
  const value = passwordInput.value;
  const strength = Math.min(100, (value.length >= 8 ? 45 : Math.min(35, value.length * 4)) + (/[0-9]/.test(value) ? 20 : 0) + (/[A-Z]/.test(value) ? 15 : 0) + (/[^A-Za-z0-9]/.test(value) ? 20 : 0));
  (document.querySelector('#meter') as HTMLElement).style.width = strength + '%';
});
form.addEventListener('submit', async event => {
  event.preventDefault(); message.textContent = '';
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const fullName = (document.querySelector('#fullName') as HTMLInputElement).value.trim();
  if (!email || !password || (mode === 'register' && !fullName)) { message.textContent = 'Please complete all required fields.'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { message.textContent = 'Enter a valid email address.'; return; }
  const store = users();
  if (mode === 'register') {
    if (fullName.length < 2) { message.textContent = 'Enter your full name.'; return; }
    if (!validPassword(password)) { message.textContent = 'Use at least 8 characters and include at least one number.'; return; }
    if (store[email]) { message.textContent = 'An account with this email already exists. Sign in instead.'; return; }
    try {
      const salt = randomSalt(); const hash = await hashPassword(password, salt);
      store[email] = { email, fullName, salt: bytesToBase64(salt), hash, createdAt: new Date().toISOString() };
      saveUsers(store); sessionStorage.setItem(SESSION_KEY, email); passwordInput.value = ''; currentPage = 'overview'; showDashboard(store[email]);
    } catch { message.textContent = 'Account could not be created in this browser. Please try again.'; }
  } else {
    const user = store[email];
    if (!user) { message.textContent = 'Email or password is incorrect.'; return; }
    try {
      const hash = await hashPassword(password, base64ToBytes(user.salt));
      if (hash !== user.hash) { message.textContent = 'Email or password is incorrect.'; return; }
      sessionStorage.setItem(SESSION_KEY, email); passwordInput.value = ''; currentPage = 'overview'; showDashboard(user);
    } catch { message.textContent = 'Sign-in could not be completed. Please try again.'; }
  }
});
document.querySelectorAll<HTMLElement>('[data-page]').forEach(el => el.addEventListener('click', () => {
  showPage(el.dataset.page || 'overview'); location.hash = 'dashboard/' + currentPage;
}));
document.querySelectorAll<HTMLElement>('[data-goto]').forEach(el => el.addEventListener('click', () => {
  showPage(el.dataset.goto || 'overview'); location.hash = 'dashboard/' + currentPage;
}));
document.querySelector('#profileForm')?.addEventListener('submit', event => {
  event.preventDefault(); const user = activeUser(); if (!user) { route(); return; }
  const name = (document.querySelector('#profileName') as HTMLInputElement).value.trim();
  const notice = document.querySelector('#profileMessage') as HTMLElement;
  if (name.length < 2) { notice.textContent = 'Please enter a valid name.'; return; }
  const store = users(); store[user.email].fullName = name; saveUsers(store);
  notice.textContent = 'Your profile has been updated.'; showDashboard(store[user.email]); showPage('profile');
});
document.querySelector('#passwordForm')?.addEventListener('submit', async event => {
  event.preventDefault(); const user = activeUser(); if (!user) { route(); return; }
  const notice = document.querySelector('#securityMessage') as HTMLElement;
  const current = (document.querySelector('#currentPassword') as HTMLInputElement).value;
  const next = (document.querySelector('#newPassword') as HTMLInputElement).value;
  if (!validPassword(next)) { notice.textContent = 'New password must be at least 8 characters and include a number.'; return; }
  const store = users();
  const oldHash = await hashPassword(current, base64ToBytes(store[user.email].salt));
  if (oldHash !== store[user.email].hash) { notice.textContent = 'Current password is incorrect.'; return; }
  const salt = randomSalt(); store[user.email].salt = bytesToBase64(salt); store[user.email].hash = await hashPassword(next, salt); saveUsers(store);
  (document.querySelector('#passwordForm') as HTMLFormElement).reset(); notice.textContent = 'Password updated successfully.';
});
document.querySelector('#logout')?.addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_KEY); currentPage = 'overview'; location.hash = 'login'; showAuth('login'); form.reset(); message.textContent = 'You have been signed out.';
});
window.addEventListener('hashchange', route);
route();
