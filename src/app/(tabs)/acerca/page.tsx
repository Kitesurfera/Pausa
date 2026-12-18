import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { SafetyNotice } from "@/components/safety/SafetyNotice";
import { Card } from "@/components/ui/Card";
import { APP_VERSION } from "@/lib/version";

export const metadata: Metadata = { title: "Sobre PAUSA" };

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
      <div className="mt-2 space-y-3 text-[15px] leading-relaxed text-ink">{children}</div>
    </Card>
  );
}

export default function AboutPage() {
  return (
    <>
      <Link href="/ajustes" className="-mt-2 mb-4 inline-flex items-center gap-1.5 py-2 text-sm font-medium text-ink hover:text-night">
        <ArrowLeft className="size-4" aria-hidden />
        Ajustes
      </Link>

      <header className="mb-8 flex animate-fade-up flex-col items-center text-center">
        <LogoMark className="size-16" />
        <h1 className="mt-4 text-[28px] font-semibold tracking-tight">PAUSA</h1>
        <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink">
          Un momento para ti. No tienes que resolverlo todo hoy. Vamos a bajar el ritmo, poco a poco.
        </p>
      </header>

      <div className="space-y-5">
        <Block title="Qué es PAUSA">
          <p>
            Una herramienta personal para regular el estrés con pequeñas pausas a lo largo del día: unos minutos de
            respiración, atención al cuerpo y reflexión, y un lugar tranquilo para anotar cómo te encuentras.
          </p>
          <p>
            No hay rachas, puntos ni penalizaciones. Si un día no haces ninguna pausa, no pasa nada: estará aquí
            cuando la necesites.
          </p>
        </Block>

        <SafetyNotice />

        <Block title="Tu privacidad">
          <ul className="list-disc space-y-2 pl-5">
            <li>Tus registros, respuestas y pausas se guardan solo en este dispositivo (IndexedDB del navegador).</li>
            <li>No hay cuentas, analítica, publicidad ni rastreadores. Tus datos no se usan para entrenar modelos.</li>
            <li>Puedes exportar todo en un archivo JSON o borrarlo cuando quieras desde Ajustes.</li>
            <li>
              Si activas las notificaciones push, el servidor guarda únicamente la dirección técnica que proporciona tu
              navegador para enviarte avisos, tu zona horaria y tu horario de recordatorios. Nada de lo que escribes ni
              cómo te sientes.
            </li>
            <li>
              Si en el futuro se añade sincronización en la nube, será voluntaria y con autenticación y controles de
              acceso.
            </li>
          </ul>
        </Block>

        <Block title="Sin conexión">
          <p>
            Una vez abierta, PAUSA funciona sin internet: las rutinas, el registro de tu estado y tu evolución están
            siempre disponibles. Solo activar las notificaciones necesita conexión.
          </p>
        </Block>

        <p className="pt-2 text-center text-xs text-ink-soft">
          PAUSA {APP_VERSION} · Tipografía Inter (SIL Open Font License)
        </p>
      </div>
    </>
  );
}
