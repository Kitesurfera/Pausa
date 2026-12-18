"use client";

import { Info, Sprout } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { EmptyState, ErrorNotice, LoadingBlock } from "@/components/ui/States";
import { useNow } from "@/hooks/useClient";
import { useMoods, useSessions } from "@/hooks/useData";
import { cx } from "@/lib/cx";
import { dayKeyToDate, toDayKey } from "@/lib/date";
import {
  computeInsights,
  formatDecimal,
  highestAnxietyBlock,
  insightMessages,
  RANGE_OPTIONS,
  type CountStat,
  type RangeDays,
} from "@/lib/insights/stats";
import { AnxietyTrendChart } from "./AnxietyTrendChart";
import { BarList } from "./BarList";

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-ink">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function StatTile({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="rounded-3xl border border-beige-100 bg-white/85 px-4 py-4 shadow-soft">
      <p className="text-xs leading-tight text-ink">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-night">
        {value}
        {suffix && <span className="text-sm font-normal text-ink-soft">{suffix}</span>}
      </p>
    </div>
  );
}

function frequencyItems(stats: CountStat[], total: number, noun: string) {
  return stats.slice(0, 6).map((s) => ({
    id: s.id,
    label: s.label,
    value: s.count,
    display: String(s.count),
    detail: total > 0 ? `En el ${Math.round((s.count / total) * 100)} % de tus ${noun}` : undefined,
  }));
}

export function EvolutionView() {
  const clock = useNow();
  const todayKey = clock ? toDayKey(clock) : null;
  // Fecha estable por día para que los cálculos no se repitan cada pocos segundos.
  const today = useMemo(() => (todayKey ? dayKeyToDate(todayKey) : null), [todayKey]);
  const [days, setDays] = useState<RangeDays>(7);
  const moods = useMoods(today, days);
  const sessions = useSessions(today, days);

  const insights = useMemo(
    () => (today && moods.data && sessions.data ? computeInsights(moods.data, sessions.data, today, days) : null),
    [today, moods.data, sessions.data, days],
  );

  const refetching = moods.loading || sessions.loading;
  const error = moods.error ?? sessions.error;

  const filter = (
    <SegmentedControl
      label="Periodo"
      value={days}
      onChange={setDays}
      options={RANGE_OPTIONS.map((d) => ({ value: d, label: `${d} días` }))}
    />
  );

  if (error) {
    return (
      <div className="space-y-4">
        {filter}
        <ErrorNotice title="No se han podido leer tus datos">{error.message}</ErrorNotice>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="space-y-4">
        {filter}
        <LoadingBlock label="Preparando tu evolución" />
      </div>
    );
  }

  const isEmpty = insights.moodCount === 0 && insights.completedPauses === 0;
  const messages = insightMessages(insights);
  const topBlock = highestAnxietyBlock(insights.timeOfDay);
  const triggerTotal = insights.moodCount + insights.sosCount;

  return (
    <div className="space-y-4">
      <div className="sticky top-[calc(env(safe-area-inset-top)+0.5rem)] z-20">{filter}</div>

      {isEmpty ? (
        <EmptyState
          icon={<Sprout aria-hidden className="size-5" />}
          title="Aún no hay datos en este periodo"
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/estado" size="sm">
                Registrar cómo me siento
              </ButtonLink>
              <ButtonLink href="/rutinas" size="sm" variant="secondary">
                Hacer una pausa
              </ButtonLink>
            </div>
          }
        >
          Tu evolución irá apareciendo aquí poco a poco, a medida que hagas pausas y registres cómo te sientes.
        </EmptyState>
      ) : (
        <div className={cx("space-y-4 transition-opacity duration-300", refetching && "opacity-60")}>
          <Card className="bg-gradient-to-br from-sage-50 to-white">
            <ul className="space-y-2">
              {messages.map((m) => (
                <li key={m} className="flex gap-2.5 text-[15px] leading-relaxed text-night">
                  <Sprout aria-hidden className="mt-1 size-4 shrink-0 text-sage-700" />
                  {m}
                </li>
              ))}
            </ul>
          </Card>

          <div className="grid grid-cols-3 gap-3">
            <StatTile label="Pausas realizadas" value={String(insights.completedPauses)} />
            <StatTile label="Registros" value={String(insights.moodCount)} />
            <StatTile
              label="Ansiedad media"
              value={insights.avgAnxiety === null ? "–" : formatDecimal(insights.avgAnxiety)}
              suffix={insights.avgAnxiety === null ? undefined : "/10"}
            />
          </div>

          <ChartCard
            title="Nivel medio de ansiedad"
            subtitle={insights.trendGranularity === "day" ? "Por día, de 0 a 10" : "Por semana, de 0 a 10"}
          >
            {insights.moodCount > 0 ? (
              <AnxietyTrendChart points={insights.trend} granularity={insights.trendGranularity} />
            ) : (
              <p className="text-sm text-ink">Sin registros de ansiedad en este periodo.</p>
            )}
          </ChartCard>

          <ChartCard title="Pausas completadas" subtitle={`${insights.completedPauses} en total`}>
            <BarList
              caption="Pausas completadas por tipo"
              columns={["Pausa", "Veces"]}
              items={insights.pausesByKind.map((k) => ({
                id: k.id,
                label: k.label,
                value: k.count,
                display: String(k.count),
              }))}
            />
          </ChartCard>

          {insights.moodCount > 0 && (
            <ChartCard title="Momentos del día" subtitle="Ansiedad media según la hora del registro">
              <BarList
                caption="Ansiedad media por momento del día"
                columns={["Momento", "Media (0–10)"]}
                max={10}
                highlightId={topBlock?.block ?? null}
                items={insights.timeOfDay.map((b) => ({
                  id: b.block,
                  label: b.label,
                  value: b.avg ?? 0,
                  display: b.avg === null ? "–" : `${formatDecimal(b.avg)}/10`,
                  detail: `${b.count} ${b.count === 1 ? "registro" : "registros"}`,
                }))}
              />
            </ChartCard>
          )}

          {insights.emotions.length > 0 && (
            <ChartCard title="Estado emocional" subtitle="Lo que más has sentido en este periodo">
              <BarList
                caption="Emociones registradas"
                columns={["Emoción", "Registros"]}
                items={frequencyItems(insights.emotions, insights.moodCount, "registros")}
              />
            </ChartCard>
          )}

          {insights.triggers.length > 0 && (
            <ChartCard title="Situaciones más frecuentes" subtitle="En tus registros y en «Necesito parar»">
              <BarList
                caption="Situaciones registradas"
                columns={["Situación", "Veces"]}
                items={frequencyItems(insights.triggers, triggerTotal, "registros")}
              />
            </ChartCard>
          )}

          {insights.sensations.length > 0 && (
            <ChartCard title="Sensaciones físicas más registradas" subtitle="Son lo que has notado, no un diagnóstico">
              <BarList
                caption="Sensaciones físicas registradas"
                columns={["Sensación", "Registros"]}
                items={frequencyItems(insights.sensations, insights.moodCount, "registros")}
              />
            </ChartCard>
          )}
        </div>
      )}

      <p className="flex gap-2 px-1 pt-2 text-xs leading-relaxed text-ink-soft">
        <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        Estos datos reflejan solo lo que has registrado y son orientativos. No permiten saber qué causa cada cambio
        ni sustituyen la valoración de un profesional.
      </p>
    </div>
  );
}
