# Todo API — PostgreSQL + Docker

A RESTful CRUD API for managing a to-do list using **Node.js, Express.js, and PostgreSQL**, fully containerized with **Docker Compose**.

This project began as an in-memory CRUD API, then moved to a local **SQLite** database, and has now been migrated to **PostgreSQL running in Docker**, with the Node app itself also containerized. The API contract (routes, request/response shapes) has stayed the same across every stage — only the storage layer and how it's run have changed.

---

## Assignment

**W4 · A1 — Dockerizing a Database-Backed API (PostgreSQL + Docker)**

## Project Goal

The goal of this stage is to demonstrate how a REST API and its database can be run as isolated, reproducible services using Docker, with data that survives container restarts and rebuilds.

The SQLite file-based storage from the previous stage has been replaced with PostgreSQL, and both the API and the database now run as Docker containers defined in `docker-compose.yml`.

The API supports the same four CRUD operations as before:

- Create tasks
- Read tasks
- Update tasks
- Delete tasks

---

## Project Architecture

### Current Architecture

```text
                      Client
                         |
                         v
        Express REST API (todo-api container)
              |                    |
              v                    v
  node-postgres (pg) pool     redis client
              |                    |
              v                    v
PostgreSQL (todo-postgres)   Redis (todo-redis)
              |                    |
              v                    v
   Docker volume:            Docker volume:
   postgres_data              redis_data
```

All three containers are defined in `docker-compose.yml` and run on the same Docker network. The app connects to each by service name, not `localhost` (`DATABASE_URL=postgresql://todo_user:todo_password@postgres:5432/todo_db`, `REDIS_URL=redis://redis:6379`). `GET /health` pings both and reports their status.

### Previous stages

```text
Stage 1: Client -> Express REST API -> In-memory array
Stage 2: Client -> Express REST API -> SQLite (tasks.db)
Stage 3 (current): Client -> Express REST API -> PostgreSQL (Docker volume)
```

---

## Technologies Used

- Node.js — JavaScript runtime
- Express.js — Web framework for building the REST API
- PostgreSQL 16 — Relational database
- pg (node-postgres) — PostgreSQL client for Node.js
- Redis 7 — In-memory store, wired up for future caching/session work
- redis (node-redis) — Redis client for Node.js
- Docker & Docker Compose — Containerizing the app, database, and cache
- dotenv — Environment variable management
- Nodemon — Automatically restarts the server during local (non-Docker) development
- Git & GitHub — Version control and project publishing

---

## Features

The API supports complete CRUD functionality.

- **Create** — `POST /tasks`
- **Read all** — `GET /tasks`
- **Read one** — `GET /tasks/:id`
- **Update** — `PUT /tasks/:id`
- **Delete** — `DELETE /tasks/:id`

## Database Schema

Defined in [`database/init.sql`](database/init.sql) and applied automatically the first time the Postgres container starts:

| Column | Type    | Description                       |
| ------ | ------- | --------------------------------- |
| id     | SERIAL  | Unique identifier task ID (auto-increment) |
| title  | TEXT    | Task title                        |
| done   | BOOLEAN | Task completion status (default `false`) |

Three example tasks are seeded when the table is empty:
- Learn Express
- Learn PostgreSQL
- Build CRUD API

`database/init.sql` also creates `idx_tasks_done`, a B-tree index on the `done` column, applied automatically on first container start. See [`database/EXPLAIN_ANALYZE.md`](database/EXPLAIN_ANALYZE.md) for `EXPLAIN ANALYZE` output proving it turns `WHERE done = true` from a sequential scan into an index scan (~19.2ms → ~2.7ms at 300k rows).

---

## Project Structure

```text
todo-sqlite-api/
│
├── app.js
├── dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
│
├── config/
│   ├── database.js          # pg Pool, reads DATABASE_URL
│   └── redis.js              # redis client, reads REDIS_URL
│
├── database/
│   ├── init.sql              # schema + index + seed data, run on first Postgres start
│   └── EXPLAIN_ANALYZE.md    # before/after proof that idx_tasks_done is used
│
├── repositories/
│   └── taskRepository.js    # all SQL queries live here
│
├── routes/
│   ├── tasks.js               # HTTP layer, calls the repository
│   └── health.js              # GET /health, pings Postgres + Redis
│
├── images/
│   ├── database-screenshoot1.png
│   └── database-screenshoot2.png
│
├── README.md
├── package.json
├── package-lock.json
└── .gitignore
```

