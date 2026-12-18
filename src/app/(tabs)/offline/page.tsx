import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Sin conexión" };

/** Se muestra cuando no hay conexión y la página pedida aún no estaba guardada. */
export default function OfflinePage() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center text-center">
      <div className="grid size-14 place-items-center rounded-full bg-sage-100 text-sage-700">
        <WifiOff className="size-6" aria-hidden />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Ahora mismo no hay conexión</h1>
      <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-ink">
        No pasa nada. Tus pausas y tus registros siguen disponibles en este dispositivo.
      </p>
      <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
        <ButtonLink href="/" size="lg" block>
          Ir al inicio
        </ButtonLink>
        <ButtonLink href="/parar" size="lg" variant="secondary" block>
          Necesito parar
        </ButtonLink>
      </div>
    </div>
  );
}
