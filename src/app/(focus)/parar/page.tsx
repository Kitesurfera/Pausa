import type { Metadata } from "next";
import { RoutinePlayer } from "@/components/routine/RoutinePlayer";

export const metadata: Metadata = { title: "Necesito parar" };

export default function StopPage() {
  return <RoutinePlayer routineId="sos" />;
}
