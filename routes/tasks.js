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

module.exports = router;