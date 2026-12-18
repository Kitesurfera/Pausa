import { CirclePause, Moon, Sun, Sunrise, type LucideIcon } from "lucide-react";
import type { SessionKind } from "@/types/domain";

export interface RoutineVisual {
  icon: LucideIcon;
  /** Fondo del icono en tarjetas. */
  iconWrap: string;
  /** Color de acento suave (puntos, barras). */
  dot: string;
  /** Color de gráfico (hex). */
  chart: string;
}

export const ROUTINE_VISUALS: Record<SessionKind, RoutineVisual> = {
  manana: {
    icon: Sunrise,
    iconWrap: "bg-sage-100 text-sage-700",
    dot: "bg-sage-300",
    chart: "#8fa58b",
  },
  tarde: {
    icon: Sun,
    iconWrap: "bg-teal-50 text-teal-700",
    dot: "bg-teal-500",
    chart: "#279b91",
  },
  noche: {
    icon: Moon,
    iconWrap: "bg-lavender-100 text-lavender-700",
    dot: "bg-lavender-300",
    chart: "#8f84bd",
  },
  sos: {
    icon: CirclePause,
    iconWrap: "bg-beige-100 text-night",
    dot: "bg-night-300",
    chart: "#4a5570",
  },
};
