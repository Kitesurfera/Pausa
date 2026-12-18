import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

export function Card({ className, children, ...rest }: ComponentProps<"section">) {
  return (
    <section
      className={cx(
        "rounded-[1.75rem] border border-beige-100 bg-white/85 p-5 shadow-soft",
        className,
      )}
      {...rest}
    >
      {children}
    </section>
  );
}

export function SectionTitle({
  children,
  action,
  id,
}: {
  children: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 px-1">
      <h2 id={id} className="text-[17px] font-semibold tracking-tight">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft", className)}>
      {children}
    </p>
  );
}
