/** Experiencias inmersivas (rutinas y «Necesito parar»): sin navegación inferior. */
export default function FocusLayout({ children }: LayoutProps<"/">) {
  return <main className="min-h-dvh">{children}</main>;
}
