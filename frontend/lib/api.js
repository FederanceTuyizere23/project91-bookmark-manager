import { supabase } from "./supabase";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(status, data) {
    super((data && data.error) || "Something went wrong.");
    this.status = status;
    this.data = data || {};
  }
}

// Calls the Django API and attaches the Supabase login token to the request.
export async function api(path, { method = "GET", body } = {}) {
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (!session) {
    window.location.href = "/login";
    throw new ApiError(401, { error: "Please log in first." });
  }

  let res;
  try {
    res = await fetch(API + "/api" + path, {
      method,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, { error: "Cannot reach the server. Check that the Django server is running." });
  }

  let json = null;
  try {
    json = await res.json();
  } catch {}

  if (res.status === 401) {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }
  if (!res.ok) throw new ApiError(res.status, json);
  return json;
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
