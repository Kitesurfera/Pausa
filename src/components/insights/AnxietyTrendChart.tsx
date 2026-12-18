"use client";

import { useState } from "react";
import { useElementWidth } from "@/hooks/useElementWidth";
import { formatDecimal, type TrendPoint } from "@/lib/insights/stats";
import { DataTable } from "./DataTable";

const HEIGHT = 196;
const PAD = { top: 14, right: 24, bottom: 30, left: 40 };
const LINE = "#279b91";
const GRID = "#ede8df";
const SURFACE = "#ffffff";

/** Nivel medio de ansiedad (0–10) por día o por semana. Una sola serie: sin leyenda. */
export function AnxietyTrendChart({ points, granularity }: { points: TrendPoint[]; granularity: "day" | "week" }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  const w = width ?? 0;
  const plotW = Math.max(0, w - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - (v / 10) * plotH;

  let path = "";
  let broken = true;
  points.forEach((p, i) => {
    if (p.avg === null) {
      broken = true;
      return;
    }
    path += `${broken ? "M" : "L"}${x(i).toFixed(1)},${y(p.avg).toFixed(1)}`;
    broken = false;
  });

  const labelEvery = Math.ceil(points.length / 7);
  const withData = points.map((p, i) => (p.avg !== null ? i : -1)).filter((i) => i >= 0);

  const nearestIndex = (clientX: number, rectLeft: number) => {
    const px = clientX - rectLeft;
    let best = 0;
    let bestDist = Infinity;
    points.forEach((_, i) => {
      const d = Math.abs(x(i) - px);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  };

  const activePoint = active !== null ? points[active] : null;
  const unit = granularity === "day" ? "día" : "semana";

  return (
    <div>
      <div
        ref={ref}
        className="relative touch-pan-y outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-teal-300"
        style={{ height: HEIGHT }}
        tabIndex={0}
        role="group"
        aria-label={`Nivel medio de ansiedad por ${unit}, de 0 a 10. Usa las flechas para recorrer los valores.`}
        onPointerMove={(e) => setActive(nearestIndex(e.clientX, e.currentTarget.getBoundingClientRect().left))}
        onPointerDown={(e) => setActive(nearestIndex(e.clientX, e.currentTarget.getBoundingClientRect().left))}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setActive(null);
        }}
        onFocus={() => setActive((a) => a ?? withData.at(-1) ?? points.length - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setActive((a) => Math.min(points.length - 1, (a ?? -1) + 1));
          if (e.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? points.length) - 1));
          if (e.key === "Escape") setActive(null);
        }}
      >
        {width !== null && (
          <svg width={w} height={HEIGHT} aria-hidden className="block overflow-visible">
            {[0, 5, 10].map((tick) => (
              <g key={tick}>
                <line x1={PAD.left} x2={w - PAD.right} y1={y(tick)} y2={y(tick)} stroke={GRID} strokeWidth={1} />
                <text x={PAD.left - 16} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-ink-soft text-[11px] tabular-nums">
                  {tick}
                </text>
              </g>
            ))}

            {activePoint && active !== null && (
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + plotH} stroke="#cfc4b2" strokeWidth={1} />
            )}

            <path d={path} fill="none" stroke={LINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

            {points.map((p, i) =>
              p.avg === null ? null : (
                <circle
                  key={p.key}
                  cx={x(i)}
                  cy={y(p.avg)}
                  r={i === active ? 6 : 4}
                  fill={LINE}
                  stroke={SURFACE}
                  strokeWidth={2}
                />
              ),
            )}

            {points.map((p, i) =>
              i % labelEvery === 0 || i === points.length - 1 ? (
                <text
                  key={p.key}
                  x={x(i)}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-ink-soft text-[11px]"
                >
                  {i === points.length - 1 && granularity === "day" ? "hoy" : p.label}
                </text>
              ) : null,
            )}
          </svg>
        )}

        {activePoint && active !== null && width !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 w-max max-w-44 -translate-x-1/2 rounded-2xl border border-beige-100 bg-white px-3 py-2 shadow-lift"
            style={{ left: Math.min(Math.max(x(active), 80), w - 80) }}
          >
            <p className="text-[15px] font-semibold text-night">
              {activePoint.avg === null ? "Sin registros" : `${formatDecimal(activePoint.avg)} / 10`}
            </p>
            <p className="text-xs text-ink first-letter:uppercase">{activePoint.longLabel}</p>
            {activePoint.count > 0 && (
              <p className="text-xs text-ink-soft">
                {activePoint.count} {activePoint.count === 1 ? "registro" : "registros"}
              </p>
            )}
          </div>
        )}
      </div>

      <DataTable
        caption={`Nivel medio de ansiedad por ${unit}`}
        columns={[granularity === "day" ? "Día" : "Semana", "Media", "Registros"]}
        rows={points.map((p) => [p.longLabel, p.avg === null ? "–" : formatDecimal(p.avg), p.count])}
      />
    </div>
  );
}
