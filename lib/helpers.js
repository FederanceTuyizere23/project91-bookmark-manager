// Shared helpers: validation and JSON formatting.

function cleanTags(value) {
  const list = Array.isArray(value) ? value : String(value || "").split(",");
  const tags = [];
  for (const t of list) {
    const tag = String(t).trim().toLowerCase().slice(0, 24);
    if (tag && !tag.includes(",") && !tags.includes(tag)) tags.push(tag);
  }
  return tags.slice(0, 8).join(",");
}

// Returns { data } when valid, or { error } with a message for the user.
function validate(body) {
  const input = body && typeof body === "object" ? body : {};
  const title = String(input.title || "").trim();
  const description = String(input.description || "").trim();
  const url = String(input.url || "").trim();
  if (!title) return { error: "Title is required." };
  if (title.length > 100) return { error: "Title must be 100 characters or fewer." };
  if (description.length > 280) return { error: "Description must be 280 characters or fewer." };
  if (!/^https?:\/\/\S+\.\S+/.test(url)) {
    return { error: "Enter a full web address starting with http:// or https://" };
  }
  return { data: { title, description, url, tags: cleanTags(input.tags) } };
}

function toJson(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    url: row.url,
    tags: row.tags ? row.tags.split(",").filter(Boolean) : [],
    pinned: Boolean(row.pinned),
    archived: Boolean(row.archived),
    view_count: Number(row.view_count) || 0,
    last_visited: row.last_visited || null,
    created_at: row.created_at,
  };
}

function readBody(req) {
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body || {};
}

module.exports = { validate, toJson, readBody };
