import { cx } from "@/lib/cx";
import { DataTable } from "./DataTable";

export interface BarItem {
  id: string;
  label: string;
  value: number;
  /** Texto del valor al final de la barra. */
  display: string;
  /** Detalle adicional para el tooltip (al pasar el dedo, el ratón o el foco). */
  detail?: string;
}

interface BarListProps {
  items: BarItem[];
  /** Valor que ocupa todo el ancho (por defecto, el máximo). */
  max?: number;
  /** Destaca un elemento (énfasis) y atenúa el resto. */
  highlightId?: string | null;
  caption: string;
  columns: [string, string];
}

/**
 * Barras horizontales finas, un solo tono, extremo redondeado y base recta.
 * En móvil el nombre y el valor van encima de la barra.
 */
export function BarList({ items, max, highlightId, caption, columns }: BarListProps) {
  const scaleMax = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <>
      <ul className="space-y-3.5">
        {items.map((item) => {
          const pct = Math.max(0, Math.min(100, (item.value / scaleMax) * 100));
          const muted = highlightId !== undefined && highlightId !== null && item.id !== highlightId;
          return (
            <li
              key={item.id}
              tabIndex={0}
              aria-label={`${item.label}: ${item.display}${item.detail ? `. ${item.detail}` : ""}`}
              className="group relative rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-night">{item.label}</span>
                <span className="font-medium text-night tabular-nums">{item.display}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full">
                {item.value > 0 && (
                  <div
                    className={cx(
                      "h-full rounded-r-[4px] transition-[width,background-color] duration-700 ease-out group-hover:brightness-95",
                      muted ? "bg-beige-300" : "bg-teal-500",
                    )}
                    style={{ width: `${Math.max(pct, 1.5)}%` }}
                  />
                )}
              </div>
              {item.detail && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute -top-9 right-0 z-10 hidden rounded-xl border border-beige-100 bg-white px-2.5 py-1.5 text-xs whitespace-nowrap text-night shadow-lift group-hover:block group-focus-visible:block"
                >
                  {item.detail}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <DataTable caption={caption} columns={columns} rows={items.map((i) => [i.label, i.display])} />
    </>
  );
}
