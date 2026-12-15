"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" or "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/bookmarks");
    });
  }, [router]);

  function switchMode() {
    setMode(signup ? "login" : "signup");
    setError("");
    setNotice("");
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (signup && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    const credentials = { email: email.trim(), password };
    const { data, error } = signup
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials);
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.session) {
      router.replace("/bookmarks");
      return;
    }
    // Sign-up worked but no session yet: the project asks users to confirm their email first.
    setNotice("Account created. Check your email and click the confirmation link, then log in.");
    setMode("login");
    setPassword("");
  }

  return (
    <div className="login-wrap">
      <form className="card login" onSubmit={onSubmit}>
        <h1>Bookmark Manager</h1>
        <p className="muted">
          {signup ? "Create your own account to save and organise your links." : "Log in to see your bookmarks."}
        </p>
        <label className="field">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label className="field">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={signup ? "new-password" : "current-password"}
            required
          />
          {signup && <span className="muted">At least 6 characters.</span>}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="muted" role="status">{notice}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
        </button>
        <button type="button" className="btn" onClick={switchMode}>
          {signup ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </div>
  );
}
