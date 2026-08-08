import React, { useState } from "react";
import { IndianRupee } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { palette } from "../theme.js";

export default function AuthScreen() {
  const c = palette.light;
  const { login, register, error, setError } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [city, setCity] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    if (mode === "login") {
      await login(email, password);
    } else {
      await register({ email, password, familyName, city });
    }
    setSubmitting(false);
  }

  return (
    <div style={{ background: c.bg, minHeight: "100vh" }} className="flex items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-3xl flex items-center justify-center mb-3" style={{ background: c.primary }}>
            <IndianRupee size={26} color="#fff" strokeWidth={2.5} />
          </div>
          <h1 className="text-2xl font-extrabold" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Kutumb</h1>
          <p className="text-xs font-medium mt-0.5" style={{ color: c.inkMuted }}>Family Finance Manager</p>
        </div>

        <div className="rounded-3xl p-5" style={{ background: c.surface, boxShadow: c.shadow, border: `1px solid ${c.border}` }}>
          <div className="flex gap-2 mb-5">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(null); }}
              className="flex-1 py-2 rounded-xl text-xs font-bold"
              style={{ background: mode === "login" ? c.primary : c.surfaceAlt, color: mode === "login" ? "#fff" : c.inkMuted }}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(null); }}
              className="flex-1 py-2 rounded-xl text-xs font-bold"
              style={{ background: mode === "register" ? c.primary : c.surfaceAlt, color: mode === "register" ? "#fff" : c.inkMuted }}
            >
              Create family account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {mode === "register" && (
              <div>
                <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Family name</label>
                <input value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder="e.g. Sharma Family"
                  className="w-full mt-1 px-3 py-2.5 rounded-xl text-sm font-medium outline-none"
                  style={{ background: c.surfaceAlt, color: c.ink }} />
              </div>
            )}
            {mode === "register" && (
              <div>
                <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Bengaluru"
                  className="w-full mt-1 px-3 py-2.5 rounded-xl text-sm font-medium outline-none"
                  style={{ background: c.surfaceAlt, color: c.ink }} />
              </div>
            )}
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@family.com"
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-sm font-medium outline-none"
                style={{ background: c.surfaceAlt, color: c.ink }} />
            </div>
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Password</label>
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-sm font-medium outline-none"
                style={{ background: c.surfaceAlt, color: c.ink }} />
            </div>

            {error && (
              <p className="text-[11px] font-semibold px-3 py-2 rounded-xl" style={{ background: c.dangerSoft, color: c.danger }}>{error}</p>
            )}

            <button type="submit" disabled={submitting}
              className="w-full py-3 rounded-2xl text-sm font-bold text-white mt-1 disabled:opacity-60"
              style={{ background: `linear-gradient(135deg, ${c.accent}, ${c.primary})` }}>
              {submitting ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] mt-4" style={{ color: c.inkMuted }}>
          One login per family — everyone's income, expenses and investments live together, tagged by member.
        </p>
      </div>
    </div>
  );
}
