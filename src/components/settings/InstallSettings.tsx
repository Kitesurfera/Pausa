"use client";

import { CircleCheck, Share, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useInstallState, usePlatform } from "@/hooks/usePlatform";
import { promptInstall } from "@/lib/pwa/install";
import { SettingsSection } from "./SettingsSection";

function IosSteps({ inSafari }: { inSafari: boolean }) {
  return (
    <ol className="space-y-3 text-[15px] leading-relaxed text-ink">
      {!inSafari && (
        <li className="rounded-2xl bg-beige-50 px-4 py-3 text-sm">
          Para instalarla con todas sus funciones, abre esta página en <strong className="font-medium text-night">Safari</strong>.
        </li>
      )}
      <li className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-semibold text-teal-800">1</span>
        <span>
          Toca el botón <Share aria-label="Compartir" className="inline size-4 align-[-2px] text-night" /> «Compartir» en la
          barra de Safari.
        </span>
      </li>
      <li className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-semibold text-teal-800">2</span>
        <span>
          Elige <SquarePlus aria-hidden className="inline size-4 align-[-2px] text-night" /> «Añadir a pantalla de inicio»
          (quizá tengas que desplazarte hacia abajo).
        </span>
      </li>
      <li className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-semibold text-teal-800">3</span>
        <span>Toca «Añadir» y abre PAUSA desde su icono. Funcionará a pantalla completa y sin conexión.</span>
      </li>
    </ol>
  );
}

export function InstallSettings() {
  const platform = usePlatform();
  const installState = useInstallState();
  const { show } = useToast();

  const install = async () => {
    const outcome = await promptInstall();
    if (outcome === "accepted") show({ title: "PAUSA instalada", description: "Ya la tienes en tu pantalla de inicio." });
  };

  let content;
  if (!platform) {
    content = <p className="text-sm text-ink-soft">Comprobando…</p>;
  } else if (platform.isStandalone || installState === "installed") {
    content = (
      <p className="flex items-center gap-2 text-[15px] text-night">
        <CircleCheck className="size-5 text-teal-600" aria-hidden />
        PAUSA ya está instalada en este dispositivo.
      </p>
    );
  } else if (platform.isIOS) {
    content = <IosSteps inSafari={platform.isIOSSafari} />;
  } else if (installState === "available") {
    content = (
      <div className="space-y-3">
        <p className="text-[15px] leading-relaxed text-ink">
          Se abrirá como una app, a pantalla completa y también sin conexión.
        </p>
        <Button block size="lg" onClick={install}>
          Instalar PAUSA
        </Button>
      </div>
    );
  } else {
    content = (
      <p className="text-[15px] leading-relaxed text-ink">
        Abre el menú del navegador y elige «Instalar app» o «Añadir a pantalla de inicio». Si no aparece, puede que tu
        navegador no lo permita: PAUSA seguirá funcionando aquí igualmente.
      </p>
    );
  }

  return (
    <SettingsSection id="instalar" title="Instalar PAUSA" description="Tenerla a mano en la pantalla de inicio.">
      {content}
    </SettingsSection>
  );
}
