"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import BookmarkForm from "../../../../components/BookmarkForm";
import { api, formatDate } from "../../../../lib/api";

export default function BookmarkDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [bookmark, setBookmark] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | missing | error
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let alive = true;
    api(`/bookmarks/${id}`)
      .then((b) => {
        if (!alive) return;
        setBookmark(b);
        setStatus("ready");
      })
      .catch((e) => {
        if (!alive) return;
        if (e.status === 404) setStatus("missing");
        else {
          setError(e.message);
          setStatus("error");
        }
      });
    return () => {
      alive = false;
    };
  }, [id]);

  async function save(values) {
    const updated = await api(`/bookmarks/${id}`, { method: "PATCH", body: values });
    setBookmark(updated);
    setEditing(false);
  }

  async function remove() {
    if (!confirm(`Delete "${bookmark.title}"?`)) return;
    try {
      await api(`/bookmarks/${id}`, { method: "DELETE" });
      router.replace("/bookmarks");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="narrow">
      <p><Link href="/bookmarks">← Back to bookmarks</Link></p>
      {status === "loading" && <p className="center" role="status">Loading…</p>}
      {status === "missing" && (
        <div className="card state">
          <h1>Bookmark not found</h1>
          <p className="muted">It may have been deleted, or it is not yours.</p>
          <Link href="/bookmarks" className="btn primary">Go to my bookmarks</Link>
        </div>
      )}
      {status === "error" && <div className="card state"><p className="error" role="alert">{error}</p></div>}
      {status === "ready" && !editing && (
        <div className="card detail">
          <h1>{bookmark.title}</h1>
          <p><a href={bookmark.url} target="_blank" rel="noopener noreferrer">{bookmark.url}</a></p>
          <p><span className="chip">{bookmark.folder}</span> <span className="muted">Added {formatDate(bookmark.created_at)}</span></p>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            <a className="btn primary" href={bookmark.url} target="_blank" rel="noopener noreferrer">Open site</a>
            <button className="btn" onClick={() => setEditing(true)}>Edit</button>
            <button className="btn danger" onClick={remove}>Delete</button>
          </div>
        </div>
      )}
      {status === "ready" && editing && (
        <>
          <h1>Edit bookmark</h1>
          <BookmarkForm initial={bookmark} submitLabel="Save changes" onSubmit={save} onCancel={() => setEditing(false)} />
        </>
      )}
    </div>
  );
}
