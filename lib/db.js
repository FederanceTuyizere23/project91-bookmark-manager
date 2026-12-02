// Database connection (PostgreSQL). Vercel + Neon provide DATABASE_URL automatically.
const { Pool } = require("pg");

let pool;
let ready;

function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Connect a Postgres database in the Vercel Storage tab.");
    }
    pool = new Pool({ connectionString, max: 1 });
  }
  return pool;
}

// Creates the table the first time a function runs, then runs the query.
async function query(text, params) {
  const p = getPool();
  if (!ready) {
    ready = p
      .query(
        `CREATE TABLE IF NOT EXISTS bookmarks (
           id SERIAL PRIMARY KEY,
           title TEXT NOT NULL,
           url TEXT NOT NULL,
           tags TEXT NOT NULL DEFAULT '',
           favorite BOOLEAN NOT NULL DEFAULT FALSE,
           created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
         )`
      )
      .catch((err) => {
        ready = null;
        throw err;
      });
  }
  await ready;
  return p.query(text, params);
}

module.exports = { query };
