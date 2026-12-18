"use client";

import { BookOpen, Trash2 } from "lucide-react";
import { useState } from "react";
import { ROUTINE_VISUALS } from "@/components/routine/visuals";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { PrivateText } from "@/components/ui/PrivateText";
import { EmptyState, ErrorNotice, LoadingBlock } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useNow } from "@/hooks/useClient";
import { useSessions } from "@/hooks/useData";
import { TRIGGER_LABELS } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { formatClock, formatRelativeDay } from "@/lib/date";
import { groupByDay } from "@/lib/group";
import { ROUTINES } from "@/lib/routines/definitions";
import { getRepository } from "@/lib/storage";
import type { RoutineSession } from "@/types/domain";

const RANGES = [30, 90, 365, 3650];

const hasContent = (s: RoutineSession) => s.answers.length > 0 || Boolean(s.note) || Boolean(s.triggers?.length);

function JournalEntry({ session, onDelete }: { session: RoutineSession; onDelete: (s: RoutineSession) => void }) {
  const routine = ROUTINES[session.kind];
  const visual = ROUTINE_VISUALS[session.kind];
  const Icon = visual.icon;
  return (
    <article className="rounded-3xl border border-beige-100 bg-white/85 p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cx("grid size-9 place-items-center rounded-xl", visual.iconWrap)}>
            <Icon aria-hidden className="size-[18px]" />
          </span>
          <div>
            <p className="text-[15px] font-medium text-night">{routine.title}</p>
            <p className="text-xs text-ink-soft tabular-nums">
              {formatClock(new Date(session.endedAt))}
              {!session.completed && " · terminada antes"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDelete(session)}
          className="-mr-1 rounded-full p-2 text-ink-soft hover:bg-beige-100 hover:text-night"
          aria-label="Borrar esta entrada"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>
      <dl className="mt-3 space-y-3">
        {session.answers.map((answer) => (
          <div key={answer.promptId}>
            <dt className="text-sm font-medium text-ink">{answer.prompt}</dt>
            <dd className="mt-1 text-[15px] leading-relaxed text-night">
              <PrivateText>{answer.answer}</PrivateText>
            </dd>
          </div>
        ))}
        {session.triggers && session.triggers.length > 0 && (
          <div>
            <dt className="text-sm font-medium text-ink">Lo que estaba ocurriendo</dt>
            <dd className="mt-1 text-[15px] text-night">{session.triggers.map((t) => TRIGGER_LABELS[t]).join(" · ")}</dd>
          </div>
        )}
        {session.note && (
          <div>
            <dt className="text-sm font-medium text-ink">Nota</dt>
            <dd className="mt-1 text-[15px] leading-relaxed text-night">
              <PrivateText>{session.note}</PrivateText>
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}

export function JournalList() {
  const now = useNow();
  const { show } = useToast();
  const [rangeIndex, setRangeIndex] = useState(0);
  const { data, loading, error } = useSessions(now, RANGES[rangeIndex]);
  const [pendingDelete, setPendingDelete] = useState<RoutineSession | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await getRepository().deleteSession(pendingDelete.id);
      show({ title: "Entrada borrada" });
    } catch {
      show({ title: "No se ha podido borrar la entrada" });
    } finally {
      setBusy(false);
      setPendingDelete(null);
    }
  }

  if (error) return <ErrorNotice title="No se ha podido leer tu diario">{error.message}</ErrorNotice>;
  if (loading && !data) return <LoadingBlock label="Cargando diario" />;

  const groups = groupByDay((data ?? []).filter(hasContent), (s) => s.endedAt);

  return (
    <div className="space-y-6">
      {groups.length === 0 ? (
        <EmptyState icon={<BookOpen className="size-5" aria-hidden />} title="Tu diario está en blanco">
          Las respuestas que escribas en las rutinas y en «Necesito parar» aparecerán aquí, con su fecha.
        </EmptyState>
      ) : (
        groups.map((group) => (
          <section key={group.key}>
            <h2 className="mb-2 px-1 text-sm font-semibold text-ink first-letter:uppercase">
              {now ? formatRelativeDay(group.date, now) : group.key}
            </h2>
            <div className="space-y-3">
              {group.items.map((session) => (
                <JournalEntry key={session.id} session={session} onDelete={setPendingDelete} />
              ))}
            </div>
          </section>
        ))
      )}
      {rangeIndex < RANGES.length - 1 && (
        <Button variant="ghost" block onClick={() => setRangeIndex((i) => i + 1)}>
          Ver entradas más antiguas
        </Button>
      )}
      <ConfirmSheet
        open={pendingDelete !== null}
        title="¿Borrar esta entrada?"
        description="Se eliminará la pausa y lo que escribiste en ella. No se podrá recuperar."
        confirmLabel="Borrar entrada"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
        busy={busy}
      />
    </div>
  );
}
