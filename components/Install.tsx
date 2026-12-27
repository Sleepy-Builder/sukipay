"use client";
import { useSyncExternalStore } from "react";
import Modal from "./Modal";

type InstallEvent = Event & { prompt: () => Promise<void> };
let saved: InstallEvent | null = null; // the browser's own "install" pop-up, kept until the button is clicked
let installed = false;
const watchers = new Set<() => void>();
const update = () => watchers.forEach((tell) => tell());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as InstallEvent; update(); });
  window.addEventListener("appinstalled", () => { installed = true; update(); });
}

const watch = (tell: () => void) => { watchers.add(tell); return () => { watchers.delete(tell); }; };
const state = () => (installed || matchMedia("(display-mode: standalone)").matches ? "hidden" : saved ? "ready" : "manual");

/** Android and computers get the real install pop-up. iPhone has none, so we show the steps. */
export default function Install() {
  const now = useSyncExternalStore(watch, state, () => "hidden");
  if (now === "hidden") return null;
  if (now === "ready") return <button className="chip font-bold" onClick={() => { saved?.prompt(); saved = null; update(); }}>Install</button>;
  return (
    <Modal title="Install SukiPay" className="chip font-bold" label="Install">
      <p><b>iPhone:</b> open this page in Safari, tap Share, then Add to Home Screen.</p>
      <p className="mt-3"><b>Android:</b> open this page in Chrome, tap the ⋮ menu, then Install app or Add to Home screen.</p>
    </Modal>
  );
}
