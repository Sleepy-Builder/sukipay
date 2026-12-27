"use client";
import { useRef } from "react";
import Icon from "./Icon";

type Props = { title: string; className?: string; label: React.ReactNode; children: React.ReactNode };

export default function Modal({ title, className = "btn", label, children }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button onClick={() => box.current?.showModal()} className={className} aria-label={title}>{label}</button>
      <dialog ref={box} className="modal">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={() => box.current?.close()} className="round" aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </dialog>
    </>
  );
}
