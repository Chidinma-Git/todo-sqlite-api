# todo-sqlite-api

# Todo SQLite API

A simple RESTful CRUD API for managing a to-do list using **Node.js, Express.js, and SQLite**.

This project is an extension of the first Todo CRUD API. In the first version, tasks were stored in an in-memory array, which meant all tasks disappeared whenever the server restarted.

In this version, the in-memory array has been replaced with a real **SQLite database**. Tasks are now stored permanently in `tasks.db`, so the data survives server restarts.
---

## Assignment
**W3 · A1 — Connecting your CRUD to the Database**

## Project Goal
The goal of this project is to demonstrate how a REST API can use a real database for persistent data storage. Replace the in-memory task storage from Assignment 1 with a real SQLite database while keeping the same CRUD API endpoints.

The API supports the four CRUD operations:
- Create tasks
- Read tasks
- Update tasks
- Delete tasks
The main difference is that tasks are now stored in a persistent database.
The API endpoints remain the same while the storage implementation has been changed from an in-memory array to SQLite.
---

## Project Architecture
The application follows this basic architecture now:

```text
Client
   |
   v
Express REST API
   |
   v
SQLite Database
   |
   v
tasks.db

Previously, worked like this:
Client
   |
   v
Express REST API
   |
   v
In-memory Array

The API endpoints remain the same while the storage layer has changed.

## Technologies Used
- Node.js — JavaScript runtime
- Express.js — Web framework for building the REST API
- SQLite — Lightweight relational database
- better-sqlite3 — SQLite library for Node.js
- Nodemon — Automatically restarts the server during development
- Git — Version control
- GitHub — Code hosting and project publishing
- DB Browser for SQLite — Used to view and interact with the database

## Features
The API supports complete CRUD functionality.

- Create
Create a new task using: POST /tasks

- Read
Get all tasks: GET /tasks

- Get one task:
GET /tasks/:id

- Update
Update an existing task: PUT /tasks/:id

- Delete
Delete a task: DELETE /tasks/:id

Database:- The project uses SQLite because it is lightweight and does not require a separate database server.
The database is stored locally in: tasks.db

## Database Schema
The database contains a table called: tasks

The table has the following columns:
| Column | Type    | Description                       |
| ------ | ------- | --------------------------------- |
| id     | INTEGER | Unique identifier task ID         |
| title  | TEXT    | Task title                        |
| done   | BOOLEAN | Task completion status indicator  |
The id column is the primary key and is automatically incremented.

The done column uses:
0 = Not completed
1 = Completed
The database and table are automatically created when the application starts if they do not already exist.

Three example tasks are added when the task table is empty.
## Example Tasks
When the database is empty, the application creates three example tasks:
- Learn Express
- Learn SQLite
- Build CRUD API

These example tasks are inserted only when the task table is empty.
This allows a new user to start the application and immediately have sample data available.

## Project Structure
todo-sqlite-api/
│
├── app.js
│
├── db.js
│
├── routes/
│   └── tasks.js
│
├── images/
│      ├── database-screenshot1.png
│      └── database-screenshot2.png
│
├── README.md
│
├── package.json
│
├── package-lock.json
│
├── .gitignore
│
└── tasks.db
tasks.db is created automatically when the application runs. It does not need to be created manually.

# Installation
- Clone the repository:- git clone https://github.com/Chidinma-Git/todo-sqlite-api.git

- Project directory:- cd todo-sqlite-api

#Install dependencies:
npm install

#start development server:
npm run dev

API runs on:- http://localhost:3000

API Endpoints
get all tasks:  GET /tasks 
url:- http://localhost:3000/tasks
Response:
[
  {
    "id": 1,
    "title": "Learn Express",
    "done": 0
  },
  {
    "id": 2,
    "title": "Learn SQLite",
    "done": 0
  },
  {
    "id": 3,
    "title": "Build CRUD API",
    "done": 0
  }
]
Status code: 200 OK

Get one task:   GET /tasks/:id
url:- http://localhost:3000/tasks/1
Response:
{
  "id": 1,
  "title": "Learn Express",
  "done": 0
}
status code: 200 OK

Get a Task That Does Not Exist:     GET /tasks/999
Response:
{
  "error": "Task not found"
}
Status Code: 404 Not Found

Create a task:  POST /tasks
URL:- http://localhost:3000/tasks
Request body:
{
  "title": "Learn SQL"
}

Successful response:

{
  "id": 4,
  "title": "Learn SQL",
  "done": 0
}
Status: 201 Created

Create a Task Without a Title
The API validates incoming requests.

Request Body
{}
Response
{
  "error": "Title is required"
}
Status Code: 400 Bad Request

Update a task:  PUT /tasks/:id
url:- http://localhost:3000/tasks/1
Request body:
{
  "title": "Learn Advanced SQLite",
  "done": true
}
Response:
{
  "id": 1,
  "title": "Learn Advanced SQLite",
  "done": 1
}
Status Code: 200 OK

Update a Task That Does Not Exist:  PUT /tasks/999
Request Body
{
  "title": "Learn SQL",
  "done": false
}
Response
{
  "error": "Task not found"
}
Status Code: 404 Not Found

Delete a task:  DELETE /tasks/:id
url:- http://localhost:3000/tasks/4
Response
{
  "message": "Task deleted"
}
Status Code: 200 OK

Delete a Task That Does Not Exist:  DELETE /tasks/999
Response
{
  "error": "Task not found"
}
Status Code: 404 Not Found

CRUD Summary
| Operation | HTTP Method | Endpoint     | Status |
| --------- | ----------- | ------------ | ------ |
| Create    | POST        | `/tasks`     | 201    |
| Read all  | GET         | `/tasks`     | 200    |
| Read one  | GET         | `/tasks/:id` | 200    |
| Update    | PUT         | `/tasks/:id` | 200    |
| Delete    | DELETE      | `/tasks/:id` | 200    |

## SQL Queries Practiced
During this assignment, I used DB Browser for SQLite to practice SQL directly against the database.
1. List Every Task
SELECT * FROM tasks;
This returns all records from the tasks table.

2. Show Only Completed Tasks
SELECT * FROM tasks WHERE done = 1;
This returns only tasks that have been completed.

3. Count All Tasks
SELECT COUNT(*) FROM tasks;
This counts the number of tasks currently stored in the database.

4. Mark Every Task as Completed
UPDATE tasks SET done = 1;
This changes every task's done value to 1.

5. Delete All Completed Tasks
DELETE FROM tasks WHERE done = 1;
This removes every task where done is 1.

## Database Screenshot
![SQLite Database](images/database-screenshot.png)
The database was opened and inspected using DB Browser for SQLite. The screenshot below shows the tasks table and its stored data.

## Data Persistence
One of the main goals of this assignment was to demonstrate persistence.
In the previous version of the Todo API, tasks were stored in an array:

Client
   ↓
API
   ↓
In-memory array

When the server stopped, the tasks disappeared.

In this version:
Client
   ↓
API
   ↓
SQLite
   ↓
tasks.db
Tasks are stored in the SQLite database.
Therefore, when the server is restarted, previously created tasks remain available.

## Automatic Database Creation
The application automatically:
1. Creates tasks.db if it does not exist.
2. Creates the tasks table if it does not exist.
3. Inserts three example tasks when the table is empty.
This means a new developer does not need to manually create the database before running the application.

Simply run:
npm install
npm run dev
and the application will create the required database automatically.

# Error Handling
The API handles invalid requests and unknown task IDs.
400 Bad Request: Returned when a required title is missing.
{
  "error": "Title is required"
}
404 Not Found: Returned when a requested task does not exist.
{
  "error": "Task not found"
}
Testing: The API was tested using HTTP requests against the local server.
The following operations were tested:
- GET all tasks
- GET a single task
- GET an unknown task
- POST a new task
- POST without a title
- PUT an existing task
- PUT an unknown task
- DELETE an existing task
- DELETE an unknown task
- Restarting the server and confirming data persistence
The SQLite database was also tested directly using DB Browser for SQLite.

## Learning Outcomes
Through this project, I learned how to:
- Connect a Node.js application to SQLite.
- Use better-sqlite3 to interact with a database.
- Create database tables automatically.
- Insert records using SQL.
- Retrieve records using SQL.
- Update records using SQL.
- Delete records using SQL.
- Handle database errors and missing records.
- Implement persistent data storage.
- Understand the separation between an API layer and a database layer.
- Use DB Browser for SQLite to inspect a database.
- Test SQL queries manually.
- Use Git for version control.
- Publish a backend project to GitHub.

## API and Database Relationship
The API does not need to know how the client stores or displays data. The client communicates with the API using HTTP requests:
* GET
* POST
* PUT
* DELETE
The API then communicates with SQLite using SQL queries:
- SELECT
- INSERT
- UPDATE
- DELETE
This creates a separation between: API Layer and Data Layer
This separation makes it possible to replace SQLite with another database such as MySQL or PostgreSQL in the future without changing the basic API contract.

## Future Improvements
Possible future improvements include:
* Add Swagger API documentation.
* Add search functionality.
* Add filtering by completion status.
* Add task sorting.
* Add timestamps such as created_at and updated_at.
* Add automated tests.
* Add authentication.
* Deploy the API to a cloud platform.
* Move from SQLite to PostgreSQL for a production environment.

Author: Chidinma Florence Amaobi
Backend Developer

GitHub:https://github.com/Chidinma-Git

## Assignment Status
W3 · A1 — Connecting your CRUD to the Database
Assignment Checklist
- [x] SQLite database created
- [x] `tasks` table created automatically
- [x] Three example tasks added
- [x] GET all tasks
- [x] GET one task
- [x] POST/create task
- [x] PUT/update task
- [x] DELETE task
- [x] 400 validation
- [x] 404 error handling
- [x] Data survives server restarts
- [x] CRUD operations use SQL
- [x] SQL queries practiced manually
- [x] Database inspected with DB Browser for SQLite
- [x] README documentation
- [x] Database screenshot
- [x] Project published to GitHub

## Conclusion
This project demonstrates how a CRUD REST API can move from temporary in-memory storage to persistent database storage without changing the API's basic behavior.
The client continues to use the same endpoints, while SQLite provides permanent storage behind the API.

This demonstrates an important backend development principle:
The API describes what the application does, while the database describes where the application's data is stored.