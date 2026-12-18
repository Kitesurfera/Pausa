import { Check, Clock, Play } from "lucide-react";
import Link from "next/link";
import { ROUTINE_VISUALS } from "@/components/routine/visuals";
import { cx } from "@/lib/cx";
import { routineHref } from "@/lib/routines/definitions";
import type { RoutineDefinition } from "@/lib/routines/types";

interface RoutineCardProps {
  routine: RoutineDefinition;
  time: string;
  done: boolean;
  suggested?: boolean;
  /** Mientras se leen los datos locales no se muestra el estado. */
  statusReady: boolean;
}

export function RoutineCard({ routine, time, done, suggested, statusReady }: RoutineCardProps) {
  const visual = ROUTINE_VISUALS[routine.id];
  const Icon = visual.icon;
  return (
    <article
      className={cx(
        "relative rounded-[1.75rem] border bg-white/85 p-5 shadow-soft transition-shadow",
        suggested && !done ? "border-teal-200 ring-4 ring-teal-50" : "border-beige-100",
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cx("grid size-12 shrink-0 place-items-center rounded-2xl", visual.iconWrap)}>
          <Icon aria-hidden className="size-6" strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-[0.14em] text-ink-soft uppercase">
            <span>{routine.moment}</span>
            <span aria-hidden>·</span>
            <span className="tabular-nums">{time}</span>
            {suggested && !done && (
              <span className="rounded-full bg-teal-50 px-2 py-0.5 tracking-normal normal-case text-teal-700">
                Buen momento
              </span>
            )}
          </div>
          <h3 className="mt-1 text-lg leading-snug font-semibold tracking-tight">{routine.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-ink">{routine.description}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm text-ink">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden className="size-4" />
            {routine.durationMinutes} min
          </span>
          {statusReady && (
            <span
              className={cx(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                done ? "bg-sage-100 text-sage-700" : "bg-beige-100 text-ink",
              )}
            >
              {done && <Check aria-hidden className="size-3.5" strokeWidth={2.5} />}
              {done ? "Completada" : "Pendiente"}
            </span>
          )}
        </div>
        <Link
          href={routineHref(routine.id)}
          className={cx(
            "inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors",
            done
              ? "bg-beige-100 text-night hover:bg-beige-200"
              : "bg-teal-700 text-white shadow-soft hover:bg-teal-800",
          )}
          aria-label={`${done ? "Repetir" : "Comenzar"} ${routine.title}`}
        >
          <Play aria-hidden className="size-4 fill-current" />
          {done ? "Repetir" : "Comenzar"}
        </Link>
      </div>
    </article>
  );
}
