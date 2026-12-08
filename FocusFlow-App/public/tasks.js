// ---------- Talking to the server ----------
// A task from the database looks like:
// { _id, title, description, priority, due: "2026-12-10" or "", completedAt: date or null, createdAt }
let tasks = [];
let view = 'open';            // 'open' | 'done'
let sortBy = 'due';           // 'due' | 'priority'
let editingId = null;         // _id of the task being edited, or null when creating
let selectedTaskId = null;    // task chosen for the timer

const rank = { High: 0, Medium: 1, Low: 2 };
const byId = id => document.getElementById(id);
// Today's date on the person's own clock as "2026-12-08" (not UTC, which is already tomorrow in the evening).
const localDate = (daysFromToday = 0) => {
  const d = new Date(); d.setDate(d.getDate() + daysFromToday);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const today = () => localDate(0);
const isDone = t => !!t.completedAt;

// One helper for every request. Throws an Error with a readable message when something fails.
// Requests for data (not login) also tell the sync chip in sync.js whether the server could be reached.
async function api(url, options = {}) {
  const tracked = !url.startsWith('/auth/');
  if (tracked && typeof syncStart === 'function') syncStart();
  let res;
  try {
    res = await fetch('/api' + url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    if (tracked && typeof syncEnd === 'function') syncEnd(false);
    throw new Error('Could not reach the server. Check that it is running and try again.');
  }
  if (tracked && typeof syncEnd === 'function') syncEnd(res.status < 500);   // a 400 still means the server answered
  if (res.status === 401 && tracked && typeof onSignedOut === 'function') onSignedOut();   // session ended
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.error || 'Request failed.'); err.status = res.status; throw err; }
  return data;
}

// The red banner above the task list.
//  kind 'load'   = the list could not be loaded (a later successful load clears it)
//  kind 'action' = a save, complete or delete failed (only a successful retry or a new action clears it,
//                  so a background refresh can never make a failed save look like it worked)
let statusKind = null;
let statusRetry = null;

function showStatus(message, retry, kind) {
  statusKind = message ? (kind || 'action') : null;
  statusRetry = retry || null;
  byId('status').hidden = !message;
  byId('statusText').textContent = message || '';
  byId('statusRetry').hidden = !retry;
}
byId('statusRetry').onclick = () => { if (statusRetry) statusRetry(); };

const canRetry = e => !e.status || e.status >= 500;          // trying again can only help for network and server problems

// Show a failed action. A rule error (like "Enter a title") shows the server's message and no Retry button.
function problem(e, networkMessage, retry) {
  showStatus(e.status ? e.message : networkMessage, canRetry(e) ? retry : null, 'action');
}

let loadSeq = 0;
async function loadTasks() {
  const seq = ++loadSeq;
  try {
    const data = await api('/tasks');
    if (seq !== loadSeq) return;                              // a newer load already started, so this answer is out of date
    tasks = data;
    if (statusKind === 'load') showStatus('');
    if (selectedTaskId && !tasks.some(t => t._id === selectedTaskId && !isDone(t))) {   // the chosen task was finished or deleted elsewhere
      selectedTaskId = null;
      byId('working').textContent = 'No task selected';
    }
  } catch (e) {
    if (seq !== loadSeq) return;
    if (statusKind !== 'action')                              // keep a failed save's banner visible
      showStatus(e.status ? e.message : 'Could not load your tasks. Check your connection.', canRetry(e) ? loadTasks : null, 'load');
  }
  render();
}

// ---------- Create, edit, delete, complete ----------
function validate(t) {
  if (!t.title.trim()) return 'Enter a title for this task.';
  if (t.title.length > 100) return 'Keep the title to 100 characters or fewer.';
  return '';
}

async function submitForm(e) {
  e.preventDefault();
  const t = {
    title: byId('title').value.trim(),
    description: byId('description').value.trim(),
    priority: byId('priority').value,
    due: byId('due').value,
  };
  const err = validate(t);
  byId('formError').hidden = !err;
  byId('formError').textContent = err;
  byId('title').classList.toggle('invalid', !!err);
  if (err) { byId('title').focus(); return; }

  byId('saveTask').disabled = true;
  try {
    if (editingId) await api('/tasks/' + editingId, { method: 'PUT', body: JSON.stringify(t) });
    else await api('/tasks', { method: 'POST', body: JSON.stringify(t) });
    resetForm();
    showStatus('');
    await loadTasks();
  } catch (e2) {                       // the form keeps what the user typed
    problem(e2, 'Couldn\u2019t save your task. Check your connection. Your changes are still here.', () => byId('taskForm').requestSubmit());
  } finally {
    byId('saveTask').disabled = false;
  }
}

function resetForm() {
  editingId = null;
  byId('taskForm').reset();
  byId('priority').value = 'Medium';
  byId('formTitle').textContent = 'New task';
  byId('saveTask').textContent = 'Save task';
  byId('cancelEdit').hidden = true;
  byId('formError').hidden = true;
  byId('title').classList.remove('invalid');
}

function startEdit(id) {
  const t = tasks.find(x => x._id === id);
  if (!t) return;
  editingId = id;
  byId('title').value = t.title;
  byId('description').value = t.description;
  byId('priority').value = t.priority;
  byId('due').value = t.due;
  byId('formTitle').textContent = 'Edit task';
  byId('saveTask').textContent = 'Save changes';
  byId('cancelEdit').hidden = false;
  byId('title').focus();
}

