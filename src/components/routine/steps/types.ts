import type { PlayerTheme } from "../themes";

export interface StepComponentProps<S> {
  step: S;
  theme: PlayerTheme;
  /** false cuando la persona ha pausado. */
  running: boolean;
  reducedMotion: boolean;
  onNext: () => void;
  onBack?: () => void;
}
