/** Sonidos suaves sintetizados con Web Audio: sin archivos ni peticiones externas. */

type AudioCtor = typeof AudioContext;
let context: AudioContext | null = null;

/** Debe llamarse desde un gesto del usuario (iOS solo permite audio tras interacción). */
export function unlockAudio(): void {
  if (typeof window === "undefined") return;
  if (!context) {
    const Ctor: AudioCtor | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
    if (!Ctor) return;
    try {
      context = new Ctor();
    } catch {
      return;
    }
  }
  if (context.state === "suspended") void context.resume().catch(() => {});
}

function bell(ctx: AudioContext, frequency: number, start: number, volume: number) {
  for (const [ratio, level] of [
    [1, 1],
    [2.01, 0.25],
  ] as const) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency * ratio;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * level, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 2.3);
  }
}

/** «step»: un tono suave al cambiar de paso. «complete»: tres notas al terminar. */
export function playChime(kind: "step" | "complete" = "step"): void {
  if (!context || context.state !== "running") return;
  const now = context.currentTime + 0.02;
  if (kind === "complete") {
    [523.25, 659.25, 783.99].forEach((f, i) => bell(context!, f, now + i * 0.22, 0.08));
  } else {
    bell(context, 659.25, now, 0.07);
  }
}
