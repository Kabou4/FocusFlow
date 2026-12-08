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
async function api(url, options = {}) {
  let res;
  try {
    res = await fetch('/api' + url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Could not reach the server. Check that it is running and try again.');
  }
  if (res.status === 401 && !url.startsWith('/auth/') && typeof onSignedOut === 'function') onSignedOut();   // session ended
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.error || 'Request failed.'); err.status = res.status; throw err; }
  return data;
}

function showStatus(message) {
  byId('status').hidden = !message;
  byId('status').textContent = message || '';
}

async function loadTasks() {
  try { tasks = await api('/tasks'); showStatus(''); }
  catch (e) { showStatus(e.message); }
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
    await loadTasks();
  } catch (e2) {
    showStatus(e2.message);            // the form keeps what the user typed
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
  try {
    await api('/tasks/' + id, { method: 'PUT', body: JSON.stringify({ completedAt: isDone(t) ? null : new Date().toISOString() }) });
    if (!isDone(t) && selectedTaskId === id) selectTask(null);   // a task being completed can no longer be the timer's task
    await loadTasks();
  } catch (e) { showStatus(e.message); }
}

async function removeTask(id) {
  const t = tasks.find(x => x._id === id);
  if (!confirm('Delete "' + t.title + '"? This cannot be undone.')) return;
  try {
    await api('/tasks/' + id, { method: 'DELETE' });
    if (selectedTaskId === id) selectTask(null);
    if (editingId === id) resetForm();
    await loadTasks();
  } catch (e) { showStatus(e.message); }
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
byId('cancelEdit').onclick = resetForm;
byId('tabOpen').onclick = () => { view = 'open'; render(); };
byId('tabDone').onclick = () => { view = 'done'; render(); };
byId('sortDue').onclick = () => { sortBy = 'due'; render(); };
byId('sortPriority').onclick = () => { sortBy = 'priority'; render(); };
// loadTasks() is called by auth.js once the user is logged in.