"use client";

import { Button } from "./Button";
import { Sheet } from "./Sheet";

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}

export function ConfirmSheet({ open, title, description, confirmLabel, onConfirm, onCancel, busy }: ConfirmSheetProps) {
  return (
    <Sheet open={open} onClose={onCancel} title={title} description={description}>
      <div className="flex flex-col gap-3">
        <Button size="lg" variant="danger" block onClick={onConfirm} disabled={busy}>
          {busy ? "Un momento…" : confirmLabel}
        </Button>
        <Button size="lg" variant="secondary" block onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </Sheet>
  );
}
