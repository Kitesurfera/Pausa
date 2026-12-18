import { cx } from "@/lib/cx";

/** Símbolo de PAUSA: dos trazos suaves de «pausa» sobre verde principal. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cx("size-8", className)}>
      <defs>
        <linearGradient id="pausa-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#36ab9f" />
          <stop offset="1" stopColor="#1f857c" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="20" fill="url(#pausa-mark)" />
      <rect x="21" y="19" width="8" height="26" rx="4" fill="#FAF9F6" />
      <rect x="35" y="19" width="8" height="26" rx="4" fill="#FAF9F6" opacity="0.82" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-8" />
      <span className="text-[13px] font-semibold tracking-[0.28em] text-night">PAUSA</span>
    </span>
  );
}
