"use client";

import type { ReactNode } from "react";
import { LocalReminders } from "@/components/notifications/LocalReminders";
import { PushSync } from "@/components/notifications/PushSync";
import { PwaSetup } from "@/components/pwa/PwaSetup";
import { ToastProvider } from "@/components/ui/Toast";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <PwaSetup />
      <PushSync />
      <LocalReminders />
    </ToastProvider>
  );
}
