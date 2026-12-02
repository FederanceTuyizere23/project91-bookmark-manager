// Shared helpers: validation and JSON formatting.

function cleanTags(value) {
  const list = Array.isArray(value) ? value : String(value || "").split(",");
  const tags = [];
  for (const t of list) {
    const tag = String(t).trim().toLowerCase();
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags.join(",");
}

// Returns { data } when valid, or { error } with a message for the user.
function validate(body) {
  const data = body && typeof body === "object" ? body : {};
  const title = String(data.title || "").trim();
  const url = String(data.url || "").trim();
  if (!title) return { error: "Title is required." };
  if (title.length > 150) return { error: "Title must be 150 characters or fewer." };
  if (!/^https?:\/\/\S+\.\S+/.test(url)) {
    return { error: "Enter a full web address starting with http:// or https://" };
  }
  return { data: { title, url, tags: cleanTags(data.tags), favorite: Boolean(data.favorite) } };
}

function toJson(row) {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    tags: row.tags ? row.tags.split(",").filter(Boolean) : [],
    favorite: Boolean(row.favorite),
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
