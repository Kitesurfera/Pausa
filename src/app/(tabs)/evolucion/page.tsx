import type { Metadata } from "next";
import { EvolutionView } from "@/components/insights/EvolutionView";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Evolución" };

export default function EvolutionPage() {
  return (
    <>
      <PageHeader title="Evolución" subtitle="Una mirada tranquila a cómo has estado y al tiempo que te has dedicado." />
      <EvolutionView />
    </>
  );
}
