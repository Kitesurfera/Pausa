import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { RoutineOverview } from "@/components/routine/RoutineOverview";

export const metadata: Metadata = { title: "Rutinas" };

export default function RoutinesPage() {
  return (
    <>
      <PageHeader
        title="Rutinas"
        subtitle="Pausas breves para distintos momentos del día. Puedes hacerlas cuando te vengan bien."
      />
      <RoutineOverview />
    </>
  );
}
