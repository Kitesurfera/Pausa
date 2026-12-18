"use client";

import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

/** Área de texto con el estilo del reproductor. */
export function ThemedTextArea({
  fieldClass,
  className,
  ...rest
}: ComponentProps<"textarea"> & { fieldClass: string }) {
  return (
    <textarea
      rows={4}
      maxLength={2000}
      className={cx(
        "w-full resize-none rounded-3xl border px-5 py-4 text-[17px] leading-relaxed outline-none focus:ring-4",
        fieldClass,
        className,
      )}
      {...rest}
    />
  );
}
