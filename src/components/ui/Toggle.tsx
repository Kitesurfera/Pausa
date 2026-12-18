"use client";

import { useId, type ReactNode } from "react";
import { cx } from "@/lib/cx";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

/** Interruptor accesible con etiqueta y descripción. */
export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[15px] font-medium text-night">
          {label}
        </label>
        {description && <p className="mt-0.5 text-sm leading-relaxed text-ink">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 after:absolute after:-inset-2 after:content-[''] disabled:opacity-40",
          checked ? "bg-teal-600" : "bg-beige-200",
        )}
      >
        <span
          aria-hidden
          className={cx(
            "inline-block size-6 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked ? "translate-x-[22px]" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
