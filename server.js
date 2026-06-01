// Import Express.js
const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse JSON requests
app.use(express.json());

// Serve static files from the public folder
app.use(express.static('public'));

// In-memory array to store tasks
let tasks = [
  { id: 1, title: 'Learn Node.js', completed: false },
  { id: 2, title: 'Build a REST API', completed: false }
];

// Counter for generating unique task IDs
let nextId = 3;

// ============================================================================
// API ENDPOINTS
// ============================================================================

/**
 * GET /tasks
 * Returns all tasks
 */
app.get('/tasks', (req, res) => {
  console.log('GET /tasks - Fetching all tasks');
  res.json(tasks);
});

/**
 * POST /tasks
 * Creates a new task
 * Expected body: { title: "Task title" }
 */
app.post('/tasks', (req, res) => {
  try {
    const { title } = req.body;

    // Validate that title is provided
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Task title is required' });
    }

    // Create new task object
    const newTask = {
      id: nextId,
      title: title.trim(),
      completed: false
    };

    // Add task to array
    tasks.push(newTask);
    console.log(`POST /tasks - Task created with ID: ${nextId}, Title: ${title}`);

    // Increment ID counter for next task
    nextId++;

    // Return the created task with 201 status (Created)
    res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

/**
 * PUT /tasks/:id
 * Updates an existing task
 * Expected body: { title: "Updated title", completed: boolean }
 */
app.put('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    // Find the task by ID
    const task = tasks.find(t => t.id === parseInt(id));

    // Return 404 if task not found
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Update title if provided
    if (title !== undefined) {
      if (title.trim() === '') {
        return res.status(400).json({ error: 'Task title cannot be empty' });
      }
      task.title = title.trim();
    }

    // Update completed status if provided
    if (completed !== undefined) {
      task.completed = Boolean(completed);
    }

    console.log(`PUT /tasks/${id} - Task updated: ${title || task.title}`);

    // Return the updated task
    res.json(task);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

/**
 * DELETE /tasks/:id
 * Deletes a task by ID
 */
app.delete('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Find the index of the task
    const taskIndex = tasks.findIndex(t => t.id === parseInt(id));

    // Return 404 if task not found
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Remove task from array
    const deletedTask = tasks.splice(taskIndex, 1)[0];
    console.log(`DELETE /tasks/${id} - Task deleted: ${deletedTask.title}`);

    // Return the deleted task
    res.json(deletedTask);
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * 404 Error Handler
 * Catches all undefined routes
 */
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

/**
 * Global Error Handler
 * Catches all server errors
 */
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log(`\n✓ Server is running on http://localhost:${PORT}`);
  console.log(`✓ Open your browser and navigate to http://localhost:${PORT}`);
  console.log(`✓ Press Ctrl+C to stop the server\n`);
});
