"use client";

import { CirclePause } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { InstallHint } from "@/components/pwa/InstallHint";
import { ErrorNotice } from "@/components/ui/States";
import { useNow } from "@/hooks/useClient";
import { useMoods, useSessions } from "@/hooks/useData";
import { useSettings } from "@/hooks/useSettings";
import { timeToMinutes } from "@/lib/date";
import { DAILY_ROUTINE_IDS, ROUTINES } from "@/lib/routines/definitions";
import type { RoutineId } from "@/types/domain";
import { HomeHeader } from "./HomeHeader";
import { MoodPromptCard } from "./MoodPromptCard";
import { RoutineCard } from "./RoutineCard";
import { TodayProgress } from "./TodayProgress";

/** La pausa pendiente más cercana a la hora actual (hasta 30 min antes de su hora). */
function suggestedRoutine(
  nowMinutes: number,
  done: Set<RoutineId>,
  times: Record<RoutineId, string>,
): RoutineId | null {
  let best: RoutineId | null = null;
  for (const id of DAILY_ROUTINE_IDS) {
    if (done.has(id)) continue;
    if (timeToMinutes(times[id]) - 30 <= nowMinutes) best = id;
  }
  return best;
}

export function HomeView() {
  const now = useNow();
  const settings = useSettings();
  const sessions = useSessions(now, 1);
  const moods = useMoods(now, 1);

  const { done, sosCount } = useMemo(() => {
    const doneSet = new Set<RoutineId>();
    let sos = 0;
    for (const s of sessions.data ?? []) {
      if (!s.completed) continue;
      if (s.kind === "sos") sos += 1;
      else doneSet.add(s.kind);
    }
    return { done: doneSet, sosCount: sos };
  }, [sessions.data]);

  const times = {
    manana: settings.schedule.manana.time,
    tarde: settings.schedule.tarde.time,
    noche: settings.schedule.noche.time,
  };
  const ready = !sessions.loading && !sessions.error;
  const suggestion = now && ready ? suggestedRoutine(now.getHours() * 60 + now.getMinutes(), done, times) : null;
  const lastMood = moods.data?.at(-1);

  return (
    <div className="space-y-8">
      <HomeHeader />

      <section aria-labelledby="mensaje" className="animate-fade-up">
        <h1 id="mensaje" className="text-[34px] leading-[1.1] font-semibold tracking-tight">
          Un momento para ti.
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-ink">No tienes que resolverlo todo hoy.</p>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">Vamos a bajar el ritmo, poco a poco.</p>

        <Link
          href="/parar"
          className="mt-6 inline-flex h-12 items-center gap-2.5 rounded-full border border-lavender-200 bg-lavender-50 pr-5 pl-3 text-[15px] font-medium text-night transition-colors hover:bg-lavender-100"
        >
          <span className="grid size-8 place-items-center rounded-full bg-lavender-200/80 text-lavender-700">
            <CirclePause aria-hidden className="size-[18px]" />
          </span>
          Necesito parar
        </Link>
      </section>

      <InstallHint />

      <section aria-labelledby="pausas-hoy" className="space-y-3">
        <h2 id="pausas-hoy" className="px-1 text-[17px] font-semibold tracking-tight">
          Tus pausas de hoy
        </h2>
        {sessions.error && (
          <ErrorNotice title="No se ha podido leer tu progreso">
            Las pausas siguen disponibles. Si usas navegación privada, es posible que el navegador no permita
            guardar datos.
          </ErrorNotice>
        )}
        {DAILY_ROUTINE_IDS.map((id) => (
          <RoutineCard
            key={id}
            routine={ROUTINES[id]}
            time={times[id]}
            done={done.has(id)}
            suggested={suggestion === id}
            statusReady={ready}
          />
        ))}
      </section>

      <TodayProgress done={done} sosCount={sosCount} ready={ready} />

      <MoodPromptCard last={lastMood} />
    </div>
  );
}
