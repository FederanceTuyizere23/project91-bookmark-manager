// GET  /api/bookmarks   -> list (+ tag counts). Query: archived, q, tags, sort
// POST /api/bookmarks   -> create
const { query } = require("../../lib/db");
const { validate, toJson, readBody } = require("../../lib/helpers");

const escapeLike = (s) => s.replace(/[\\%_]/g, "\\$&");

const SORTS = {
  recent: "created_at DESC, id DESC",
  visited: "COALESCE(last_visited, TIMESTAMPTZ '1970-01-01') DESC, id DESC",
  most: "view_count DESC, id DESC",
};

module.exports = async (req, res) => {
  try {
    if (req.method === "GET") {
      const archived = req.query.archived === "1";
      const q = String(req.query.q || "").trim().toLowerCase();
      const tags = String(req.query.tags || "")
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      const order = SORTS[req.query.sort] || SORTS.recent;

      const args = [archived];
      let sql = "SELECT * FROM bookmarks WHERE archived = $1";
      if (q) {
        args.push(`%${escapeLike(q)}%`);
        sql += ` AND (LOWER(title) LIKE $${args.length} OR LOWER(description) LIKE $${args.length})`;
      }
      if (tags.length) {
        const parts = tags.map((t) => {
          args.push(`%,${escapeLike(t)},%`);
          return `(',' || tags || ',') LIKE $${args.length}`;
        });
        sql += ` AND (${parts.join(" OR ")})`;
      }
      sql += ` ORDER BY pinned DESC, ${order}`;
      const list = await query(sql, args);

      // Tag counts for the sidebar (all bookmarks in this view, ignoring search/filters)
      const all = await query("SELECT tags FROM bookmarks WHERE archived = $1", [archived]);
      const counts = {};
      for (const row of all.rows) {
        for (const t of String(row.tags || "").split(",").filter(Boolean)) counts[t] = (counts[t] || 0) + 1;
      }
      const tagList = Object.keys(counts)
        .sort()
        .map((tag) => ({ tag, count: counts[tag] }));

      return res.status(200).json({ bookmarks: list.rows.map(toJson), tags: tagList });
    }

    if (req.method === "POST") {
      const body = readBody(req);
      if (body === null) return res.status(400).json({ error: "Invalid JSON." });
      const { data, error } = validate(body);
      if (error) return res.status(400).json({ error });
      const result = await query(
        "INSERT INTO bookmarks (title, description, url, tags) VALUES ($1, $2, $3, $4) RETURNING *",
        [data.title, data.description, data.url, data.tags]
      );
      return res.status(201).json(toJson(result.rows[0]));
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error: " + err.message });
  }
};
