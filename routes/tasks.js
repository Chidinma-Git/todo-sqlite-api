const express = require("express");
const taskRepository = require("../repositories/taskRepository");

const router = express.Router();

// GET /tasks
// Get all tasks
router.get("/tasks", async (req, res) => {
  try {
    const tasks = await taskRepository.findAll();

    res.status(200).json(tasks);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to retrieve tasks"
    });
  }
});

// GET /tasks/:id
// Get one task
router.get("/tasks/:id", async (req, res) => {
  try {
    const task = await taskRepository.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        error: "Task not found"
      });
    }

    res.status(200).json(task);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to retrieve task"
    });
  }
});

// POST /tasks
// Create a new task
router.post("/tasks", async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        error: "Title is required"
      });
    }

    const task = await taskRepository.create(title);

    res.status(201).json(task);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to create task"
    });
  }
});

// PUT /tasks/:id
// Update a task
router.put("/tasks/:id", async (req, res) => {
  try {
    const { title, done } = req.body;

    if (!title) {
      return res.status(400).json({
        error: "Title is required"
      });
    }

    const task = await taskRepository.update(
      req.params.id,
      title,
      done
    );

    if (!task) {
      return res.status(404).json({
        error: "Task not found"
      });
    }

    res.status(200).json(task);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to update task"
    });
  }
});

// DELETE /tasks/:id
// Delete a task
router.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await taskRepository.remove(req.params.id);

    if (!task) {
      return res.status(404).json({
        error: "Task not found"
      });
    }

    res.status(200).json({
      message: "Task deleted"
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to delete task"
    });
  }
});

module.exports = router;
