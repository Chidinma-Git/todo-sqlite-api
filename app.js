const express = require("express");

const app = express();

app.use(express.json());

// Connect to the SQLite database
require("./db");

// Task routes
const taskRoutes = require("./routes/tasks");
app.use("/", taskRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Todo API is running"
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});