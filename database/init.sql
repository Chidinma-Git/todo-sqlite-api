CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    done BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_tasks_done ON tasks (done);

INSERT INTO tasks (title, done)
SELECT * FROM (VALUES
    ('Learn Express', FALSE),
    ('Learn PostgreSQL', FALSE),
    ('Build CRUD API', FALSE)
) AS seed(title, done)
WHERE NOT EXISTS (SELECT 1 FROM tasks);