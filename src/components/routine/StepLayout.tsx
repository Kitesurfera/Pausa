import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { PlayerTheme } from "./themes";

export function StepLayout({
  children,
  footer,
  align = "center",
}: {
  children: ReactNode;
  footer: ReactNode;
  align?: "center" | "start";
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div
        className={cx(
          "flex flex-1 flex-col py-6",
          align === "center" ? "items-center justify-center text-center" : "justify-start pt-8",
        )}
      >
        {children}
      </div>
      <div className="pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">{footer}</div>
    </div>
  );
}

interface StepActionsProps {
  theme: PlayerTheme;
  primaryLabel: string;
  onPrimary: () => void;
  /** Botón secundario de texto (p. ej. «Prefiero no responder»). */
  secondary?: { label: string; onClick: () => void };
  onBack?: () => void;
  /** En pasos temporizados el botón principal es más discreto (salta el paso). */
  subtle?: boolean;
}

export function StepActions({ theme, primaryLabel, onPrimary, secondary, onBack, subtle }: StepActionsProps) {
  return (
    <div className="space-y-2">
      {secondary && (
        <button
          type="button"
          onClick={secondary.onClick}
          className={cx("block w-full py-2 text-center text-[15px] font-medium underline-offset-4 hover:underline", theme.muted)}
        >
          {secondary.label}
        </button>
      )}
      <div className="flex items-center gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Paso anterior"
            className={cx("grid size-14 shrink-0 place-items-center rounded-full transition-colors", theme.secondary)}
          >
            <ChevronLeft aria-hidden className="size-6" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onPrimary}
          className={cx(
            "h-14 flex-1 rounded-full text-base font-medium transition-[background-color,transform] active:scale-[0.98]",
            subtle ? theme.secondary : theme.primary,
          )}
        >
          {primaryLabel}
        </button>
      </div>
    </div>
  );
}

export function StepEyebrow({ children, theme }: { children: ReactNode; theme: PlayerTheme }) {
  return (
    <p className={cx("text-xs font-semibold tracking-[0.18em] uppercase", theme.muted)}>{children}</p>
  );
}
