// ---------- Screens ----------
// Only one "view" is visible at a time.
const VIEWS = ['login', 'register', 'forgot', 'sent', 'reset', 'profile', 'dashboard', 'settings', 'app'];
let activeView = null;       // the screen being shown (the sync poll uses it)
let currentUser = null;      // { id, email, displayName } when logged in
let resetToken = '';         // secret from a reset link

function showView(name) {
  activeView = name;
  for (const v of VIEWS) byId('view-' + v).hidden = v !== name;
  byId('bar').hidden = !currentUser;
  document.querySelectorAll('.error').forEach(e => { e.hidden = true; });
  const first = document.querySelector('#view-' + name + ' input:not([disabled])');
  if (first) first.focus();
}

function setError(id, message) {
  const el = byId(id);
  el.textContent = message || '';
  el.hidden = !message;
}

// Run a form handler, show any error under the form, and stop the button being double-clicked.
function onSubmit(formId, errorId, handler) {
  byId(formId).addEventListener('submit', async e => {
    e.preventDefault();
    setError(errorId, '');
    const button = e.target.querySelector('button[type=submit]');
    button.disabled = true;
    try { await handler(); } catch (err) { setError(errorId, err.message); }
    finally { button.disabled = false; }
  });
}

function enterApp(user) {
  currentUser = user;
  byId('who').textContent = user.displayName || user.email;
  showView('app');
  Promise.all([loadSettings(), loadTasks()]).then(checkReminders);   // reminders need both the settings and the tasks
  flushSessions();           // send any sessions that could not be saved earlier
}

// Called by api() in tasks.js when the server says the session has ended.
function onSignedOut() {
  if (!currentUser) return;
  currentUser = null;
  showView('login');
  const note = byId('loginNote');
  note.textContent = 'Your session ended. Log in again.';
  note.hidden = false;
}

// ---------- Forms ----------
onSubmit('loginForm', 'loginError', async () => {
  const email = byId('loginEmail').value.trim(), password = byId('loginPassword').value;
  if (!email || !password) throw new Error('Enter your email and password.');
  const user = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  byId('loginForm').reset();
  byId('loginNote').hidden = true;
  enterApp(user);
});

onSubmit('registerForm', 'registerError', async () => {
  const displayName = byId('regName').value.trim(), email = byId('regEmail').value.trim(), password = byId('regPassword').value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (password.length < 8) throw new Error('Use at least 8 characters for your password.');
  const user = await api('/auth/register', { method: 'POST', body: JSON.stringify({ displayName, email, password }) });
  byId('registerForm').reset();
  enterApp(user);
});

onSubmit('forgotForm', 'forgotError', async () => {
  const email = byId('forgotEmail').value.trim();
  const out = await api('/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) });
  byId('sentMessage').textContent = out.message;
  byId('sentLinkWrap').hidden = !out.resetPath;
  if (out.resetPath) byId('sentLink').href = out.resetPath;
  byId('forgotForm').reset();
  showView('sent');
});

onSubmit('resetForm', 'resetError', async () => {
  const password = byId('newPassword').value, confirm = byId('confirmPassword').value;
  if (password.length < 8) throw new Error('Use at least 8 characters for your password.');
  if (password !== confirm) throw new Error('The two passwords do not match.');
  await api('/auth/reset', { method: 'POST', body: JSON.stringify({ token: resetToken, password }) });
  resetToken = '';
  history.replaceState(null, '', '/');
  byId('resetForm').reset();
  currentUser = null;
  showView('login');
  const note = byId('loginNote');
  note.textContent = 'Password updated. Log in with your new password.';
  note.hidden = false;
});

onSubmit('profileForm', 'profileError', async () => {
  const displayName = byId('profName').value.trim();
  if (!displayName) throw new Error('Enter a display name.');
  currentUser = await api('/auth/me', { method: 'PUT', body: JSON.stringify({ displayName }) });
  byId('who').textContent = currentUser.displayName || currentUser.email;
  const msg = byId('profileMsg');
  msg.textContent = 'Name saved.';
  msg.hidden = false;
});

// ---------- Navigation ----------
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
  byId('loginNote').hidden = true;
  showView(b.dataset.go);
}));
byId('navApp').onclick = () => showView('app');
byId('navDashboard').onclick = () => { showView('dashboard'); loadStats(); };
byId('navSettings').onclick = () => { fillSettingsForm(); showView('settings'); };
byId('navProfile').onclick = () => {
  byId('profName').value = currentUser.displayName || '';
  byId('profEmail').value = currentUser.email;
  byId('profileMsg').hidden = true;
  showView('profile');
};
byId('navLogout').onclick = async () => {
  if (!confirm('Log out of FocusFlow?')) return;
  try { await api('/auth/logout', { method: 'POST' }); } catch (e) { /* log out on screen anyway */ }
  location.href = '/';       // reloading also resets the timer
};

// ---------- Start ----------
(async function start() {
  const link = location.hash.match(/^#reset=([a-f0-9]+)$/);
  if (link) { resetToken = link[1]; showView('reset'); return; }
  try {
    enterApp(await api('/auth/me'));
  } catch (e) {
    showView('login');
    if (/reach/.test(e.message)) setError('loginError', e.message);
  }
})();