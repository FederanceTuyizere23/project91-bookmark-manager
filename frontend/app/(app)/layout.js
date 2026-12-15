"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { api } from "../../lib/api";

export default function AppLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return router.replace("/login");
      try {
        const info = await api("/me"); // Django checks the token and tells us our role
        if (alive) setMe(info);
      } catch (e) {
        if (alive) setProblem(e.message);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (problem) {
    return (
      <div className="login-wrap">
        <div className="card login">
          <h1>Cannot continue</h1>
          <p className="error">{problem}</p>
          <button className="btn" onClick={logout}>Back to login</button>
        </div>
      </div>
    );
  }
  if (!me) return <p className="center">Checking your login…</p>;

  const links = [
    ["/bookmarks", "My bookmarks"],
    ["/bookmarks/new", "Add bookmark"],
    ["/analytics", "Analytics"],
  ];
  return (
    <>
      <header className="topbar">
        <strong className="brand">Bookmark Manager</strong>
        <nav aria-label="Main menu">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>
          ))}
        </nav>
        <span className="spacer" />
        <span className="who">{me.email} · role: {me.role}</span>
        <button className="btn" onClick={logout}>Log out</button>
      </header>
      <main className="container">{children}</main>
    </>
  );
}
