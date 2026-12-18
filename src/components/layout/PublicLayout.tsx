import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="-mt-[4.75rem] flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-xs font-semibold uppercase tracking-[0.22em] text-orange", className)}>{children}</p>;
}

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="bg-hero absolute inset-0" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-background" />
      <div className="container-page relative flex flex-col items-center pb-16 pt-36 text-center sm:pb-20 sm:pt-44">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold text-balance sm:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground text-balance">{description}</p>
        {children}
      </div>
    </section>
  );
}

export function Section({ eyebrow, title, description, children, className, id }: { eyebrow?: string; title: string; description?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={className ?? "py-16 sm:py-24"}>
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 className="mt-3 text-3xl font-bold text-balance sm:text-5xl">{title}</h2>
          {description && <p className="mt-4 text-lg text-muted-foreground text-balance">{description}</p>}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
