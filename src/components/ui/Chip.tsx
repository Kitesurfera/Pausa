"use client";

import { Check } from "lucide-react";
import { cx } from "@/lib/cx";

interface ChipProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
  tone?: "teal" | "lavender" | "sage";
  disabled?: boolean;
}

const tones = {
  teal: "border-teal-600 bg-teal-50 text-teal-800",
  lavender: "border-lavender-500 bg-lavender-50 text-lavender-700",
  sage: "border-sage-500 bg-sage-50 text-sage-700",
};

export function Chip({ label, selected, onToggle, tone = "teal", disabled }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      disabled={disabled}
      className={cx(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-[15px] transition-colors duration-200 disabled:opacity-40",
        selected ? tones[tone] : "border-beige-200 bg-white text-ink hover:border-beige-300",
      )}
    >
      {selected && <Check aria-hidden className="size-4" strokeWidth={2.25} />}
      {label}
    </button>
  );
}

interface ChipGroupProps<T extends string> {
  options: { id: T; label: string }[];
  value: T[];
  onChange: (next: T[]) => void;
  tone?: ChipProps["tone"];
  /** Opción que excluye a las demás (p. ej. «Ninguna»). */
  exclusive?: T;
  label: string;
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  tone,
  exclusive,
  label,
}: ChipGroupProps<T>) {
  const toggle = (id: T) => {
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id));
    } else if (exclusive && id === exclusive) {
      onChange([id]);
    } else {
      onChange([...value.filter((v) => v !== exclusive), id]);
    }
  };
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Chip
          key={option.id}
          label={option.label}
          selected={value.includes(option.id)}
          onToggle={() => toggle(option.id)}
          tone={tone}
        />
      ))}
    </div>
  );
}
