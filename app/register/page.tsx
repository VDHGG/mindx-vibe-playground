"use client";

import { SoftGateDesktop } from "@/components/SoftGateDesktop";
import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <SoftGateDesktop>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <AuthForm mode="register" />
      </div>
    </SoftGateDesktop>
  );
}
