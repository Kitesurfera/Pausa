import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  const headingId = id ? `${id}-titulo` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-6">
      <div className="mb-3 px-1">
        <h2 id={headingId} className="text-[17px] font-semibold tracking-tight">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-ink">{description}</p>}
      </div>
      <Card className="space-y-5">{children}</Card>
    </section>
  );
}

export function Divider() {
  return <hr className="border-beige-100" />;
}
