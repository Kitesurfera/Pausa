import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cx } from "@/lib/cx";

export function EmptyState({
  icon,
  title,
  children,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center rounded-[1.75rem] border border-dashed border-beige-200 bg-white/50 px-6 py-8 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-3 grid size-12 place-items-center rounded-full bg-sage-100 text-sage-700">{icon}</div>
      )}
      <p className="font-medium text-night">{title}</p>
      {children && <div className="mt-1.5 max-w-xs text-sm leading-relaxed text-ink">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingBlock({ label = "Cargando…", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cx("animate-pulse space-y-3", className)}>
      <span className="sr-only">{label}</span>
      <div className="h-24 rounded-[1.75rem] bg-beige-100/70" />
      <div className="h-24 rounded-[1.75rem] bg-beige-100/50" />
    </div>
  );
}

export function ErrorNotice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-3xl border border-[#ecd9c9] bg-[#fbf5ef] p-4 text-sm">
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-[#a0663a]" aria-hidden />
      <div>
        <p className="font-medium text-night">{title}</p>
        {children && <div className="mt-1 leading-relaxed text-ink">{children}</div>}
      </div>
    </div>
  );
}
