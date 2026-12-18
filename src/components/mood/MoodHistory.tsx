"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { EmptyState, ErrorNotice, LoadingBlock } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useNow } from "@/hooks/useClient";
import { useMoods } from "@/hooks/useData";
import { formatRelativeDay } from "@/lib/date";
import { groupByDay } from "@/lib/group";
import { getRepository } from "@/lib/storage";
import type { MoodEntry } from "@/types/domain";
import { MoodEntryCard } from "./MoodEntryCard";

const RANGES = [7, 30, 90, 365];

export function MoodHistory() {
  const now = useNow();
  const { show } = useToast();
  const [rangeIndex, setRangeIndex] = useState(0);
  const days = RANGES[rangeIndex];
  const { data, loading, error } = useMoods(now, days);
  const [pendingDelete, setPendingDelete] = useState<MoodEntry | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await getRepository().deleteMood(pendingDelete.id);
      show({ title: "Registro borrado" });
    } catch {
      show({ title: "No se ha podido borrar el registro" });
    } finally {
      setBusy(false);
      setPendingDelete(null);
    }
  }

  if (error) {
    return <ErrorNotice title="No se han podido leer tus registros">{error.message}</ErrorNotice>;
  }
  if (loading && !data) return <LoadingBlock label="Cargando registros" />;

  const groups = groupByDay(data ?? [], (m) => m.createdAt);

  return (
    <div className="space-y-6">
      {groups.length === 0 ? (
        <EmptyState icon={<Heart className="size-5" aria-hidden />} title="Todavía no hay registros">
          {days <= 7
            ? "Cuando registres cómo te sientes, aparecerá aquí. Puedes hacerlo varias veces al día."
            : "No hay registros en este periodo."}
        </EmptyState>
      ) : (
        groups.map((group) => (
          <section key={group.key} aria-label={now ? formatRelativeDay(group.date, now) : group.key}>
            <h3 className="mb-2 px-1 text-sm font-semibold text-ink first-letter:uppercase">
              {now ? formatRelativeDay(group.date, now) : group.key}
              <span className="font-normal text-ink-soft"> · {group.items.length} {group.items.length === 1 ? "registro" : "registros"}</span>
            </h3>
            <div className="space-y-3">
              {group.items.map((entry) => (
                <MoodEntryCard key={entry.id} entry={entry} onDelete={setPendingDelete} />
              ))}
            </div>
          </section>
        ))
      )}

      {rangeIndex < RANGES.length - 1 && (
        <Button variant="ghost" block onClick={() => setRangeIndex((i) => i + 1)}>
          Ver registros de los últimos {RANGES[rangeIndex + 1]} días
        </Button>
      )}

      <ConfirmSheet
        open={pendingDelete !== null}
        title="¿Borrar este registro?"
        description="Se eliminará de este dispositivo y no se podrá recuperar."
        confirmLabel="Borrar registro"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
        busy={busy}
      />
    </div>
  );
}
