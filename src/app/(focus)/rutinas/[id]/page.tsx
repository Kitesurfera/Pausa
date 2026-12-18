import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoutinePlayer } from "@/components/routine/RoutinePlayer";
import { DAILY_ROUTINE_IDS, isRoutineId, ROUTINES } from "@/lib/routines/definitions";

export const dynamicParams = false;

export function generateStaticParams() {
  return DAILY_ROUTINE_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/rutinas/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: isRoutineId(id) ? ROUTINES[id].title : "Rutina" };
}

export default async function RoutinePage({ params }: PageProps<"/rutinas/[id]">) {
  const { id } = await params;
  if (!isRoutineId(id)) notFound();
  return <RoutinePlayer routineId={id} />;
}
