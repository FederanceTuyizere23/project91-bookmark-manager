"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, formatDate } from "../../../lib/api";

const PAGE_SIZE = 6;

export default function BookmarksPage() {
  const [folders, setFolders] = useState([]);
  const [folderId, setFolderId] = useState(null);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("-created");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [tick, setTick] = useState(0); // bump to retry

  // folder list for the sidebar
  useEffect(() => {
    api("/folders").then(setFolders).catch(() => {});
  }, []);

  // wait a moment after typing before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // bookmark list
  useEffect(() => {
    let alive = true;
    setStatus("loading");
    const params = new URLSearchParams({ sort, page, page_size: PAGE_SIZE });
    if (q) params.set("q", q);
    if (folderId) params.set("folder", folderId);
    api("/bookmarks?" + params)
      .then((result) => {
        if (!alive) return;
        setData(result);
        setStatus("ready");
      })
      .catch((e) => {
        if (!alive) return;
        setError(e.message);
        setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, [folderId, q, sort, page, tick]);

  const total = folders.reduce((sum, f) => sum + f.count, 0);
  const pick = (id) => {
    setFolderId(id);
    setPage(1);
  };

  return (
    <div className="layout">
      <aside className="card side" aria-label="Folders">
        <h2>Folders</h2>
        <button className={"folder" + (folderId === null ? " on" : "")} onClick={() => pick(null)}>
          <span>All bookmarks</span><span className="count">{total}</span>
        </button>
        {folders.map((f) => (
          <button key={f.id} className={"folder" + (folderId === f.id ? " on" : "")} onClick={() => pick(f.id)}>
            <span>{f.name}</span><span className="count">{f.count}</span>
          </button>
        ))}
      </aside>

      <section>
        <div className="toolbar">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or address" aria-label="Search bookmarks" />
          <label>
            Sort by{" "}
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="-created">Newest first</option>
              <option value="created">Oldest first</option>
              <option value="title">Title A to Z</option>
              <option value="-title">Title Z to A</option>
            </select>
          </label>
          <Link href="/bookmarks/new" className="btn primary">+ Add bookmark</Link>
        </div>

        {status === "loading" && <p className="center" role="status">Loading bookmarks…</p>}

        {status === "error" && (
          <div className="card state">
            <p className="error" role="alert">{error}</p>
            <button className="btn" onClick={() => setTick((t) => t + 1)}>Try again</button>
          </div>
        )}

        {status === "ready" && data.results.length === 0 && (
          <div className="card state">
            <p>{q || folderId ? "No bookmarks match your search or folder." : "You have no bookmarks yet."}</p>
            <Link href="/bookmarks/new" className="btn primary">Add your first bookmark</Link>
          </div>
        )}

        {status === "ready" && data.results.length > 0 && (
          <>
            <ul className="list">
              {data.results.map((b) => (
                <li key={b.id} className="card item">
                  <Link href={`/bookmarks/${b.id}`} className="title">{b.title}</Link>
                  <div className="muted url">{b.url}</div>
                  <div className="meta"><span className="chip">{b.folder}</span><span className="muted">Added {formatDate(b.created_at)}</span></div>
                </li>
              ))}
            </ul>
            <div className="pager">
              <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {data.page} of {data.total_pages} ({data.count} bookmarks)</span>
              <button className="btn" disabled={page >= data.total_pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
