const redis = require("./config/redis");

async function testConnection() {
  try {
    const pong = await redis.ping();

    console.log("Redis connected successfully!");
    console.log(pong);
  } catch (error) {
    console.error("Redis connection failed:");
    console.error(error.message);
  } finally {
    await redis.quit();
  }
}

testConnection();
