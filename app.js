const express = require("express");

const app = express();

app.use(express.json());

// Task routes
const taskRoutes = require("./routes/tasks");
app.use("/", taskRoutes);

// Health routes (pings Postgres + Redis)
const healthRoutes = require("./routes/health");
app.use("/", healthRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Todo API is running"
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});