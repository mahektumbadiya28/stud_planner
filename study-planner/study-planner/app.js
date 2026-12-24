const $ = id => document.getElementById(id);
let tasks = [], dark = false;
try {
  tasks = JSON.parse(localStorage.getItem('tasks')) || [];
  dark = localStorage.getItem('dark') === 'true';
} catch (e) {}

function save() {
  try {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('dark', dark);
  } catch (e) {}
}

function render() {
  document.body.classList.toggle('dark', dark);
  const q = $('search').value.toLowerCase(), f = $('filter').value;
  const today = new Date().toLocaleDateString('en-CA');
  $('list').replaceChildren();
  tasks
    .filter(t => t.title.toLowerCase().includes(q) && (f === 'All' || t.done === (f === 'Done')))
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))
    .forEach(t => {
      const li = document.createElement('li');
      if (t.done) li.className = 'done';
      else if (t.due && t.due < today) li.className = 'late';

      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = t.done;
      box.setAttribute('aria-label', 'Done: ' + t.title);
      box.onchange = () => { t.done = box.checked; save(); render(); };

      const text = document.createElement('span');
      text.textContent = t.title;
      const info = document.createElement('small');
      info.textContent = `${t.priority}${t.due ? ', due ' + t.due : ''}`;

      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.onclick = () => { tasks = tasks.filter(x => x !== t); save(); render(); };

      li.append(box, text, info, del);
      $('list').append(li);
    });
  const done = tasks.filter(t => t.done).length;
  $('count').textContent = tasks.length ? `${done} of ${tasks.length} tasks done` : 'Add your first task.';
  $('progress').value = tasks.length ? done / tasks.length : 0;
}

$('form').onsubmit = e => {
  e.preventDefault();
  const title = $('title').value.trim();
  if (!title) return;
  tasks.push({ title, due: $('due').value, priority: $('priority').value, done: false });
  e.target.reset();
  save();
  render();
};
$('theme').onclick = () => { dark = !dark; save(); render(); };
$('search').oninput = $('filter').onchange = render;
render();
