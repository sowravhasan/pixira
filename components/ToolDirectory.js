"use client";
import { useEffect, useMemo, useState } from "react";

export default function ToolDirectory({ tools }) {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState([]);
  const [favorites, setFavorites] = useState([]);
  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem("pixira-recent") || "[]"));
      setFavorites(JSON.parse(localStorage.getItem("pixira-favorites") || "[]"));
    } catch {}
  }, []);
  function toggleFavorite(path) {
    const next = favorites.includes(path) ? favorites.filter(p => p !== path) : [...favorites, path];
    setFavorites(next);
    try { localStorage.setItem("pixira-favorites", JSON.stringify(next)); } catch {}
  }
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? tools.filter(t => (t.title + " " + t.text + " " + t.group).toLowerCase().includes(q)) : tools;
  }, [query, tools]);
  const byPath = Object.fromEntries(tools.map(t => [t.path, t]));
  const card = (t) => (
    <span key={t.path} className="tool-card-wrap">
      <a className="tool-card" href={t.path}><strong>{t.title}</strong><p>{t.text}</p><span aria-hidden="true">→</span></a>
      <button type="button" className={favorites.includes(t.path) ? "fav-btn active" : "fav-btn"}
        aria-label={favorites.includes(t.path) ? `Unpin ${t.title}` : `Pin ${t.title} as favorite`}
        onClick={() => toggleFavorite(t.path)}>{favorites.includes(t.path) ? "★" : "☆"}</button>
    </span>);
  const groups = [...new Set(filtered.map(t => t.group))];
  return <div>
    <label htmlFor="toolSearch">Search tools</label>
    <input id="toolSearch" type="search" value={query} onChange={e => setQuery(e.target.value)}
      placeholder="Try: passport, pdf, compress, background…" autoComplete="off" />
    {favorites.length > 0 && !query && <><h2>★ Favorites</h2><div className="tool-grid">{favorites.map(p => byPath[p]).filter(Boolean).map(card)}</div></>}
    {recent.length > 0 && !query && <><h2>Recently used</h2><div className="tool-grid">{recent.map(p => byPath[p]).filter(Boolean).map(card)}</div></>}
    {groups.map(group => <span key={group}><h2>{group}</h2>
      <div className="tool-grid">{filtered.filter(t => t.group === group).map(card)}</div></span>)}
    {filtered.length === 0 && <p className="notice">No tool matches “{query}”. Try a format name like PDF, JPG or HEIC.</p>}
  </div>;
}
