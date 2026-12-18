"use client";

import { cx } from "@/lib/cx";

interface SegmentedControlProps<T extends string | number> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-beige-100 p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cx(
              "h-9 rounded-full px-3 text-sm font-medium transition-all duration-200",
              active ? "bg-white text-night shadow-sm" : "text-ink hover:text-night",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
