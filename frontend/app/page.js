"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/bookmarks");
  }, [router]);
  return <p className="center">Loading…</p>;
}
