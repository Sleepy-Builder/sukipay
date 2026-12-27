import { Suspense } from "react";
import Skeleton from "./Skeleton";

/** Page frame: shows the loading skeleton until the page's data arrives */
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32">
      <Suspense fallback={<Skeleton />}><div className="enter">{children}</div></Suspense>
    </main>
  );
}
