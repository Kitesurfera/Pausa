"use client";

import { BellOff, BellRing, CalendarPlus, CircleAlert, Smartphone } from "lucide-react";
import type { ReactNode } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { useNow } from "@/hooks/useClient";
import { usePlatform } from "@/hooks/usePlatform";
import { usePush } from "@/hooks/usePush";
import { useSettings } from "@/hooks/useSettings";
import { addDays, toDayKey } from "@/lib/date";
import { encodeCalendarQuery } from "@/lib/reminders/ics";
import { isPaused } from "@/lib/reminders/schedule";
import { getTimeZone, INDEFINITE_PAUSE, toSchedulePayload } from "@/lib/settings/schema";
import { updateSettings } from "@/lib/settings/store";
import { Divider, SettingsSection } from "./SettingsSection";

function Notice({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-beige-50 p-4">
      <div className="mt-0.5 shrink-0 text-ink">{icon}</div>
      <div className="min-w-0 text-sm leading-relaxed text-ink">
        <p className="font-medium text-night">{title}</p>
        <div className="mt-1 space-y-2">{children}</div>
      </div>
    </div>
  );
}

function PushControls() {
  const settings = useSettings();
  const platform = usePlatform();
  const { status, action, error, enable, disable, test } = usePush();
  const { show } = useToast();

  const onEnable = async () => {
    const ok = await enable(toSchedulePayload(settings, getTimeZone()));
    if (ok) show({ title: "Recordatorios activados", description: "Te avisaré a las horas que has elegido." });
  };
  const onTest = async () => {
    if (await test()) show({ title: "Prueba enviada", description: "Debería llegarte en unos segundos." });
  };

  let body: ReactNode;
  switch (status.kind) {
    case "checking":
      body = (
        <p role="status" className="animate-pulse py-2 text-sm text-ink-soft">
          Comprobando las notificaciones…
        </p>
      );
      break;
    case "needs-install":
      body = (
        <Notice icon={<Smartphone className="size-5" aria-hidden />} title="Primero, instala PAUSA">
          <p>
            En iPhone y iPad, las notificaciones solo funcionan cuando PAUSA está añadida a la pantalla de inicio
            (iOS 16.4 o posterior) y la abres desde su icono.
          </p>
          <a href="#instalar" className="inline-block font-semibold text-teal-700">
            Cómo instalarla
          </a>
        </Notice>
      );
      break;
    case "ios-too-old":
      body = (
        <Notice icon={<CircleAlert className="size-5" aria-hidden />} title="Esta versión de iOS no admite avisos web">
          <p>Las notificaciones de apps web necesitan iOS 16.4 o posterior. Puedes usar el calendario (más abajo).</p>
        </Notice>
      );
      break;
    case "unsupported":
      body = (
        <Notice icon={<CircleAlert className="size-5" aria-hidden />} title="Este navegador no admite notificaciones push">
          <p>Prueba con otro navegador o usa el calendario como recordatorio.</p>
        </Notice>
      );
      break;
    case "offline":
      body = (
        <Notice icon={<CircleAlert className="size-5" aria-hidden />} title="Sin conexión">
          <p>Para activar o cambiar las notificaciones hace falta conexión. Tus pausas siguen funcionando.</p>
        </Notice>
      );
      break;
    case "server-off":
      body = (
        <Notice icon={<BellOff className="size-5" aria-hidden />} title="Notificaciones no disponibles en este servidor">
          <p>
            Esta instalación de PAUSA aún no tiene configurado el envío de avisos (claves VAPID y almacenamiento).
            Mientras tanto, puedes usar el calendario o los avisos dentro de la app.
          </p>
        </Notice>
      );
      break;
    case "denied":
      body = (
        <Notice icon={<BellOff className="size-5" aria-hidden />} title="Notificaciones bloqueadas">
          <p>
            {platform?.isIOS
              ? "Para permitirlas, abre Ajustes del iPhone › Notificaciones › PAUSA y activa «Permitir notificaciones»."
              : "Para permitirlas, abre los ajustes del sitio en tu navegador y permite las notificaciones de PAUSA."}
          </p>
        </Notice>
      );
      break;
    case "off":
      body = (
        <div className="space-y-3">
          <p className="text-[15px] leading-relaxed text-ink">
            Recibe un aviso suave a la hora de cada pausa, incluso con la app cerrada. Para ello, el servidor guarda
            solo la dirección técnica de este dispositivo y tu horario. <strong className="font-medium text-night">Nunca tus registros.</strong>
          </p>
          <Button
            block
            size="lg"
            icon={<BellRing className="size-5" aria-hidden />}
            onClick={onEnable}
            disabled={action !== null}
          >
            {action === "enable" ? "Activando…" : "Activar recordatorios"}
          </Button>
        </div>
      );
      break;
    case "on":
      body = (
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-[15px] font-medium text-teal-800">
            <span className="size-2 rounded-full bg-teal-500" aria-hidden />
            Activados en este dispositivo
          </p>
          <p className="text-sm leading-relaxed text-ink">
            Los avisos pueden llegar con unos minutos de margen. Si cambias horas o días, se actualizan solos.
          </p>
          {status.devStorage && (
            <p className="rounded-2xl bg-lavender-50 px-4 py-3 text-sm text-lavender-700">
              Modo desarrollo: las suscripciones se guardan en memoria y se pierden al reiniciar el servidor.
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onTest} disabled={action !== null}>
              {action === "test" ? "Enviando…" : "Enviar prueba"}
            </Button>
            <Button variant="ghost" onClick={disable} disabled={action !== null}>
              {action === "disable" ? "Desactivando…" : "Desactivar"}
            </Button>
          </div>
        </div>
      );
      break;
  }

  return (
    <div className="space-y-3">
      {body}
      {error && (
        <p role="alert" className="rounded-2xl bg-[#fbf3f3] px-4 py-3 text-sm text-[#8a3a3a]">
          {error}
        </p>
      )}
    </div>
  );
}

const PAUSE_OPTIONS = [
  { label: "1 día", days: 1 },
  { label: "3 días", days: 3 },
  { label: "1 semana", days: 7 },
] as const;

function PauseControls() {
  const settings = useSettings();
  const now = useNow();
  const pausedUntil = settings.remindersPausedUntil;
  const paused = now ? isPaused(pausedUntil, now) : false;

  const pauseFor = (days: number | null) =>
    updateSettings((s) => ({
      ...s,
      remindersPausedUntil: days === null ? INDEFINITE_PAUSE : addDays(new Date(), days).toISOString(),
    }));

  if (paused && pausedUntil) {
    const indefinite = pausedUntil === INDEFINITE_PAUSE;
    const until = new Date(pausedUntil).toLocaleString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    });
    return (
      <div className="space-y-3">
        <p className="text-[15px] font-medium text-night">Recordatorios en pausa</p>
        <p className="text-sm leading-relaxed text-ink">
          {indefinite ? "Hasta que los reactives." : `Hasta el ${until}.`} Las pausas siguen aquí cuando las necesites.
        </p>
        <Button variant="soft" onClick={() => updateSettings((s) => ({ ...s, remindersPausedUntil: null }))}>
          Reactivar recordatorios
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[15px] font-medium text-night">Pausar todos los recordatorios</p>
        <p className="mt-0.5 text-sm leading-relaxed text-ink">Para vacaciones o días en los que prefieres silencio.</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PAUSE_OPTIONS.map((option) => (
          <Button key={option.days} variant="secondary" size="sm" onClick={() => pauseFor(option.days)}>
            {option.label}
          </Button>
        ))}
        <Button variant="secondary" size="sm" onClick={() => pauseFor(null)}>
          Hasta reactivarlos
        </Button>
      </div>
    </div>
  );
}

