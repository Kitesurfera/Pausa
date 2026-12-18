"use client";

import { useId } from "react";
import { useSettings } from "@/hooks/useSettings";
import { updateSettings } from "@/lib/settings/store";
import { SettingsSection } from "./SettingsSection";

export function ProfileSettings() {
  const { name } = useSettings();
  const id = useId();
  return (
    <SettingsSection title="Sobre ti">
      <div>
        <label htmlFor={id} className="block text-[15px] font-medium text-night">
          ¿Cómo quieres que te llame? <span className="font-normal text-ink-soft">(opcional)</span>
        </label>
        <input
          id={id}
          type="text"
          value={name}
          maxLength={40}
          autoComplete="given-name"
          enterKeyHint="done"
          placeholder="Tu nombre"
          onChange={(event) => updateSettings((s) => ({ ...s, name: event.target.value.slice(0, 40) }))}
          className="mt-2 h-12 w-full rounded-2xl border border-beige-200 bg-white px-4 text-night placeholder:text-ink-soft/70 focus:border-teal-500 focus:outline-none"
        />
        <p className="mt-2 text-sm text-ink">Solo se usa para saludarte, y se queda en este dispositivo.</p>
      </div>
    </SettingsSection>
  );
}
