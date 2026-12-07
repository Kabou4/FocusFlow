// ---------- Data ----------
// A task looks like: { id, title, description, priority, due, done, createdAt }
// Phase 2 saves tasks in the browser (localStorage). Phase 3 swaps this for the database.
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let view = 'open';            // 'open' | 'done'
let sortBy = 'due';           // 'due' | 'priority'
let editingId = null;         // id of the task being edited, or null when creating
let selectedTaskId = null;    // task chosen for the timer

const rank = { High: 0, Medium: 1, Low: 2 };
const save = () => localStorage.setItem('tasks', JSON.stringify(tasks));
const byId = id => document.getElementById(id);
const today = () => new Date().toISOString().slice(0, 10);

// ---------- Create, edit, delete, complete ----------
function validate(t) {
  if (!t.title.trim()) return 'Enter a title for this task.';
  if (t.title.length > 100) return 'Keep the title to 100 characters or fewer.';
  return '';
}

function submitForm(e) {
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

  if (editingId) Object.assign(tasks.find(x => x.id === editingId), t);
  else tasks.push({ id: crypto.randomUUID(), done: false, createdAt: Date.now(), ...t });
  save();
  resetForm();
  render();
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
  const t = tasks.find(x => x.id === id);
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

function toggleDone(id) {
  const t = tasks.find(x => x.id === id);
  t.done = !t.done;
  if (t.done && selectedTaskId === id) selectTask(null);
  save(); render();
}

function removeTask(id) {
  const t = tasks.find(x => x.id === id);
  if (!confirm('Delete "' + t.title + '"? This cannot be undone.')) return;
  tasks = tasks.filter(x => x.id !== id);
  if (selectedTaskId === id) selectTask(null);
  if (editingId === id) resetForm();
  save(); render();
}

function selectTask(id) {
  selectedTaskId = id;
  const t = tasks.find(x => x.id === id);
  byId('working').textContent = t ? 'Working on: ' + t.title : 'No task selected';
  render();
}

// ---------- Sorting and drawing ----------
function visibleTasks() {
  const list = tasks.filter(t => view === 'done' ? t.done : !t.done);
  return list.sort(sortBy === 'priority'
    ? (a, b) => rank[a.priority] - rank[b.priority] || (a.due || '9999').localeCompare(b.due || '9999')
    : (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || rank[a.priority] - rank[b.priority]);
}

function dueText(t) {
  if (!t.due) return null;
  const overdue = !t.done && t.due < today();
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
  const nOpen = tasks.filter(t => !t.done).length, nDone = tasks.length - nOpen;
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
    li.className = t.priority + (t.done ? ' done' : '') + (t.id === selectedTaskId ? ' selected' : '');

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
    if (t.done) {
      actions.append(button('Reopen', '', () => toggleDone(t.id)), button('Delete', 'danger', () => removeTask(t.id)));
    } else {
      actions.append(
        button('Complete', '', () => toggleDone(t.id)),
        button('Edit', '', () => startEdit(t.id)),
        button('Focus', '', () => selectTask(t.id)),
        button('Delete', 'danger', () => removeTask(t.id)));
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
render();