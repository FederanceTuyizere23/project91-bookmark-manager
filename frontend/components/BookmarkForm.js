"use client";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

// Used by both the "Add bookmark" page and the "Edit" box on the detail page.
// The URL box is deliberately a plain text box with no browser checking:
// the Django server is the one that decides if a link is valid.
export default function BookmarkForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [folders, setFolders] = useState([]);
  const [title, setTitle] = useState(initial?.title || "");
  const [url, setUrl] = useState(initial?.url || "");
  const [folderId, setFolderId] = useState(initial?.folder_id ? String(initial.folder_id) : "");
  const [newFolder, setNewFolder] = useState("");
  const [error, setError] = useState(null); // { message, field }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/folders")
      .then((list) => {
        setFolders(list);
        if (!initial && list.length) setFolderId(String(list[0].id));
      })
      .catch((e) => setError({ message: e.message }));
  }, [initial]);

  async function createFolder() {
    setError(null);
    try {
      const folder = await api("/folders", { method: "POST", body: { name: newFolder } });
      setFolders((f) => [...f, folder]);
      setFolderId(String(folder.id));
      setNewFolder("");
    } catch (e) {
      setError({ message: e.message, field: "name" });
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSubmit({ title, url, folder_id: folderId });
    } catch (err) {
      setError({ message: err.message, field: err.data?.field });
    } finally {
      setBusy(false);
    }
  }

  const fieldError = (name) =>
    error && error.field === name ? <span className="error" role="alert">{error.message}</span> : null;

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <label className="field">
        Title
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        {fieldError("title")}
      </label>
      <label className="field">
        Web address (URL)
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />
        {fieldError("url")}
      </label>
      <label className="field">
        Folder
        <select value={folderId} onChange={(e) => setFolderId(e.target.value)}>
          {folders.length === 0 && <option value="">No folders yet. Create one below.</option>}
          {folders.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
        {fieldError("folder_id")}
      </label>
      <div className="field">
        <span>Or create a new folder</span>
        <div className="row">
          <input type="text" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder="Folder name" aria-label="New folder name" />
          <button type="button" className="btn" onClick={createFolder} disabled={!newFolder.trim()}>Create folder</button>
        </div>
        {fieldError("name")}
      </div>
      {error && !error.field && <p className="error" role="alert">{error.message}</p>}
      <div className="row">
        <button className="btn primary" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
