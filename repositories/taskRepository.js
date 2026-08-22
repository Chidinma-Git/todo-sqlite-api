const pool = require("../config/database");

// Get all tasks
async function findAll() {
  const result = await pool.query(
    "SELECT * FROM tasks ORDER BY id"
  );

  return result.rows;
}

// Get one task by ID
async function findById(id) {
  if (!Number.isInteger(Number(id))) {
    return undefined;
  }

  const result = await pool.query(
    "SELECT * FROM tasks WHERE id = $1",
    [id]
  );

  return result.rows[0];
}

// Create a new task
async function create(title) {
  const result = await pool.query(
    `INSERT INTO tasks (title, done)
     VALUES ($1, $2)
     RETURNING *`,
    [title, false]
  );

  return result.rows[0];
}

// Update a task
async function update(id, title, done) {
  if (!Number.isInteger(Number(id))) {
    return undefined;
  }

  const result = await pool.query(
    `UPDATE tasks
     SET title = $1, done = $2
     WHERE id = $3
     RETURNING *`,
    [title, Boolean(done), id]
  );

  return result.rows[0];
}

// Delete a task
async function remove(id) {
  if (!Number.isInteger(Number(id))) {
    return undefined;
  }

  const result = await pool.query(
    "DELETE FROM tasks WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
}

module.exports = {findAll, findById, create, update, remove};