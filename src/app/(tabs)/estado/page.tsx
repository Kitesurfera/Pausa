import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { MoodForm } from "@/components/mood/MoodForm";
import { MoodHistory } from "@/components/mood/MoodHistory";

export const metadata: Metadata = { title: "Mi estado" };

export default function MoodPage() {
  return (
    <>
      <PageHeader
        title="Mi estado"
        subtitle="Nota cómo estás, sin juzgarte. Puedes registrarlo tantas veces como quieras."
      />
      <MoodForm />
      <section aria-labelledby="historial" className="mt-12">
        <h2 id="historial" className="mb-4 px-1 text-[17px] font-semibold tracking-tight">
          Tus registros
        </h2>
        <MoodHistory />
      </section>
    </>
  );
}
