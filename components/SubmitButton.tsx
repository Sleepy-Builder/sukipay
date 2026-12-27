"use client";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

/** Form button: shows a spinner while saving, then closes the pop-up it is in */
export default function SubmitButton({ children, className = "btn", label }: { children: React.ReactNode; className?: string; label?: string }) {
  const { pending } = useFormStatus();
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!pending) return;
    const box = button.current?.closest("dialog");
    return () => box?.close(); // runs when saving ends
  }, [pending]);
  return (
    <button ref={button} disabled={pending} aria-busy={pending} aria-label={label} title={label} className={className}>
      {pending ? <><span className="spinner" aria-hidden />{!label && "Please wait"}</> : children}
    </button>
  );
}
