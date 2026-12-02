// PUT    /api/bookmarks/{id}   -> update
// DELETE /api/bookmarks/{id}   -> delete
const { query } = require("../../lib/db");
const { validate, toJson, readBody } = require("../../lib/helpers");

module.exports = async (req, res) => {
  try {
    const id = Number.parseInt(req.query.id, 10);
    if (!Number.isInteger(id)) return res.status(404).json({ error: "Not found." });

    if (req.method === "PUT") {
      const body = readBody(req);
      if (body === null) return res.status(400).json({ error: "Invalid JSON." });
      const { data, error } = validate(body);
      if (error) return res.status(400).json({ error });
      const result = await query(
        "UPDATE bookmarks SET title=$1, url=$2, tags=$3, favorite=$4 WHERE id=$5 RETURNING *",
        [data.title, data.url, data.tags, data.favorite, id]
      );
      if (result.rowCount === 0) return res.status(404).json({ error: "Bookmark not found." });
      return res.status(200).json(toJson(result.rows[0]));
    }

    if (req.method === "DELETE") {
      const result = await query("DELETE FROM bookmarks WHERE id=$1", [id]);
      if (result.rowCount === 0) return res.status(404).json({ error: "Bookmark not found." });
      return res.status(200).json({ deleted: id });
    }

    res.setHeader("Allow", "PUT, DELETE");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error: " + err.message });
  }
};
