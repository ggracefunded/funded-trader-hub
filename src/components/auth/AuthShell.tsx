import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/layout/Logo";
import { RiskDisclosure } from "@/components/layout/SiteFooter";
import { Note } from "@/components/shared/ui";

export function AuthShell({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <div aria-hidden className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <header className="container-page relative flex h-16 items-center">
        <Link to="/" aria-label="GGFUNDED home">
          <Logo />
        </Link>
      </header>
      <main className="relative flex flex-1 items-start justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="rounded-xl border border-border bg-surface p-7 shadow-card">
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            <Note tone="amber" className="mt-5">Demo sign-in. No real account exists; any valid-looking details will work.</Note>
            <div className="mt-6">{children}</div>
          </div>
          <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>
          <RiskDisclosure className="mt-8 text-center text-xs leading-relaxed text-muted-foreground" />
        </div>
      </main>
    </div>
  );
}