async function toggleDone(id) {
  const t = tasks.find(x => x._id === id);
  if (!t) return;
  try {
    await api('/tasks/' + id, { method: 'PUT', body: JSON.stringify({ completedAt: isDone(t) ? null : new Date().toISOString() }) });
    if (!isDone(t) && selectedTaskId === id) selectTask(null);   // a task being completed can no longer be the timer's task
    showStatus('');
    await loadTasks();
  } catch (e) {
    if (e.status === 404) { showStatus(''); await loadTasks(); return; }   // deleted on another device: just refresh the list
    problem(e, 'Couldn\u2019t update your task. Check your connection. Nothing was changed.', () => toggleDone(id));
  }
}

async function removeTask(id) {
  const t = tasks.find(x => x._id === id);
  if (!t) return;
  if (!confirm('Delete "' + t.title + '"? This cannot be undone.')) return;
  await deleteTask(id);
}

async function deleteTask(id) {                                  // Retry calls this directly, without asking again
  try {
    await api('/tasks/' + id, { method: 'DELETE' });
  } catch (e) {
    if (e.status !== 404) {                                      // 404 = already deleted elsewhere, which is what we wanted
      problem(e, 'Couldn\u2019t delete your task. Check your connection. Nothing was changed.', () => deleteTask(id));
      return;
    }
  }
  if (selectedTaskId === id) selectTask(null);
  if (editingId === id) resetForm();
  showStatus('');
  await loadTasks();
}

function selectTask(id) {
  selectedTaskId = id;
  const t = tasks.find(x => x._id === id);
  byId('working').textContent = t ? 'Working on: ' + t.title : 'No task selected';
  render();
}

// ---------- Sorting and drawing ----------
function visibleTasks() {
  const list = tasks.filter(t => view === 'done' ? isDone(t) : !isDone(t));
  return list.sort(sortBy === 'priority'
    ? (a, b) => rank[a.priority] - rank[b.priority] || (a.due || '9999').localeCompare(b.due || '9999')
    : (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || rank[a.priority] - rank[b.priority]);
}

function dueText(t) {
  if (!t.due) return null;
  const overdue = !isDone(t) && t.due && t.due < today();
  const label = new Date(t.due + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  return { overdue, text: (overdue ? 'Overdue · Due ' : 'Due ') + label };
}

function button(label, cls, onclick) {
  const b = document.createElement('button');
  b.textContent = label; if (cls) b.className = cls; b.onclick = onclick;
  return b;
}

function render() {
  const ul = byId('tasks');
  ul.textContent = '';
  const list = visibleTasks();
  const nOpen = tasks.filter(t => !isDone(t)).length, nDone = tasks.length - nOpen;
  byId('tabOpen').textContent = 'Open (' + nOpen + ')';
  byId('tabDone').textContent = 'Completed (' + nDone + ')';
  byId('tabOpen').classList.toggle('selected', view === 'open');
  byId('tabDone').classList.toggle('selected', view === 'done');
  byId('sortDue').classList.toggle('selected', sortBy === 'due');
  byId('sortPriority').classList.toggle('selected', sortBy === 'priority');

  const empty = byId('empty');
  empty.hidden = list.length > 0;
  empty.textContent = view === 'open' ? 'No open tasks. Add a task above to get started.' : 'No completed tasks yet.';

  for (const t of list) {
    const li = document.createElement('li');
    li.className = t.priority + (isDone(t) ? ' done' : '') + (t._id === selectedTaskId ? ' selected' : '');

    const info = document.createElement('div');
    const name = document.createElement('p'); name.className = 'name'; name.textContent = t.title;
    const meta = document.createElement('p'); meta.className = 'meta';
    const tag = document.createElement('span'); tag.className = 'tag ' + t.priority; tag.textContent = t.priority + ' priority';
    meta.append(tag);
    const d = dueText(t);
    if (d) { const s = document.createElement('span'); if (d.overdue) s.className = 'overdue'; s.textContent = ' · ' + d.text; meta.append(s); }
    info.append(name, meta);
    if (t.description) { const p = document.createElement('p'); p.className = 'meta'; p.textContent = t.description; info.append(p); }

    const actions = document.createElement('div'); actions.className = 'actions';
    if (isDone(t)) {
      actions.append(button('Reopen', '', () => toggleDone(t._id)), button('Delete', 'danger', () => removeTask(t._id)));
    } else {
      actions.append(
        button('Complete', '', () => toggleDone(t._id)),
        button('Edit', '', () => startEdit(t._id)),
        button('Focus', '', () => selectTask(t._id)),
        button('Delete', 'danger', () => removeTask(t._id)));
    }
    li.append(info, actions);
    ul.append(li);
  }
}

// ---------- Wire up ----------
byId('taskForm').addEventListener('submit', submitForm);
byId('cancelEdit').onclick = () => { resetForm(); showStatus(''); };      // Cancel also clears an old error banner
byId('tabOpen').onclick = () => { view = 'open'; render(); };
byId('tabDone').onclick = () => { view = 'done'; render(); };
byId('sortDue').onclick = () => { sortBy = 'due'; render(); };
byId('sortPriority').onclick = () => { sortBy = 'priority'; render(); };
// loadTasks() is called by auth.js once the user is logged in.