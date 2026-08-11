const express = require("express");
const db = require("../db");

const router = express.Router();

// GET /tasks
// Get all tasks
router.get("/tasks", (req, res) => {
  const tasks = db
    .prepare("SELECT * FROM tasks")
    .all();

  res.status(200).json(tasks);
});

// GET /tasks/:id
// Get one task by ID
router.get("/tasks/:id", (req, res) => {
  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);

  if (!task) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.status(200).json(task);
});

// POST /tasks
// Create a new task
router.post("/tasks", (req, res) => {
  const { title } = req.body;

  // Validate title
  if (!title) {
    return res.status(400).json({
      error: "Title is required"
    });
  }

  // Insert task into database
  const result = db
    .prepare("INSERT INTO tasks (title, done) VALUES (?, ?)")
    .run(title, 0);

  // Get the newly created task
  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(task);
});

// PUT /tasks/:id
// Update an existing task
router.put("/tasks/:id", (req, res) => {
  const { title, done } = req.body;

  if (!title) {
    return res.status(400).json({
      error: "Title is required"
    });
  }

  const result = db
    .prepare(
      "UPDATE tasks SET title = ?, done = ? WHERE id = ?"
    )
    .run(title, done ? 1 : 0, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);

  res.status(200).json(task);
});

// DELETE /tasks/:id
// Delete a task
router.delete("/tasks/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM tasks WHERE id = ?")
    .run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.status(200).json({
    message: "Task deleted"
  });
});

module.exports = router;