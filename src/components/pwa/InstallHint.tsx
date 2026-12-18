"use client";

import { Smartphone, X } from "lucide-react";
import Link from "next/link";
import { useInstallState, usePlatform } from "@/hooks/usePlatform";
import { useLocalFlag } from "@/hooks/useLocalFlag";

/** Sugerencia discreta para instalar PAUSA (necesario para notificaciones en iPhone). */
export function InstallHint() {
  const platform = usePlatform();
  const installState = useInstallState();
  const [dismissed, setDismissed] = useLocalFlag("pausa:install-hint-dismissed");

  if (!platform || dismissed !== false || platform.isStandalone) return null;
  const canInstall = platform.isIOS || installState === "available";
  if (!canInstall) return null;

  return (
    <aside className="flex animate-fade-up items-start gap-3 rounded-[1.75rem] border border-sage-200 bg-sage-50 p-4">
      <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-sage-700">
        <Smartphone aria-hidden className="size-5" />
      </div>
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        <p className="font-medium text-night">Lleva PAUSA en tu pantalla de inicio</p>
        <p className="mt-0.5 text-ink">
          Se abrirá como una app, funcionará sin conexión
          {platform.isIOS ? " y podrá enviarte recordatorios" : ""}.
        </p>
        <Link href="/ajustes#instalar" className="-my-1 mt-1 inline-block py-2 font-semibold text-teal-700">
          Cómo instalarla
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="-mt-2 -mr-2 rounded-full p-2.5 text-ink-soft hover:bg-white"
        aria-label="Ocultar sugerencia de instalación"
      >
        <X className="size-4" aria-hidden />
      </button>
    </aside>
  );
}
