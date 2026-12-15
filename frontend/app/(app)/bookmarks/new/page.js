"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BookmarkForm from "../../../../components/BookmarkForm";
import { api } from "../../../../lib/api";

export default function NewBookmarkPage() {
  const router = useRouter();

  async function create(values) {
    const created = await api("/bookmarks", { method: "POST", body: values });
    router.push(`/bookmarks/${created.id}`);
  }

  return (
    <div className="narrow">
      <p><Link href="/bookmarks">← Back to bookmarks</Link></p>
      <h1>Add a bookmark</h1>
      <BookmarkForm submitLabel="Save bookmark" onSubmit={create} />
    </div>
  );
}
