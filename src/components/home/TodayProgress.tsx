import { Check } from "lucide-react";
import { ROUTINE_VISUALS } from "@/components/routine/visuals";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cx } from "@/lib/cx";
import { DAILY_ROUTINE_IDS, ROUTINES } from "@/lib/routines/definitions";
import type { RoutineId } from "@/types/domain";

interface TodayProgressProps {
  done: Set<RoutineId>;
  sosCount: number;
  ready: boolean;
}

function encouragement(count: number, total: number): string {
  if (count === 0) return "Cuando te venga bien. Cualquier momento es bueno para empezar.";
  if (count < total) return "Cada pausa cuenta. Vas a tu ritmo.";
  return "Hoy te has dedicado tiempo. Qué bien.";
}

export function TodayProgress({ done, sosCount, ready }: TodayProgressProps) {
  const total = DAILY_ROUTINE_IDS.length;
  const count = done.size;
  return (
    <Card aria-labelledby="progreso-hoy">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="progreso-hoy" className="text-[17px] font-semibold tracking-tight">
          Tu progreso de hoy
        </h2>
        <p className="text-sm text-ink tabular-nums" aria-live="polite">
          {ready ? (
            <>
              <span className="text-lg font-semibold text-night">{count}</span>/{total} pausas realizadas
            </>
          ) : (
            "…"
          )}
        </p>
      </div>

      <ProgressBar value={ready ? count : 0} max={total} label="Pausas realizadas hoy" className="mt-4" />

      <ul className="mt-4 grid grid-cols-3 gap-2">
        {DAILY_ROUTINE_IDS.map((id) => {
          const isDone = done.has(id);
          return (
            <li
              key={id}
              className={cx(
                "flex items-center gap-2 rounded-2xl px-3 py-2 text-sm transition-colors",
                isDone ? "bg-sage-50 text-sage-700" : "bg-beige-50 text-ink",
              )}
            >
              <span
                aria-hidden
                className={cx(
                  "grid size-5 shrink-0 place-items-center rounded-full border",
                  isDone ? `${ROUTINE_VISUALS[id].dot} border-transparent text-white` : "border-beige-300",
                )}
              >
                {isDone && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="truncate">{ROUTINES[id].moment}</span>
              <span className="sr-only">{isDone ? "completada" : "pendiente"}</span>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-sm leading-relaxed text-ink">
        {ready ? encouragement(count, total) : "\u00a0"}
        {ready && sosCount > 0 && " Además, has parado cuando lo necesitabas."}
      </p>
    </Card>
  );
}
