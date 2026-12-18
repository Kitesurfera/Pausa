import type { RoutineTheme } from "@/lib/routines/types";

/** Clases visuales del reproductor para cada momento del día. */
export interface PlayerTheme {
  dark: boolean;
  root: string;
  muted: string;
  /** Pista de la barra de progreso. */
  track: string;
  bar: string;
  barActive: string;
  circle: string;
  ring: string;
  primary: string;
  secondary: string;
  iconButton: string;
  field: string;
  dotOn: string;
  dotOff: string;
  chipTone: "teal" | "lavender" | "sage";
  /** Color de la barra de estado del sistema. */
  themeColor: string;
}

const light = {
  dark: false,
  muted: "text-ink",
  track: "bg-night/10",
  bar: "bg-teal-500",
  barActive: "bg-teal-300",
  ring: "border-night/10",
  primary: "bg-teal-700 text-white hover:bg-teal-800 shadow-soft",
  secondary: "bg-white/70 text-night border border-beige-200 hover:bg-white",
  iconButton: "text-night hover:bg-night/5",
  field:
    "bg-white/80 border-beige-200 text-night placeholder:text-ink-soft focus:border-teal-300 focus:ring-teal-100",
  dotOn: "bg-teal-500 border-teal-500",
  dotOff: "border-night/20",
};

export const PLAYER_THEMES: Record<RoutineTheme, PlayerTheme> = {
  morning: {
    ...light,
    root: "bg-gradient-to-b from-sage-100 via-cream to-cream text-night",
    circle: "bg-gradient-to-br from-sage-200 via-sage-100 to-teal-100",
    chipTone: "sage",
    themeColor: "#e5ece3",
  },
  afternoon: {
    ...light,
    root: "bg-gradient-to-b from-teal-50 via-cream to-beige-50 text-night",
    circle: "bg-gradient-to-br from-teal-100 via-teal-50 to-sage-100",
    chipTone: "teal",
    themeColor: "#ebf6f5",
  },
  sos: {
    ...light,
    root: "bg-gradient-to-b from-lavender-100 via-cream to-cream text-night",
    circle: "bg-gradient-to-br from-lavender-200 via-lavender-100 to-teal-50",
    bar: "bg-lavender-500",
    barActive: "bg-lavender-300",
    dotOn: "bg-lavender-500 border-lavender-500",
    chipTone: "lavender",
    themeColor: "#e9e6f4",
  },
  night: {
    dark: true,
    root: "bg-gradient-to-b from-night-900 via-night to-night-800 text-cream",
    muted: "text-[#c3c8d6]",
    track: "bg-white/10",
    bar: "bg-lavender-300",
    barActive: "bg-lavender-500",
    circle: "bg-gradient-to-br from-lavender-300/70 via-lavender-500/40 to-night-400/30",
    ring: "border-white/15",
    primary: "bg-lavender-200 text-night-900 hover:bg-lavender-100",
    secondary: "bg-white/10 text-cream border border-white/15 hover:bg-white/15",
    iconButton: "text-cream hover:bg-white/10",
    field:
      "bg-white/10 border-white/15 text-cream placeholder:text-[#9aa1b5] focus:border-lavender-300 focus:ring-lavender-500/30",
    dotOn: "bg-lavender-300 border-lavender-300",
    dotOff: "border-white/30",
    chipTone: "lavender",
    themeColor: "#1f2737",
  },
};
