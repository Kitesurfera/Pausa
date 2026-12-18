"use client";

import { Download, ShieldCheck, Trash2, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Sheet } from "@/components/ui/Sheet";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { useSettings } from "@/hooks/useSettings";
import { getRepository } from "@/lib/storage";
import { createBackup, deliverBackup, parseBackup, type ParsedBackup } from "@/lib/storage/backup";
import { resetSettings, saveSettings, updateSettings } from "@/lib/settings/store";
import { Divider, SettingsSection } from "./SettingsSection";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function ImportSheet({
  pending,
  onClose,
}: {
  pending: ParsedBackup | null;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [withSettings, setWithSettings] = useState(false);
  const { show } = useToast();

  const confirm = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      const result = await getRepository().importAll(pending.data);
      if (withSettings && pending.settings) saveSettings(pending.settings);
      show({
        title: "Datos importados",
        description: `${plural(result.moods, "registro", "registros")} y ${plural(result.sessions, "pausa", "pausas")}.`,
      });
      onClose();
    } catch {
      show({ title: "No se pudieron importar los datos", description: "Inténtalo de nuevo." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={pending !== null}
      onClose={onClose}
      title="Importar una copia"
      description={
        pending
          ? `Contiene ${plural(pending.data.moods.length, "registro", "registros")} y ${plural(
              pending.data.sessions.length,
              "pausa",
              "pausas",
            )}. Se añadirán a lo que ya tienes; si algo ya existe, no se duplica.`
          : undefined
      }
    >
      {pending && pending.skipped > 0 && (
        <p className="mb-4 text-sm text-ink">
          {plural(pending.skipped, "elemento no era válido y se omitirá", "elementos no eran válidos y se omitirán")}.
        </p>
      )}
      {pending?.settings && (
        <label className="mb-5 flex items-start gap-3 text-[15px] text-night">
          <input
            type="checkbox"
            checked={withSettings}
            onChange={(e) => setWithSettings(e.target.checked)}
            className="mt-1 size-4 accent-teal-700"
          />
          <span>
            Usar también los ajustes de la copia
            <span className="block text-sm text-ink">Horarios, recordatorios y preferencias.</span>
          </span>
        </label>
      )}
      <div className="flex flex-col gap-3">
        <Button size="lg" block onClick={confirm} disabled={busy}>
          {busy ? "Importando…" : "Importar"}
        </Button>
        <Button size="lg" variant="secondary" block onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </Sheet>
  );
}

export function PrivacySettings() {
  const settings = useSettings();
  const { show } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [pendingImport, setPendingImport] = useState<ParsedBackup | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [alsoSettings, setAlsoSettings] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const exportData = async () => {
    setExporting(true);
    try {
      const backup = await createBackup(settings);
      const result = await deliverBackup(backup);
      if (result !== "cancelled") {
        show({ title: "Copia lista", description: "Guárdala en un lugar seguro: contiene datos personales." });
      }
    } catch {
      show({ title: "No se pudo exportar", description: "Inténtalo de nuevo en un momento." });
    } finally {
      setExporting(false);
    }
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      show({ title: "Archivo demasiado grande", description: "No parece una copia de PAUSA." });
      return;
    }
    try {
      setPendingImport(parseBackup(await file.text()));
    } catch (error) {
      show({
        title: "No se pudo leer el archivo",
        description: error instanceof Error ? error.message : "Comprueba que es una copia de PAUSA.",
      });
    }
  };

  const deleteAll = async () => {
    setDeleting(true);
    try {
      await getRepository().clearAll();
      if (alsoSettings) resetSettings();
      show({ title: "Registros eliminados", description: "Este dispositivo ya no guarda tus registros." });
      setConfirmDelete(false);
    } catch {
      show({ title: "No se pudieron eliminar", description: "Inténtalo de nuevo." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SettingsSection
      id="privacidad"
      title="Privacidad y datos"
      description="Tus registros se guardan solo en este dispositivo. Tú decides qué hacer con ellos."
    >
      <div className="flex items-start gap-3 rounded-2xl bg-sage-50 p-4 text-sm leading-relaxed text-ink">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-sage-700" aria-hidden />
        <p>
          Sin cuentas, sin analítica, sin publicidad. Lo que escribes no se envía a ningún servidor ni se usa para
          entrenar modelos.
        </p>
      </div>

      <Toggle
        checked={settings.blurNotes}
        onChange={(blurNotes) => updateSettings((s) => ({ ...s, blurNotes }))}
        label="Ocultar textos personales"
        description="Difumina tus notas y respuestas hasta que las toques."
      />
      <Divider />

      <div className="space-y-3">
        <div>
          <p className="text-[15px] font-medium text-night">Copia de tus datos</p>
          <p className="mt-0.5 text-sm leading-relaxed text-ink">
            Un archivo JSON con tus registros, pausas y ajustes. Puedes importarlo en otro dispositivo.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            icon={<Download className="size-4" aria-hidden />}
            onClick={exportData}
            disabled={exporting}
          >
            {exporting ? "Preparando…" : "Exportar"}
          </Button>
          <Button
            variant="secondary"
            icon={<Upload className="size-4" aria-hidden />}
            onClick={() => fileInput.current?.click()}
          >
            Importar
          </Button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={onFile}
        />
      </div>
      <Divider />

      <div className="space-y-3">
        <div>
          <p className="text-[15px] font-medium text-night">Eliminar todos los registros</p>
          <p className="mt-0.5 text-sm leading-relaxed text-ink">
            Borra de este dispositivo tus estados, pausas y respuestas del diario. No se puede deshacer.
          </p>
        </div>
        <label className="flex items-start gap-3 text-sm text-night">
          <input
            type="checkbox"
            checked={alsoSettings}
            onChange={(e) => setAlsoSettings(e.target.checked)}
            className="mt-0.5 size-4 accent-teal-700"
          />
          Restablecer también mis ajustes (nombre, horarios y preferencias)
        </label>
        <Button variant="danger" icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setConfirmDelete(true)}>
          Eliminar mis registros
        </Button>
      </div>

      <ImportSheet pending={pendingImport} onClose={() => setPendingImport(null)} />
      <ConfirmSheet
        open={confirmDelete}
        title="¿Eliminar todos tus registros?"
        description={
          alsoSettings
            ? "Se borrarán tus registros y se restablecerán tus ajustes. Si quieres conservar una copia, expórtala antes."
            : "Se borrarán tus registros de este dispositivo. Si quieres conservar una copia, expórtala antes."
        }
        confirmLabel="Sí, eliminar"
        busy={deleting}
        onConfirm={deleteAll}
        onCancel={() => setConfirmDelete(false)}
      />
    </SettingsSection>
  );
}
