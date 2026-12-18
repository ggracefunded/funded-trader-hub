import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAppState } from "@/store/app-state";

export function CtaBand({ title = "Your skills. Our risk.", description = "Read the rules before you pay. Then pick your account and get funded." }: { title?: string; description?: string }) {
  const { config } = useAppState();
  const fee = config.payLater.activationFeeUsd;
  return (
    <section className="px-3 pb-16 sm:pb-24">
      <div className="relative mx-auto w-full max-w-[76rem] overflow-hidden rounded-[2rem] border border-border bg-surface">
        <div aria-hidden className="bg-hero absolute inset-0" />
        <div className="relative flex flex-col items-center px-6 py-16 text-center sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange">Your move</p>
          <h2 className="mt-4 max-w-2xl text-4xl font-bold text-balance sm:text-6xl">{title}</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground text-balance">{description}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="cta" size="xl">
              <Link to="/checkout">
                Get Funded <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="glass" size="xl">
              <Link to="/checkout" search={{ pay: "later" }}>
                Start for ${fee}
              </Link>
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["One-time fee, no recurring costs", "Only pay the full fee after you pass", "Every rule on screen before you buy"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="size-4 text-success" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
