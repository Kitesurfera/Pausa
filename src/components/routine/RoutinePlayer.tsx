"use client";

import { Pause, Play, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SafetyNotice } from "@/components/safety/SafetyNotice";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSettings } from "@/hooks/useSettings";
import { useWakeLock } from "@/hooks/useWakeLock";
import { playChime, unlockAudio } from "@/lib/audio";
import { cx } from "@/lib/cx";
import { ROUTINES } from "@/lib/routines/definitions";
import { isTimedStep, type RoutineStep } from "@/lib/routines/types";
import { markStart, saveSession, secondsSince, type CollectedData } from "@/lib/routines/session";
import type { SessionKind } from "@/types/domain";
import { CompletionView } from "./CompletionView";
import { ExitSheet } from "./ExitSheet";
import { BreathingStepView } from "./steps/BreathingStepView";
import { CuesStepView } from "./steps/CuesStepView";
import { GroundingStepView } from "./steps/GroundingStepView";
import { JournalStepView } from "./steps/JournalStepView";
import { MessageStepView } from "./steps/MessageStepView";
import { ReflectionStepView } from "./steps/ReflectionStepView";
import { TriggerStepView } from "./steps/TriggerStepView";
import { PLAYER_THEMES } from "./themes";
import { ROUTINE_VISUALS } from "./visuals";

type Stage = "intro" | "playing" | "done";

