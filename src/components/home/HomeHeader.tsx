"use client";

import { Logo } from "@/components/layout/Logo";
import { useNow } from "@/hooks/useClient";
import { useSettings } from "@/hooks/useSettings";
import { formatLongDate, greetingFor } from "@/lib/date";

export function HomeHeader() {
  const now = useNow();
  const { name } = useSettings();
  const greeting = now ? greetingFor(now.getHours()) : null;
  const trimmed = name.trim();

  return (
    <header className="animate-fade-in">
      <Logo />
      <p className="mt-6 min-h-5 text-sm text-ink">
        {now ? formatLongDate(now).replace(/^./, (c) => c.toUpperCase()) : "\u00a0"}
      </p>
      <p className="mt-0.5 min-h-7 text-lg font-medium text-night">
        {greeting ? `${greeting}${trimmed ? `, ${trimmed}` : ""}.` : "\u00a0"}
      </p>
    </header>
  );
}
