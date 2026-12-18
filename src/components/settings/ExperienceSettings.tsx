"use client";

import { Toggle } from "@/components/ui/Toggle";
import { useSettings } from "@/hooks/useSettings";
import { playChime, unlockAudio } from "@/lib/audio";
import { updateSettings } from "@/lib/settings/store";
import { SettingsSection } from "./SettingsSection";

export function ExperienceSettings() {
  const settings = useSettings();
  return (
    <SettingsSection title="Experiencia">
      <Toggle
        checked={settings.sound}
        onChange={(sound) => {
          updateSettings((s) => ({ ...s, sound }));
          if (sound) {
            unlockAudio();
            playChime("step");
          }
        }}
        label="Sonidos suaves"
        description="Un tono breve al cambiar de paso y al terminar una pausa."
      />
    </SettingsSection>
  );
}
