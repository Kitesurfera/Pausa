"use client";

import { Info } from "lucide-react";
import { useState, type ReactNode } from "react";
import { SafetyNotice } from "@/components/safety/SafetyNotice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChipGroup } from "@/components/ui/Chip";
import { ErrorNotice } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { EMOTIONS, SENSATIONS, TRIGGERS } from "@/lib/catalog";
import { buildMoodEntry } from "@/lib/mood";
import { getRepository } from "@/lib/storage";
import type { EmotionId, SensationId, TriggerId } from "@/types/domain";
import { AnxietySlider } from "./AnxietySlider";

function Field({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-[15px] font-medium text-night">{title}</legend>
      {hint && <p className="-mt-1 text-sm leading-relaxed text-ink">{hint}</p>}
      {children}
    </fieldset>
  );
}

export function MoodForm() {
  const { show } = useToast();
  const [anxiety, setAnxiety] = useState<number | null>(null);
  const [emotions, setEmotions] = useState<EmotionId[]>([]);
  const [sensations, setSensations] = useState<SensationId[]>([]);
  const [triggers, setTriggers] = useState<TriggerId[]>([]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setAnxiety(null);
    setEmotions([]);
    setSensations([]);
    setTriggers([]);
    setNote("");
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (anxiety === null) {
      setError("Indica tu nivel de ansiedad en la barra (0 si estás muy tranquila).");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await getRepository().addMood(buildMoodEntry({ anxiety, emotions, sensations, triggers, note }));
      const intense = anxiety >= 7;
      reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
      show({
        title: "Guardado. Gracias por escucharte.",
        description: intense ? "Si te ayuda, puedes hacer una pausa breve ahora." : undefined,
        action: intense ? { label: "Necesito parar", href: "/parar" } : undefined,
        duration: intense ? 9000 : 4000,
      });
    } catch {
      setError("No se ha podido guardar. Comprueba que el navegador permite guardar datos en este dispositivo.");
    } finally {
      setSaving(false);
    }
  }

  const chestPressure = sensations.includes("presion-pecho");

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Card>
        <AnxietySlider value={anxiety} onChange={setAnxiety} />
      </Card>

      <Card className="space-y-8">
        <Field title="Estado emocional" hint="Puedes elegir varias.">
          <ChipGroup label="Estado emocional" options={EMOTIONS} value={emotions} onChange={setEmotions} />
        </Field>

        <Field
          title="Sensaciones físicas"
          hint={
            <span className="inline-flex items-start gap-1.5">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              Se guardan como lo que notas, no como un diagnóstico.
            </span>
          }
        >
          <ChipGroup
            label="Sensaciones físicas"
            options={SENSATIONS}
            value={sensations}
            onChange={setSensations}
            exclusive="ninguna"
            tone="lavender"
          />
          {chestPressure && <SafetyNotice className="animate-fade-up" />}
        </Field>

        <Field title="Situación desencadenante">
          <ChipGroup label="Situación desencadenante" options={TRIGGERS} value={triggers} onChange={setTriggers} tone="sage" />
        </Field>

        <div className="space-y-3">
          <label htmlFor="mood-note" className="block text-[15px] font-medium text-night">
            ¿Qué está ocupando mi cabeza ahora mismo?
          </label>
          <textarea
            id="mood-note"
            rows={4}
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escribe con libertad. Solo tú puedes leerlo."
            className="w-full resize-none rounded-3xl border border-beige-200 bg-white px-5 py-4 text-[17px] leading-relaxed text-night outline-none placeholder:text-ink-soft focus:border-teal-300 focus:ring-4 focus:ring-teal-100"
          />
        </div>
      </Card>

      {error && <ErrorNotice title="Falta un detalle">{error}</ErrorNotice>}

      <Button type="submit" size="lg" block disabled={saving}>
        {saving ? "Guardando…" : "Guardar cómo me siento"}
      </Button>
      <p className="text-center text-xs text-ink-soft">Tus registros se guardan solo en este dispositivo.</p>
    </form>
  );
}
