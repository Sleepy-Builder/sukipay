"use client";
import { useState } from "react";

type Item = { id: string; text: string; card: React.ReactNode };
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(); // "Peña" matches "pena"

/** Filters the cards while typing. It runs in the browser, so names never go into the link. */
export default function Search({ items }: { items: Item[] }) {
  const [typed, setTyped] = useState("");
  const found = items.filter((i) => plain(i.text).includes(plain(typed.trim())));
  return (
    <>
      <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search name or phone" aria-label="Search customers" className="field mb-4" />
      <div className="grid gap-3 sm:grid-cols-2">{found.map((i) => <div key={i.id}>{i.card}</div>)}</div>
      {!found.length && <p className="card muted" role="status">No customer found for &quot;{typed}&quot;.</p>}
    </>
  );
}
