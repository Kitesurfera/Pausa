import { BottomNav } from "@/components/layout/BottomNav";

export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative min-h-dvh">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(70%_60%_at_15%_0%,rgb(168_185_165/0.28),transparent),radial-gradient(60%_55%_at_95%_5%,rgb(184_176_213/0.22),transparent)]"
      />
      <main
        id="contenido"
        className="relative mx-auto w-full max-w-lg px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)]"
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
