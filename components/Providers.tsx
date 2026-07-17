"use client";

import { AuthProvider } from "@/components/AuthProvider";
import { GameShell } from "@/components/GameShell";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <GameShell>{children}</GameShell>
    </AuthProvider>
  );
}
