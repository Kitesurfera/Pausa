import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JournalList } from "@/components/journal/JournalList";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Tu diario" };

export default function JournalPage() {
  return (
    <>
      <Link href="/rutinas" className="-mt-2 mb-2 inline-flex items-center gap-1.5 py-2 text-sm font-medium text-teal-700">
        <ArrowLeft aria-hidden className="size-4" />
        Rutinas
      </Link>
      <PageHeader title="Tu diario" subtitle="Lo que has escrito durante tus pausas. Solo está en este dispositivo." />
      <JournalList />
    </>
  );
}