---

## Running with Docker (recommended)

This is the primary way to run the project — it starts both the API and the database with one command, and doesn't require Postgres or Node installed locally.

1. Clone the repository:
   ```bash
   git clone https://github.com/Chidinma-Git/todo-sqlite-api.git
   cd todo-sqlite-api
   ```

2. Start everything:
   ```bash
   docker compose up -d --build
   ```
   This builds the app image, starts PostgreSQL and Redis, waits for both to report healthy (`pg_isready` / `redis-cli ping`), then starts the API container.

3. The API is available at `http://localhost:3000`.

4. Stop the containers (data is preserved in the `postgres_data` volume):
   ```bash
   docker compose down
   ```

5. To wipe the database completely and start fresh:
   ```bash
   docker compose down -v
   ```

### Data Persistence Proof

PostgreSQL data is stored in a named Docker volume (`postgres_data`), not inside the container filesystem. This means the data outlives the containers:

```bash
# create a task
curl -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Persistence check"}'

# tear down and recreate both containers (volume is kept)
docker compose down
docker compose up -d

# the task is still there
curl http://localhost:3000/tasks
```

Only `docker compose down -v` (which explicitly removes volumes) or deleting the `postgres_data` volume will erase the data.

---

## Running locally without Docker (optional)

1. Install PostgreSQL and Redis locally and create a database matching your `.env` settings.
2. Copy `.env.example` to `.env` and fill in your local connection details:
   ```
   DATABASE_URL=postgresql://todo_user:your_password@localhost:5432/todo_db
   REDIS_URL=redis://localhost:6379
   PORT=3000
   ```
3. Apply the schema:
   ```bash
   psql -d todo_db -f database/init.sql
   ```
4. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```

---

## API Endpoints

### Get all tasks
`GET /tasks`

```json
[
  { "id": 1, "title": "Learn Express", "done": false },
  { "id": 2, "title": "Learn PostgreSQL", "done": false },
  { "id": 3, "title": "Build CRUD API", "done": false }
]
```
Status: `200 OK`

### Get one task
`GET /tasks/:id`

```json
{ "id": 1, "title": "Learn Express", "done": false }
```
Status: `200 OK`

### Get a task that does not exist
`GET /tasks/999`
```json
{ "error": "Task not found" }
```
Status: `404 Not Found`

### Create a task
`POST /tasks`

Request body:
```json
{ "title": "Learn SQL" }
```
Response:
```json
{ "id": 4, "title": "Learn SQL", "done": false }
```
Status: `201 Created`

### Create a task without a title
Request body: `{}`
```json
{ "error": "Title is required" }
```
Status: `400 Bad Request`

### Update a task
`PUT /tasks/:id`

Request body:
```json
{ "title": "Learn Advanced PostgreSQL", "done": true }
```
Response:
```json
{ "id": 1, "title": "Learn Advanced PostgreSQL", "done": true }
```
Status: `200 OK`

### Update a task that does not exist
`PUT /tasks/999`
```json
{ "error": "Task not found" }
```
Status: `404 Not Found`

### Delete a task
`DELETE /tasks/:id`
```json
{ "message": "Task deleted" }
```
Status: `200 OK`

### Delete a task that does not exist
`DELETE /tasks/999`
```json
{ "error": "Task not found" }
```
Status: `404 Not Found`

### Health check
`GET /health`

Pings PostgreSQL (`SELECT 1`) and Redis (`PING`):
```json
{ "postgres": "up", "redis": "up" }
```
Status: `200 OK` if both are up, `503 Service Unavailable` otherwise.

### CRUD Summary

| Operation | HTTP Method | Endpoint     | Status |
| --------- | ----------- | ------------ | ------ |
| Create    | POST        | `/tasks`     | 201    |
| Read all  | GET         | `/tasks`     | 200    |
| Read one  | GET         | `/tasks/:id` | 200    |
| Update    | PUT         | `/tasks/:id` | 200    |
| Delete    | DELETE      | `/tasks/:id` | 200    |

---

## Docker Compose Testing

Screenshots from testing the containerized API against PostgreSQL:

![Docker Compose test 1](images/docker-compose-test-1.png)
*CRUD requests (`POST`, `GET`, `PUT`, `DELETE`) run against the running containers via `curl`, including 404 handling for an unknown id.*

![Docker Compose test 2](images/docker-compose-test-2.png)
*`docker compose ps` showing a container up and healthy, alongside local `npm run dev` output.*

---

## Database Screenshots (SQLite era)

These screenshots are from the previous SQLite stage, kept for historical reference:

![Database Screenshot 1](images/database-screenshoot1.png)
![Database Screenshot 2](images/database-screenshoot2.png)

---

## Error Handling

- `400 Bad Request` — returned when a required title is missing.
  ```json
  { "error": "Title is required" }
  ```
- `404 Not Found` — returned when a requested task id doesn't exist, or the id isn't a valid integer.
  ```json
  { "error": "Task not found" }
  ```

**Testing:** the API was tested using HTTP requests against both `docker compose up` (containerized) and a locally run server, covering:
- GET all tasks / GET a single task / GET an unknown task / GET a non-numeric id
- POST a new task / POST without a title
- PUT an existing task (with and without `done`) / PUT an unknown task
- DELETE an existing task / DELETE an unknown task
- Restarting the containers (`docker compose down` / `up`) and confirming data persistence via the `postgres_data` volume

---

## Learning Outcomes

Through this project, I learned how to:
- Containerize a Node.js/Express API with Docker.
- Run PostgreSQL as a Docker service with a persistent named volume.
- Use `docker-compose.yml` to orchestrate multiple services and wire them together over a shared network.
- Use healthchecks (`pg_isready`, `redis-cli ping`) with `depends_on: condition: service_healthy` so the app doesn't start before its dependencies are ready.
- Connect a Node.js application to PostgreSQL using `pg` and connection pooling.
- Connect a Node.js application to Redis using the `redis` client and expose a `/health` endpoint that pings both dependencies.
- Structure the app into a repository layer (SQL) separate from the route/HTTP layer.
- Manage environment-specific configuration with `.env` / `.env.example`.
- Keep secrets and build artifacts out of Docker images with `.dockerignore`.
- Prove and reason about data persistence across container restarts and rebuilds.
- Add a B-tree index and use `EXPLAIN ANALYZE` to measure its effect on query cost and execution time (seq scan vs. index scan).

## API and Database Relationship

The API doesn't need to know how the client stores or displays data — the client talks HTTP (`GET`/`POST`/`PUT`/`DELETE`), and the API talks SQL to PostgreSQL (`SELECT`/`INSERT`/`UPDATE`/`DELETE`) through the `pg` pool defined in `config/database.js`. This separation is what made it possible to swap SQLite for PostgreSQL — and to move both the app and the database into containers — without changing a single route's request or response shape.

## Future Improvements

- Add Swagger/OpenAPI documentation.
- Add search and filtering by completion status.
- Add task sorting and timestamps (`created_at`, `updated_at`).
- Add automated tests (e.g. against a disposable Postgres test container).
- Add authentication.
- Add a CI pipeline that builds the Docker image and runs tests.
- Deploy the containerized stack to a cloud platform.

---

Author: Chidinma Florence Amaobi
Backend Developer

GitHub: https://github.com/Chidinma-Git

## Assignment Status

**W4 · A1 — Dockerizing a Database-Backed API (PostgreSQL + Docker)**

Assignment Checklist
- [x] PostgreSQL running in Docker
- [x] Persistent Docker volume (`postgres_data`)
- [x] `.env` for local configuration
- [x] `.env.example` committed as a template
- [x] `database/init.sql` creates schema and seeds example data
- [x] PostgreSQL repository layer (`repositories/taskRepository.js`)
- [x] Routes use the repository instead of raw SQL
- [x] Persistence proof (data survives `docker compose down` / `up`)
- [x] Dockerfile for the Node app
- [x] Node app added to `docker-compose.yml`
- [x] `docker compose up` starts both app + database
- [x] Redis added to `docker-compose.yml`
- [x] App pings Redis (`GET /health`)
- [x] One index added (`idx_tasks_done`), with `EXPLAIN ANALYZE` before/after proof
- [x] README updated
- [x] Commit and push `postgres-docker` branch

## Conclusion

This project demonstrates how a CRUD REST API and its database can move from local, single-process storage to fully containerized services — PostgreSQL and Express each running in their own Docker container, connected over a shared network, with data persisted in a named volume independent of either container's lifecycle.

The client continues to use the same endpoints throughout; only the storage layer and its deployment model have changed.
