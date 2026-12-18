import { ArrowRight, Heart } from "lucide-react";
import Link from "next/link";
import { formatClock } from "@/lib/date";
import type { MoodEntry } from "@/types/domain";

export function MoodPromptCard({ last }: { last?: MoodEntry }) {
  return (
    <Link
      href="/estado"
      className="group flex items-center gap-4 rounded-[1.75rem] border border-lavender-100 bg-gradient-to-br from-lavender-50 to-white p-5 shadow-soft transition-shadow hover:shadow-lift"
    >
      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lavender-100 text-lavender-700">
        <Heart aria-hidden className="size-6" strokeWidth={1.8} />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-[17px] font-semibold tracking-tight">¿Cómo te encuentras ahora?</h2>
        <p className="mt-0.5 text-sm leading-relaxed text-ink">
          {last
            ? `Último registro a las ${formatClock(new Date(last.createdAt))}. Puedes registrar otro cuando quieras.`
            : "Tómate un momento para notar cómo estás."}
        </p>
      </div>
      <ArrowRight
        aria-hidden
        className="size-5 shrink-0 text-lavender-700 transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
