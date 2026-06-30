const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const errorMessage = document.getElementById('error-message');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let editingId = null;

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = '';
}

function renderTodos() {
  if (!todos.length) {
    list.innerHTML = '<li class="todo-item">No tasks yet. Add one above.</li>';
    return;
  }

  list.innerHTML = todos
    .map((todo) => {
      const isEditing = todo.id === editingId;
      return `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
          <div class="todo-main">
            <input type="checkbox" class="todo-toggle" ${todo.completed ? 'checked' : ''} />
            ${isEditing
              ? `<input class="todo-edit-input" type="text" value="${todo.text}" aria-label="Edit todo" />`
              : `<span class="todo-text">${todo.text}</span>`}
          </div>
          <div class="todo-actions">
            ${isEditing
              ? '<button class="save-btn" type="button">Save</button>'
              : '<button class="edit-btn" type="button">Edit</button>'}
            <button class="delete-btn" type="button">Delete</button>
          </div>
        </li>
      `;
    })
    .join('');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    showError('Please enter a todo before submitting.');
    return;
  }

  clearError();
  todos.unshift({
    id: Date.now(),
    text,
    completed: false,
  });
  saveTodos();
  renderTodos();
  input.value = '';
  input.focus();
});

list.addEventListener('click', (event) => {
  const item = event.target.closest('.todo-item');
  if (!item) return;

  const id = Number(item.dataset.id);
  const todo = todos.find((entry) => entry.id === id);
  if (!todo) return;

  if (event.target.classList.contains('delete-btn')) {
    todos = todos.filter((entry) => entry.id !== id);
    if (editingId === id) editingId = null;
    saveTodos();
    renderTodos();
    return;
  }

  if (event.target.classList.contains('edit-btn')) {
    editingId = id;
    clearError();
    renderTodos();
    const editInput = item.querySelector('.todo-edit-input');
    editInput?.focus();
    return;
  }

  if (event.target.classList.contains('save-btn')) {
    const inputField = item.querySelector('.todo-edit-input');
    const newText = inputField.value.trim();

    if (!newText) {
      showError('Todo text cannot be empty.');
      return;
    }

    todo.text = newText;
    editingId = null;
    clearError();
    saveTodos();
    renderTodos();
  }
});

list.addEventListener('change', (event) => {
  if (!event.target.classList.contains('todo-toggle')) return;

  const item = event.target.closest('.todo-item');
  if (!item) return;

  const id = Number(item.dataset.id);
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: event.target.checked } : todo
  );
  saveTodos();
  renderTodos();
});

renderTodos();
