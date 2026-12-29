const { Pool } = require("pg");

let pool;

function getPool() {
  if (!process.env.DATABASE_URL) {
    const error = new Error("DATABASE_URL is not configured.");
    error.code = "DATABASE_CONFIG";
    throw error;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on("error", (error) => {
      console.error("Unexpected idle PostgreSQL client error.", {
        name: error.name,
        code: error.code,
      });
    });
  }

  return pool;
}

module.exports = {
  query(text, values) {
    return getPool().query(text, values);
  },
};
