"use client";

import { Heart, House, Leaf } from "lucide-react";
import Link from "next/link";
import { SafetyNotice } from "@/components/safety/SafetyNotice";
import { cx } from "@/lib/cx";
import { formatDuration } from "@/lib/date";
import type { RoutineDefinition } from "@/lib/routines/types";
import type { PlayerTheme } from "./themes";

interface CompletionViewProps {
  routine: RoutineDefinition;
  theme: PlayerTheme;
  durationSec: number;
  saveState: "saving" | "saved" | "error";
}

export function CompletionView({ routine, theme, durationSec, saveState }: CompletionViewProps) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
        <div className="relative grid size-40 place-items-center">
          <div aria-hidden className={cx("absolute inset-0 animate-soft-pulse rounded-full", theme.circle)} />
          <Leaf aria-hidden className="relative size-10" strokeWidth={1.5} />
        </div>
        <h1 className="mt-8 animate-fade-up text-[30px] leading-tight font-semibold tracking-tight text-inherit">
          {routine.closing.title}
        </h1>
        <p className={cx("mt-3 max-w-xs animate-fade-up text-lg leading-relaxed [animation-delay:200ms]", theme.muted)}>
          {routine.closing.body}
        </p>
        <p className={cx("mt-5 text-sm", theme.muted)} aria-live="polite">
          {durationSec >= 30 && `Te has dedicado ${formatDuration(durationSec)} min. `}
          {saveState === "saving" && "Guardando…"}
          {saveState === "saved" && "Guardado en este dispositivo."}
          {saveState === "error" && "No se ha podido guardar el registro, pero la pausa ya es tuya."}
        </p>
        {routine.id === "sos" && <SafetyNotice className="mt-8 text-left" />}
      </div>

      <div className="space-y-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <Link
          href="/"
          className={cx("flex h-14 items-center justify-center gap-2 rounded-full text-base font-medium", theme.primary)}
        >
          <House aria-hidden className="size-5" />
          Volver al inicio
        </Link>
        <Link
          href="/estado"
          className={cx("flex h-14 items-center justify-center gap-2 rounded-full text-base font-medium", theme.secondary)}
        >
          <Heart aria-hidden className="size-5" />
          Registrar cómo me siento
        </Link>
      </div>
    </div>
  );
}
