import { ChevronRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { ExperienceSettings } from "@/components/settings/ExperienceSettings";
import { InstallSettings } from "@/components/settings/InstallSettings";
import { NotificationSettings } from "@/components/settings/NotificationSettings";
import { PrivacySettings } from "@/components/settings/PrivacySettings";
import { ProfileSettings } from "@/components/settings/ProfileSettings";
import { ScheduleSettings } from "@/components/settings/ScheduleSettings";
import { APP_VERSION } from "@/lib/version";

export const metadata: Metadata = { title: "Ajustes" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" subtitle="Adapta PAUSA a tu ritmo. Los cambios se guardan al momento." />
      <div className="space-y-10">
        <ProfileSettings />
        <ScheduleSettings />
        <NotificationSettings />
        <ExperienceSettings />
        <PrivacySettings />
        <InstallSettings />
        <Link
          href="/acerca"
          className="flex items-center gap-3 rounded-[1.75rem] border border-beige-100 bg-white/85 p-5 shadow-soft transition-colors hover:bg-white"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-lavender-100 text-lavender-700">
            <Info className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium text-night">Sobre PAUSA</span>
            <span className="block text-sm text-ink">Qué es, cómo cuida tu privacidad y cuándo pedir ayuda.</span>
          </span>
          <ChevronRight className="size-5 text-ink-soft" aria-hidden />
        </Link>
        <p className="pb-2 text-center text-xs text-ink-soft">PAUSA {APP_VERSION}</p>
      </div>
    </>
  );
}
