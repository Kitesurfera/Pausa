"use client";

import { useState } from "react";
import { useSettings } from "@/hooks/useSettings";
import { cx } from "@/lib/cx";

/** Texto personal que puede difuminarse por privacidad (preferencia en Ajustes). */
export function PrivateText({ children, className }: { children: string; className?: string }) {
  const { blurNotes } = useSettings();
  const [revealed, setRevealed] = useState(false);
  const hidden = blurNotes && !revealed;

  if (!blurNotes) {
    return <p className={cx("whitespace-pre-line", className)}>{children}</p>;
  }

  return (
    <button
      type="button"
      onClick={() => setRevealed((r) => !r)}
      aria-label={hidden ? "Mostrar texto privado" : "Ocultar texto privado"}
      className={cx("block w-full text-left", className)}
    >
      <span
        aria-hidden={hidden}
        className={cx("block whitespace-pre-line transition-[filter] duration-300", hidden && "blur-[6px] select-none")}
      >
        {children}
      </span>
      {hidden && <span className="mt-1 block text-xs font-medium text-teal-700">Toca para ver</span>}
    </button>
  );
}
