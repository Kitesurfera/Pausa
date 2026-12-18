"use client";

import { ChartSpline, Heart, House, Leaf, Settings2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (path: string) => boolean;
}

const ITEMS: NavItem[] = [
  { href: "/", label: "Inicio", icon: House, match: (p) => p === "/" },
  {
    href: "/rutinas",
    label: "Rutinas",
    icon: Leaf,
    match: (p) => p.startsWith("/rutinas") || p.startsWith("/diario"),
  },
  { href: "/estado", label: "Mi estado", icon: Heart, match: (p) => p.startsWith("/estado") },
  { href: "/evolucion", label: "Evolución", icon: ChartSpline, match: (p) => p.startsWith("/evolucion") },
  {
    href: "/ajustes",
    label: "Ajustes",
    icon: Settings2,
    match: (p) => p.startsWith("/ajustes") || p.startsWith("/acerca"),
  },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-beige-100/80 bg-cream/85 backdrop-blur-xl backdrop-saturate-150"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)]">
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "group flex flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-medium transition-colors",
                  active ? "text-teal-700" : "text-ink-soft hover:text-night",
                )}
              >
                <span
                  className={cx(
                    "grid h-8 w-12 place-items-center rounded-full transition-colors duration-300",
                    active ? "bg-teal-50" : "bg-transparent",
                  )}
                >
                  <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.1 : 1.8} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
