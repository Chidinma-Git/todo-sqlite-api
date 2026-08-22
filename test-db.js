const pool = require("./config/database");

async function testConnection() {
  try {
    const result = await pool.query("SELECT NOW()");

    console.log("PostgreSQL connected successfully!");
    console.log(result.rows[0]);

    await pool.end();
  } catch (error) {
    console.error("PostgreSQL connection failed:");
    console.error(error.message);
  }
}

testConnection();