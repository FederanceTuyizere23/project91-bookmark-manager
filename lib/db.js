// Database connection (PostgreSQL). Vercel + Neon provide DATABASE_URL automatically.
const { Pool } = require("pg");

let pool;
let ready;

function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Connect a Postgres database in Vercel (Marketplace > Neon).");
    }
    pool = new Pool({ connectionString, max: 1 });
  }
  return pool;
}

// Creates / upgrades the table the first time a function runs, then runs the query.
async function setup(p) {
  await p.query(
    `CREATE TABLE IF NOT EXISTS bookmarks (
       id SERIAL PRIMARY KEY,
       title TEXT NOT NULL,
       url TEXT NOT NULL,
       tags TEXT NOT NULL DEFAULT '',
       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     )`
  );
  // Columns added in version 2 (safe to run every time)
  await p.query("ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT ''");
  await p.query("ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS pinned BOOLEAN NOT NULL DEFAULT FALSE");
  await p.query("ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE");
  await p.query("ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS view_count INTEGER NOT NULL DEFAULT 0");
  await p.query("ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS last_visited TIMESTAMPTZ");
}

async function query(text, params) {
  const p = getPool();
  if (!ready) {
    ready = setup(p).catch((err) => {
      ready = null;
      throw err;
    });
  }
  await ready;
  return p.query(text, params);
}

module.exports = { query };
