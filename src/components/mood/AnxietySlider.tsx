"use client";

import { useId } from "react";
import { anxietyDescriptor } from "@/lib/catalog";
import { cx } from "@/lib/cx";

interface AnxietySliderProps {
  value: number | null;
  onChange: (value: number) => void;
}

/** Escala 0–10. Empieza sin valor para no sugerir ninguna respuesta. */
export function AnxietySlider({ value, onChange }: AnxietySliderProps) {
  const id = useId();
  const shown = value ?? 5;
  const untouched = value === null;

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-medium text-night">
          Nivel de ansiedad
        </label>
        <p aria-hidden className="text-right">
          <span className={cx("text-3xl font-semibold tabular-nums", untouched ? "text-beige-300" : "text-night")}>
            {untouched ? "–" : value}
          </span>
          <span className="text-sm text-ink-soft">/10</span>
        </p>
      </div>
      <p className="mt-1 min-h-5 text-sm text-ink" aria-live="polite">
        {untouched ? "Toca o desliza la barra." : anxietyDescriptor(shown)}
      </p>
      <input
        id={id}
        type="range"
        min={0}
        max={10}
        step={1}
        value={shown}
        aria-valuetext={untouched ? "Sin indicar" : `${shown} de 10: ${anxietyDescriptor(shown)}`}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={(e) => onChange(Number(e.currentTarget.value))}
        onKeyDown={(e) => {
          if (untouched && (e.key === "Enter" || e.key === " ")) onChange(shown);
        }}
        className={cx(
          "pausa-range mt-4 h-10 w-full cursor-pointer appearance-none bg-transparent",
          untouched && "pausa-range-untouched",
        )}
      />
      <div className="mt-1 flex justify-between text-xs text-ink-soft">
        <span>0 · Muy tranquila</span>
        <span>10 · Ansiedad muy intensa</span>
      </div>
    </div>
  );
}
