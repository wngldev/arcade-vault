"use client";

import { useState, useEffect } from "react";
import { Route } from "@/lib/data";
import Nav from "@/components/Nav";
import Library from "@/components/Library";
import GameDetail from "@/components/GameDetail";
import GamePlayer from "@/components/GamePlayer";
import Auth from "@/components/Auth";
import HallOfFame from "@/components/HallOfFame";

interface User {
  name: string;
}

export default function Home() {
  const [route, setRoute] = useState<Route>({ name: "biblioteca" });
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("av_user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
  }, []);

  const navigate = (r: Route) => {
    setRoute(r);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleLogin = (u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem("av_user", JSON.stringify(u));
    else localStorage.removeItem("av_user");
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem("av_user");
  };

  const handleSaveScore = (entry: { game: string; score: number; name: string }) => {
    try {
      const all = JSON.parse(localStorage.getItem("av_scores") || "[]");
      all.push({ ...entry, at: Date.now() });
      localStorage.setItem("av_scores", JSON.stringify(all));
    } catch {}
  };

  let screen: React.ReactNode = null;
  if (route.name === "biblioteca") screen = <Library navigate={navigate} />;
  else if (route.name === "detalle") screen = <GameDetail id={route.id} navigate={navigate} />;
  else if (route.name === "player") screen = <GamePlayer id={route.id} user={user} navigate={navigate} onSaveScore={handleSaveScore} />;
  else if (route.name === "auth") screen = <Auth navigate={navigate} onLogin={handleLogin} />;
  else if (route.name === "salon") screen = <HallOfFame user={user} navigate={navigate} />;

  return (
    <>
      <div className="av-bg" />
      <div className="av-noise" />
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", flex: 1 }}>
        <Nav route={route} navigate={navigate} user={user} onSignOut={handleSignOut} />
        <main className="av-main">{screen}</main>
        <footer
          style={{
            borderTop: "1px solid var(--line)",
            padding: "20px 32px",
            textAlign: "center",
            color: "var(--ink-faint)",
            fontFamily: "var(--mono)",
            fontSize: 11,
            letterSpacing: "0.16em",
          }}
        >
          © 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0
        </footer>
      </div>
    </>
  );
}
