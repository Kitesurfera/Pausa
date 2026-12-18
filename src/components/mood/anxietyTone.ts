/** Tonos suaves (sin rojos de alarma) para indicar el nivel de ansiedad registrado. */
export function anxietyTone(level: number): string {
  if (level <= 3) return "bg-sage-100 text-sage-700";
  if (level <= 6) return "bg-lavender-100 text-lavender-700";
  return "bg-lavender-200 text-night";
}
