"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";

interface ExitSheetProps {
  open: boolean;
  hasWritten: boolean;
  onStay: () => void;
  onExit: (keepNotes: boolean) => void;
}

/** Salir sin penalización: no se pierde nada ni se rompe ninguna «racha». */
export function ExitSheet({ open, hasWritten, onStay, onExit }: ExitSheetProps) {
  const [keepNotes, setKeepNotes] = useState(true);
  return (
    <Sheet
      open={open}
      onClose={onStay}
      title="¿Terminar aquí?"
      description="Está bien parar cuando lo necesites. Puedes volver en cualquier momento."
    >
      {hasWritten && (
        <label className="mb-5 flex items-center gap-3 rounded-2xl bg-beige-50 p-4 text-[15px] text-night">
          <input
            type="checkbox"
            checked={keepNotes}
            onChange={(e) => setKeepNotes(e.target.checked)}
            className="size-5 accent-teal-700"
          />
          Guardar lo que he escrito en mi diario
        </label>
      )}
      <div className="flex flex-col gap-3">
        <Button size="lg" block onClick={onStay}>
          Seguir con la pausa
        </Button>
        <Button size="lg" variant="secondary" block onClick={() => onExit(hasWritten && keepNotes)}>
          Terminar ahora
        </Button>
      </div>
    </Sheet>
  );
}
