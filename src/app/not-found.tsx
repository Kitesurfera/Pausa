import { ButtonLink } from "@/components/ui/Button";
import { LogoMark } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-12" />
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Esta página no existe</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink">Puede que el enlace haya cambiado. Volvamos a un lugar tranquilo.</p>
      <ButtonLink href="/" size="lg" className="mt-6">
        Ir al inicio
      </ButtonLink>
    </main>
  );
}
