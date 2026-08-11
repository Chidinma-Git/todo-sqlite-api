const Database = require("better-sqlite3");

// Create or open the SQLite database
const db = new Database("tasks.db");

// Create the tasks table if it doesn't exist
db.prepare(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done BOOLEAN DEFAULT 0
  )
`).run();

// Check how many tasks are already in the database
const taskCount = db
  .prepare("SELECT COUNT(*) AS count FROM tasks")
  .get();

// Add three example tasks only if the table is empty
if (taskCount.count === 0) {
  const insertTask = db.prepare(
    "INSERT INTO tasks (title, done) VALUES (?, ?)"
  );

  insertTask.run("Learn Express", 0);
  insertTask.run("Learn SQLite", 0);
  insertTask.run("Build CRUD API", 0);

  console.log("Three example tasks added.");
}

module.exports = db;