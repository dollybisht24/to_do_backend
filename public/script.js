// ============================================================================
// DOM ELEMENTS
// ============================================================================

const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const tasksList = document.getElementById('tasksList');
const messageContainer = document.getElementById('messageContainer');
const emptyState = document.getElementById('emptyState');
const loadingSpinner = document.getElementById('loadingSpinner');

// Statistics elements
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const remainingTasksEl = document.getElementById('remainingTasks');

// Modal elements
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTaskInput = document.getElementById('editTaskInput');
const editTaskCheckbox = document.getElementById('editTaskCheckbox');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// ============================================================================
// STATE & VARIABLES
// ============================================================================

let tasks = [];
let editingTaskId = null;

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize the application
 * Runs when the page loads
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('Page loaded. Initializing app...');
  loadTasks();
  setupEventListeners();
});

// ============================================================================
// EVENT LISTENERS
// ============================================================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Form submission for adding new task
  taskForm.addEventListener('submit', handleAddTask);

  // Modal close buttons
  closeModalBtn.addEventListener('click', closeEditModal);
  cancelEditBtn.addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
      closeEditModal();
    }
  });

  // Edit form submission
  editForm.addEventListener('submit', handleEditTask);
}

/**
 * Handle adding a new task
 * @param {Event} e - Submit event
 */
async function handleAddTask(e) {
  e.preventDefault();

  const title = taskInput.value.trim();

  // Validate input
  if (!title) {
    showMessage('Please enter a task title', 'error');
    return;
  }

  try {
    // Make POST request to add task
    const response = await fetch('/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title })
    });

    // Handle response
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create task');
    }

    const newTask = await response.json();
    console.log('Task created:', newTask);

    // Clear input
    taskInput.value = '';
    taskInput.focus();

    // Reload tasks
    await loadTasks();

    // Show success message
    showMessage('Task added successfully!', 'success');
  } catch (error) {
    console.error('Error adding task:', error);
    showMessage(error.message || 'Failed to add task', 'error');
  }
}

/**
 * Handle editing a task
 * @param {Event} e - Submit event
 */
async function handleEditTask(e) {
  e.preventDefault();

  if (!editingTaskId) return;

  const title = editTaskInput.value.trim();
  const completed = editTaskCheckbox.checked;

  // Validate input
  if (!title) {
    showMessage('Task title cannot be empty', 'error');
    return;
  }

  try {
    // Make PUT request to update task
    const response = await fetch(`/tasks/${editingTaskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, completed })
    });

    // Handle response
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update task');
    }

    const updatedTask = await response.json();
    console.log('Task updated:', updatedTask);

    // Close modal and reload tasks
    closeEditModal();
    await loadTasks();

    // Show success message
    showMessage('Task updated successfully!', 'success');
  } catch (error) {
    console.error('Error updating task:', error);
    showMessage(error.message || 'Failed to update task', 'error');
  }
}

// ============================================================================
// API CALLS
// ============================================================================

/**
 * Fetch all tasks from the server
 */
async function loadTasks() {
  try {
    // Show loading spinner
    loadingSpinner.style.display = 'flex';
    tasksList.innerHTML = '';

    // Make GET request to fetch tasks
    const response = await fetch('/tasks');

    if (!response.ok) {
      throw new Error('Failed to load tasks');
    }

    tasks = await response.json();
    console.log('Tasks loaded:', tasks);

    // Hide loading spinner
    loadingSpinner.style.display = 'none';

    // Render tasks
    renderTasks();
    updateStatistics();
  } catch (error) {
    console.error('Error loading tasks:', error);
    loadingSpinner.style.display = 'none';
    showMessage('Failed to load tasks', 'error');
  }
}

/**
 * Delete a task
 * @param {number} id - Task ID
 */
async function deleteTask(id) {
  try {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    // Make DELETE request
    const response = await fetch(`/tasks/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete task');
    }

    const deletedTask = await response.json();
    console.log('Task deleted:', deletedTask);

    // Reload tasks
    await loadTasks();

    // Show success message
    showMessage('Task deleted successfully!', 'success');
  } catch (error) {
    console.error('Error deleting task:', error);
    showMessage(error.message || 'Failed to delete task', 'error');
  }
}

