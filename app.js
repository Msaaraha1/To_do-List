// ── State ──
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let filter = 'all';

// ── DOM refs ──
const listEl     = document.getElementById('todo-list');
const inputEl    = document.getElementById('task-input');
const priorityEl = document.getElementById('priority-input');
const addBtn     = document.getElementById('add-btn');
const clearBtn   = document.getElementById('clear-done');
const statTotal  = document.getElementById('stat-total');
const statDone   = document.getElementById('stat-done');
const statLeft   = document.getElementById('stat-left');

// ── Persistence ──
function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ── Actions ──
function addTask() {
  const text = inputEl.value.trim();
  if (!text) { inputEl.focus(); return; }
  tasks.unshift({ id: Date.now(), text, done: false, priority: priorityEl.value });
  save();
  render();
  inputEl.value = '';
  inputEl.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) { task.done = !task.done; save(); render(); }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

// ── Helpers ──
function escHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── Render ──
function render() {
  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'done')   return t.done;
    if (filter === 'high')   return t.priority === 'high';
    return true;
  });

  // Stats
  const doneCount = tasks.filter(t => t.done).length;
  statTotal.textContent = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;
  statDone.textContent  = `${doneCount} done`;
  statLeft.textContent  = `${tasks.length - doneCount} left`;

  // Empty state
  if (!filtered.length) {
    const message =
      filter === 'done' ? 'nothing crossed off yet...' :
      filter === 'high' ? 'no urgent tasks — nice!' :
      tasks.length === 0 ? 'your list is empty! add something ✏️' : 'nothing here.';
    listEl.innerHTML = `<div class="empty"><span class="icon">📋</span>${message}</div>`;
    return;
  }

  // Render items
  listEl.innerHTML = '';
  filtered.forEach(t => {
    const item = document.createElement('div');
    item.className = 'todo-item' + (t.done ? ' done' : '');
    item.innerHTML = `
      <button class="check-btn" data-id="${t.id}" title="Toggle done">✓</button>
      <span class="priority-tag ${t.priority}">${t.priority}</span>
      <span class="todo-text">${escHtml(t.text)}</span>
      <button class="del-btn" data-del="${t.id}" title="Delete">✕</button>
    `;
    listEl.appendChild(item);
  });
}

// ── Events ───
addBtn.addEventListener('click', addTask);

inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

listEl.addEventListener('click', e => {
  const id = Number(e.target.dataset.id || e.target.dataset.del);
  if (!id) return;
  if (e.target.dataset.del) deleteTask(id);
  else toggleTask(id);
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

clearBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
});

// ── Init ──
render();
