const express = require("express");
const pool = require("../config/database");
const redis = require("../config/redis");

const router = express.Router();

// GET /health
// Pings PostgreSQL and Redis so the app's own dependencies are checkable
router.get("/health", async (req, res) => {
  const status = { postgres: "down", redis: "down" };

  try {
    await pool.query("SELECT 1");
    status.postgres = "up";
  } catch (error) {
    console.error("Postgres health check failed:", error.message);
  }

  try {
    const pong = await redis.ping();
    status.redis = pong === "PONG" ? "up" : "down";
  } catch (error) {
    console.error("Redis health check failed:", error.message);
  }

  const healthy = status.postgres === "up" && status.redis === "up";

  res.status(healthy ? 200 : 503).json(status);
});

module.exports = router;
