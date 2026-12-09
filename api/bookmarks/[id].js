// PUT    /api/bookmarks/{id}  -> edit title, description, url, tags
// PATCH  /api/bookmarks/{id}  -> pin / unpin, archive / restore, record a visit
// DELETE /api/bookmarks/{id}  -> delete permanently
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
        "UPDATE bookmarks SET title=$1, description=$2, url=$3, tags=$4 WHERE id=$5 RETURNING *",
        [data.title, data.description, data.url, data.tags, id]
      );
      if (result.rowCount === 0) return res.status(404).json({ error: "Bookmark not found." });
      return res.status(200).json(toJson(result.rows[0]));
    }

    if (req.method === "PATCH") {
      const body = readBody(req);
      if (body === null) return res.status(400).json({ error: "Invalid JSON." });
      const sets = [];
      const args = [];
      if (typeof body.pinned === "boolean") {
        args.push(body.pinned);
        sets.push(`pinned = $${args.length}`);
      }
      if (typeof body.archived === "boolean") {
        args.push(body.archived);
        sets.push(`archived = $${args.length}`);
        if (body.archived) sets.push("pinned = FALSE");
      }
      if (body.visit === true) {
        sets.push("view_count = view_count + 1", "last_visited = NOW()");
      }
      if (!sets.length) return res.status(400).json({ error: "Nothing to update." });
      args.push(id);
      const result = await query(`UPDATE bookmarks SET ${sets.join(", ")} WHERE id = $${args.length} RETURNING *`, args);
      if (result.rowCount === 0) return res.status(404).json({ error: "Bookmark not found." });
      return res.status(200).json(toJson(result.rows[0]));
    }

    if (req.method === "DELETE") {
      const result = await query("DELETE FROM bookmarks WHERE id=$1", [id]);
      if (result.rowCount === 0) return res.status(404).json({ error: "Bookmark not found." });
      return res.status(200).json({ deleted: id });
    }

    res.setHeader("Allow", "PUT, PATCH, DELETE");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error: " + err.message });
  }
};
