// GET  /api/bookmarks          -> list, search and filter
// POST /api/bookmarks          -> create
const { query } = require("../../lib/db");
const { validate, toJson, readBody } = require("../../lib/helpers");

const escapeLike = (s) => s.replace(/[\\%_]/g, "\\$&");

module.exports = async (req, res) => {
  try {
    if (req.method === "GET") {
      const q = String(req.query.q || "").trim().toLowerCase();
      const tag = String(req.query.tag || "").trim().toLowerCase();
      const favorite = req.query.favorite === "1";

      let sql = "SELECT * FROM bookmarks WHERE TRUE";
      const args = [];
      if (q) {
        args.push(`%${escapeLike(q)}%`);
        sql += ` AND (LOWER(title) LIKE $${args.length} OR LOWER(url) LIKE $${args.length})`;
      }
      if (tag) {
        args.push(`%,${escapeLike(tag)},%`);
        sql += ` AND (',' || tags || ',') LIKE $${args.length}`;
      }
      if (favorite) sql += " AND favorite = TRUE";
      sql += " ORDER BY id DESC";

      const result = await query(sql, args);
      return res.status(200).json(result.rows.map(toJson));
    }

    if (req.method === "POST") {
      const body = readBody(req);
      if (body === null) return res.status(400).json({ error: "Invalid JSON." });
      const { data, error } = validate(body);
      if (error) return res.status(400).json({ error });
      const result = await query(
        "INSERT INTO bookmarks (title, url, tags, favorite) VALUES ($1, $2, $3, $4) RETURNING *",
        [data.title, data.url, data.tags, data.favorite]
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