/**
 * Toggle task completion status
 * @param {number} id - Task ID
 * @param {boolean} completed - New completion status
 */
async function toggleTaskCompletion(id, completed) {
  try {
    // Make PUT request to update task
    const response = await fetch(`/tasks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ completed: !completed })
    });

    if (!response.ok) {
      throw new Error('Failed to update task');
    }

    // Reload tasks
    await loadTasks();
  } catch (error) {
    console.error('Error toggling task:', error);
    showMessage('Failed to update task', 'error');
  }
}

// ============================================================================
// RENDERING
// ============================================================================

/**
 * Render all tasks to the DOM
 */
function renderTasks() {
  // Clear existing tasks
  tasksList.innerHTML = '';

  // Check if there are any tasks
  if (tasks.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  // Hide empty state
  emptyState.style.display = 'none';

  // Create task items
  tasks.forEach((task) => {
    const taskItem = createTaskElement(task);
    tasksList.appendChild(taskItem);
  });
}

/**
 * Create a task element
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task element
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item ${task.completed ? 'completed' : ''}`;
  li.dataset.taskId = task.id;

  li.innerHTML = `
    <input
      type="checkbox"
      class="task-checkbox"
      ${task.completed ? 'checked' : ''}
      aria-label="Toggle task completion"
    />
    <div class="task-content">
      <div class="task-text">${escapeHtml(task.title)}</div>
      <div class="task-meta">ID: ${task.id}</div>
    </div>
    <div class="task-actions">
      <button type="button" class="btn btn-secondary btn-sm edit-btn" aria-label="Edit task">
        <i class="fas fa-pen-to-square"></i> Edit
      </button>
      <button type="button" class="btn btn-danger btn-sm delete-btn" aria-label="Delete task">
        <i class="fas fa-trash"></i> Delete
      </button>
    </div>
  `;

  // Add event listeners
  const checkbox = li.querySelector('.task-checkbox');
  const editBtn = li.querySelector('.edit-btn');
  const deleteBtn = li.querySelector('.delete-btn');

  checkbox.addEventListener('change', () => {
    toggleTaskCompletion(task.id, task.completed);
  });

  editBtn.addEventListener('click', () => {
    openEditModal(task);
  });

  deleteBtn.addEventListener('click', () => {
    deleteTask(task.id);
  });

  return li;
}

/**
 * Update task statistics
 */
function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const remaining = total - completed;

  totalTasksEl.textContent = total;
  completedTasksEl.textContent = completed;
  remainingTasksEl.textContent = remaining;
}

// ============================================================================
// MODAL FUNCTIONS
// ============================================================================

/**
 * Open edit modal for a task
 * @param {Object} task - Task object to edit
 */
function openEditModal(task) {
  editingTaskId = task.id;
  editTaskInput.value = task.title;
  editTaskCheckbox.checked = task.completed;
  editModal.style.display = 'flex';
  editTaskInput.focus();
}

/**
 * Close edit modal
 */
function closeEditModal() {
  editModal.style.display = 'none';
  editingTaskId = null;
  editForm.reset();
}

// ============================================================================
// MESSAGE/ALERT SYSTEM
// ============================================================================

/**
 * Show a message to the user
 * @param {string} message - Message text
 * @param {string} type - Message type ('success' or 'error')
 */
function showMessage(message, type = 'success') {
  // Create alert element
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;

  // Add icon
  const icon = type === 'success' ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-circle-exclamation"></i>';
  alert.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;

  // Add to container
  messageContainer.innerHTML = '';
  messageContainer.appendChild(alert);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    alert.remove();
  }, 4000);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Escape HTML characters to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