export function RoutinePlayer({ routineId }: { routineId: SessionKind }) {
  const routine = ROUTINES[routineId];
  const theme = PLAYER_THEMES[routine.theme];
  const settings = useSettings();
  const reducedMotion = useReducedMotion();
  const router = useRouter();

  // «Necesito parar» empieza directamente, sin pantalla previa.
  const [stage, setStage] = useState<Stage>(routine.id === "sos" ? "playing" : "intro");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [data, setData] = useState<CollectedData>({ answers: {}, triggers: [], note: "" });
  const [saveState, setSaveState] = useState<"saving" | "saved" | "error">("saving");
  const [durationSec, setDurationSec] = useState(0);

  // Copia para leer al terminar (los manejadores pueden ejecutarse antes del siguiente render).
  const dataRef = useRef<CollectedData>(data);
  const startedAtRef = useRef<number | null>(null);

  const step = routine.steps[index];
  const running = stage === "playing" && !paused && !exitOpen;
  useWakeLock(stage === "playing");

  useEffect(() => {
    if (stage === "playing" && startedAtRef.current === null) startedAtRef.current = markStart();
  }, [stage]);

  // Colores de la barra de estado y del rebote de scroll acordes al momento del día.
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    const previous = meta?.getAttribute("content") ?? null;
    meta?.setAttribute("content", theme.themeColor);
    const html = document.documentElement;
    const previousBg = html.style.backgroundColor;
    html.style.backgroundColor = theme.themeColor;
    return () => {
      if (meta && previous) meta.setAttribute("content", previous);
      html.style.backgroundColor = previousBg;
    };
  }, [theme.themeColor]);

  const updateData = (patch: Partial<CollectedData>) => {
    const next = { ...dataRef.current, ...patch };
    dataRef.current = next;
    setData(next);
  };

  const setAnswer = (promptId: string, prompt: string, value: string) => {
    const answers = { ...dataRef.current.answers };
    const trimmed = value.trim();
    if (trimmed) answers[promptId] = { promptId, prompt, answer: trimmed };
    else delete answers[promptId];
    updateData({ answers });
  };

  const hasWritten =
    Object.keys(data.answers).length > 0 || data.triggers.length > 0 || data.note.trim().length > 0;

  const persist = (completed: boolean) =>
    saveSession(routine.id, startedAtRef.current, dataRef.current, completed);

  function finish() {
    setDurationSec(secondsSince(startedAtRef.current));
    setStage("done");
    setSaveState("saving");
    if (settings.sound) playChime("complete");
    persist(true).then(
      () => setSaveState("saved"),
      () => setSaveState("error"),
    );
  }

  /** Avanza solo si seguimos en el paso desde el que se pidió (evita dobles avances). */
  function advanceFrom(stepIndex: number) {
    if (stepIndex !== index || stage !== "playing") return;
    if (index >= routine.steps.length - 1) {
      finish();
      return;
    }
    setIndex(index + 1);
    setPaused(false);
    if (settings.sound) playChime("step");
  }

  function goBack(stepIndex: number) {
    if (stepIndex !== index || index === 0) return;
    setIndex(index - 1);
    setPaused(false);
  }

  async function exit(keepNotes: boolean) {
    setExitOpen(false);
    if (keepNotes) {
      try {
        await persist(false);
      } catch {
        // Si no se puede guardar, se sale igualmente.
      }
    }
    router.push("/");
  }

  function start() {
    if (settings.sound) unlockAudio();
    startedAtRef.current = markStart();
    setStage("playing");
  }

  function renderStep(current: RoutineStep) {
    const common = {
      theme,
      running,
      reducedMotion,
      onNext: () => advanceFrom(index),
      onBack: index > 0 ? () => goBack(index) : undefined,
    };
    switch (current.type) {
      case "breathing":
        return <BreathingStepView step={current} {...common} />;
      case "cues":
        return <CuesStepView step={current} {...common} />;
      case "grounding":
        return <GroundingStepView step={current} {...common} />;
      case "reflection":
        return (
          <ReflectionStepView
            step={current}
            {...common}
            initialValue={data.answers[current.promptId]?.answer ?? ""}
            onAnswer={setAnswer}
          />
        );
      case "journal":
        return (
          <JournalStepView
            step={current}
            {...common}
            initialValues={Object.fromEntries(current.prompts.map((p) => [p.id, data.answers[p.id]?.answer ?? ""]))}
            onAnswer={setAnswer}
          />
        );
      case "message":
        return (
          <MessageStepView
            step={current}
            {...common}
            aside={routine.id === "sos" && index === 0 ? <SafetyNotice compact /> : undefined}
          />
        );
      case "trigger":
        return (
          <TriggerStepView
            step={current}
            {...common}
            initialTriggers={data.triggers}
            initialNote={data.note}
            onChange={(triggers, note) => updateData({ triggers, note })}
          />
        );
    }
  }

  const visual = ROUTINE_VISUALS[routine.id];
  const Icon = visual.icon;
  const timed = stage === "playing" && isTimedStep(step);

  return (
    <div
      className={cx("flex min-h-dvh flex-col px-6", theme.root)}
      onPointerDown={settings.sound ? unlockAudio : undefined}
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <header className="pt-[calc(env(safe-area-inset-top)+0.75rem)]">
          <div className="flex h-12 items-center justify-between gap-3">
            {stage === "playing" ? (
              <button
                type="button"
                onClick={() => setExitOpen(true)}
                aria-label="Terminar la pausa"
                className={cx("-ml-2 grid size-11 place-items-center rounded-full transition-colors", theme.iconButton)}
              >
                <X aria-hidden className="size-6" />
              </button>
            ) : (
              <Link
                href="/"
                aria-label="Volver al inicio"
                className={cx("-ml-2 grid size-11 place-items-center rounded-full transition-colors", theme.iconButton)}
              >
                <X aria-hidden className="size-6" />
              </Link>
            )}
            {stage === "playing" && (
              <>
                <h1 className="sr-only">{routine.title}</h1>
                <p aria-live="polite" className={cx("truncate text-sm font-medium", theme.muted)}>
                  Paso {index + 1} de {routine.steps.length}
                  <span className="sr-only">: {step.title}</span>
                </p>
              </>
            )}
            {timed ? (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Reanudar" : "Pausar"}
                aria-pressed={paused}
                className={cx("-mr-2 grid size-11 place-items-center rounded-full transition-colors", theme.iconButton)}
              >
                {paused ? <Play aria-hidden className="size-5 fill-current" /> : <Pause aria-hidden className="size-5" />}
              </button>
            ) : (
              <span className="size-11" aria-hidden />
            )}
          </div>
          {stage === "playing" && (
            <div className="mt-2 flex gap-1.5" aria-hidden>
              {routine.steps.map((s, i) => (
                <span
                  key={s.id}
                  className={cx(
                    "h-1 flex-1 rounded-full transition-colors duration-500",
                    i < index ? theme.bar : i === index ? theme.barActive : theme.track,
                  )}
                />
              ))}
            </div>
          )}
        </header>

        {stage === "intro" && (
          <div className="flex flex-1 flex-col">
            <div className="flex flex-1 animate-fade-up flex-col items-center justify-center py-8 text-center">
              <div className={cx("grid size-24 place-items-center rounded-full", theme.circle)}>
                <Icon aria-hidden className="size-10" strokeWidth={1.5} />
              </div>
              <p className={cx("mt-8 text-xs font-semibold tracking-[0.18em] uppercase", theme.muted)}>
                {routine.moment} · {routine.durationMinutes} minutos
              </p>
              <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-tight text-inherit">{routine.title}</h1>
              <p className={cx("mt-3 max-w-xs text-lg leading-relaxed", theme.muted)}>{routine.objective}</p>
              <ol className="mt-8 flex flex-wrap justify-center gap-2">
                {routine.steps.map((s) => (
                  <li key={s.id} className={cx("rounded-full px-3 py-1.5 text-sm", theme.secondary)}>
                    {s.title}
                  </li>
                ))}
              </ol>
              <p className={cx("mt-8 text-sm", theme.muted)}>Puedes pausar o terminar cuando quieras.</p>
            </div>
            <div className="pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
              <button
                type="button"
                onClick={start}
                className={cx("h-14 w-full rounded-full text-base font-medium active:scale-[0.98]", theme.primary)}
              >
                Empezar
              </button>
            </div>
          </div>
        )}

        {stage === "playing" && (
          <div key={index} className="flex flex-1 animate-fade-in flex-col">
            {paused && (
              <p role="status" className={cx("mt-4 text-center text-sm font-medium", theme.muted)}>
                En pausa. Tómate el tiempo que necesites.
              </p>
            )}
            {renderStep(step)}
          </div>
        )}

        {stage === "done" && (
          <CompletionView routine={routine} theme={theme} durationSec={durationSec} saveState={saveState} />
        )}
      </div>

      <ExitSheet open={exitOpen} hasWritten={hasWritten} onStay={() => setExitOpen(false)} onExit={exit} />
    </div>
  );
}
