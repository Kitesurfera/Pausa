import { Phone, ShieldAlert } from "lucide-react";
import { cx } from "@/lib/cx";

/**
 * Aviso de seguridad. PAUSA no es un servicio médico y no debe usarse ante una urgencia.
 * `compact`: versión plegable para no interrumpir la pausa, siempre accesible.
 */
export function SafetyNotice({ compact = false, className }: { compact?: boolean; className?: string }) {
  const body = (
    <>
      <p>
        <strong className="font-semibold text-night">PAUSA es una herramienta de bienestar, no un servicio médico.</strong>
      </p>
      <p className="mt-2">
        La presión o el dolor en el pecho no deben atribuirse automáticamente a la ansiedad. Si aparecen síntomas
        nuevos, intensos o persistentes, o presión en el pecho acompañada de falta de aire, sudor frío, náuseas,
        mareo o dolor que se extiende al brazo, la espalda o la mandíbula, busca atención médica urgente y{" "}
        <strong className="font-semibold text-night">llama al 112</strong>.
      </p>
      <a
        href="tel:112"
        className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-[#9a3b3b] px-5 text-[15px] font-medium text-white hover:bg-[#843232]"
      >
        <Phone aria-hidden className="size-4" />
        Llamar al 112
      </a>
    </>
  );

  if (compact) {
    return (
      <details
        className={cx(
          "group rounded-3xl border border-[#ecd9c9] bg-[#fbf6f1]/90 px-4 py-3 text-sm leading-relaxed text-ink",
          className,
        )}
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-night [&::-webkit-details-marker]:hidden">
          <ShieldAlert aria-hidden className="size-4 shrink-0 text-[#a0663a]" />
          <span className="flex-1">No es un servicio médico. Si tienes dolor en el pecho, lee esto.</span>
          <span className="text-xs text-teal-700 group-open:hidden">Ver</span>
        </summary>
        <div className="mt-3">{body}</div>
      </details>
    );
  }

  return (
    <aside
      role="note"
      aria-label="Aviso de seguridad"
      className={cx("rounded-3xl border border-[#ecd9c9] bg-[#fbf6f1] p-4 text-sm leading-relaxed text-ink", className)}
    >
      <p className="mb-2 flex items-center gap-2 font-semibold text-night">
        <ShieldAlert aria-hidden className="size-4 text-[#a0663a]" />
        Importante
      </p>
      {body}
    </aside>
  );
}