function Alternatives() {
  const settings = useSettings();
  const now = useNow();
  const platform = usePlatform();
  const payload = toSchedulePayload(settings, "UTC");
  const hasReminders = payload.reminders.some((r) => r.enabled && r.days.length > 0);
  const calendarHref =
    now && hasReminders
      ? `/api/calendar?${encodeCalendarQuery(payload.reminders, toDayKey(now), settings.discreetNotifications)}`
      : null;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[15px] font-medium text-night">Otras formas de recordarlo</p>
        <p className="mt-0.5 text-sm leading-relaxed text-ink">
          Mientras PAUSA está abierta, te avisa dentro de la app a la hora de cada pausa. Si prefieres no depender de
          las notificaciones web, también puedes usar tu calendario.
        </p>
      </div>
      {calendarHref ? (
        <a
          href={calendarHref}
          className={buttonClasses({ variant: "secondary", block: true })}
          target="_blank"
          rel="noopener nofollow"
        >
          <CalendarPlus className="size-5" aria-hidden />
          Añadir a mi calendario
        </a>
      ) : (
        <p className="text-sm text-ink-soft">Activa al menos un recordatorio para crear eventos de calendario.</p>
      )}
      <p className="text-xs leading-relaxed text-ink-soft">
        Crea eventos repetidos con aviso a tus horas. Si cambias el horario, vuelve a añadirlos (se actualizan, no se
        duplican, en la mayoría de calendarios).
      </p>
      {platform?.isIOS && (
        <details className="group rounded-2xl bg-beige-50 px-4 py-3 text-sm leading-relaxed text-ink">
          <summary className="cursor-pointer font-medium text-night">Con la app Atajos del iPhone</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Abre Atajos › Automatización › Nueva automatización.</li>
            <li>Elige «Hora del día», pon la hora de tu pausa y marca «Ejecutar inmediatamente».</li>
            <li>Añade la acción «Abrir app» y elige PAUSA (o «Mostrar notificación» con tu mensaje).</li>
            <li>Repite para cada momento del día que quieras.</li>
          </ol>
        </details>
      )}
    </div>
  );
}

export function NotificationSettings() {
  const settings = useSettings();
  return (
    <SettingsSection
      id="recordatorios"
      title="Recordatorios"
      description="Sin presión: si un día no te viene bien, no pasa nada."
    >
      <PushControls />
      <Divider />
      <PauseControls />
      <Divider />
      <Toggle
        checked={settings.discreetNotifications}
        onChange={(discreetNotifications) => updateSettings((s) => ({ ...s, discreetNotifications }))}
        label="Avisos discretos"
        description="Muestran solo «Es un buen momento para una pausa.», sin más detalles en la pantalla bloqueada."
      />
      <Divider />
      <Alternatives />
    </SettingsSection>
  );
}
