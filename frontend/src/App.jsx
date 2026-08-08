import React from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { palette } from "./theme.js";
import AuthScreen from "./screens/AuthScreen.jsx";
import KutumbApp from "./KutumbApp.jsx";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    const c = palette.light;
    return (
      <div style={{ background: c.bg, minHeight: "100vh" }} className="flex items-center justify-center">
        <p className="text-sm font-medium" style={{ color: c.inkMuted }}>Loading Kutumb…</p>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  return <KutumbApp />;
}
