"use client";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/analytics/bookmarks-per-folder").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="card state"><p className="error" role="alert">{error}</p></div>;
  if (!data) return <p className="center" role="status">Loading…</p>;
  const max = Math.max(1, ...data.folders.map((f) => f.count));

  return (
    <div className="narrow">
      <h1>Bookmarks per folder</h1>
      <p className="muted">You have {data.total_bookmarks} bookmarks in total.</p>
      {data.folders.length === 0 && <div className="card state"><p>No folders yet.</p></div>}
      <ul className="bars">
        {data.folders.map((f) => (
          <li key={f.folder_id}>
            <span className="label">{f.folder}</span>
            <span className="bar"><span style={{ width: `${(f.count / max) * 100}%` }} /></span>
            <span className="num">{f.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
