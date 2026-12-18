"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  description?: ReactNode;
}

/** Hoja modal inferior basada en <dialog> (foco atrapado y cierre con Escape). */
export function Sheet({ open, onClose, title, description, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 backdrop:bg-night/30 backdrop:backdrop-blur-[2px] sm:m-auto sm:max-w-md"
    >
      <div className="mx-auto w-full max-w-md animate-fade-up rounded-t-[2rem] bg-cream px-6 pt-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-lift sm:rounded-[2rem]">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-beige-200 sm:hidden" aria-hidden />
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-mt-1 -mr-2 rounded-full p-2 text-ink hover:bg-beige-100"
            aria-label="Cerrar"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {description && <div className="mt-2 text-[15px] leading-relaxed text-ink">{description}</div>}
        <div className="mt-5">{children}</div>
      </div>
    </dialog>
  );
}
