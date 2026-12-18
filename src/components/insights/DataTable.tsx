import { Table2 } from "lucide-react";

/** Vista de tabla de cada gráfico: los valores son accesibles sin depender del color ni del tooltip. */
export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <details className="group mt-4">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-teal-700 [&::-webkit-details-marker]:hidden">
        <Table2 aria-hidden className="size-4" />
        <span className="group-open:hidden">Ver datos en tabla</span>
        <span className="hidden group-open:inline">Ocultar tabla</span>
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-beige-100 text-ink-soft">
              {columns.map((c) => (
                <th key={c} scope="col" className="py-2 pr-3 font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-beige-50 text-night">
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="py-2 pr-3 font-normal">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="py-2 pr-3 tabular-nums">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
