import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Layers, Rocket, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usd0, usdAuto } from "@/lib/format";
import { modelTargets, promoPct } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import type { ModelId } from "@/types";

import { usePrice } from "./PromoCode";

const meta: Record<ModelId, { icon: typeof Zap; badge: string | null }> = {
  "one-step": { icon: Zap, badge: null },
  "two-step": { icon: Layers, badge: "Most popular" },
  instant: { icon: Rocket, badge: "Fastest" },
};

/** The three ways to get funded, side by side. Every figure comes from the challenge config. */
export function ModelCards() {
  const { config } = useAppState();
  const { applied, code, from } = usePrice();
  const r = config.rules;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {config.models.map((m) => {
        const targets = modelTargets(config, m.id);
        const { icon: Icon, badge } = meta[m.id];
        const featured = m.id === "two-step";
        const points =
          targets.length === 0
            ? ["No challenge and no profit target", "Funded from your first trade", `${r.profitSplitTraderPct}% profit split`, `Rewards every ${r.rewardCycleDays} days`]
            : [
                targets.length === 1 ? `One phase: ${targets[0]}% profit target` : targets.map((t, i) => `Phase ${i + 1}: ${t}%`).join(" · "),
                `Minimum ${r.minTradingDays} trading days${targets.length > 1 ? " per phase" : ""}`,
                r.maxTradingPeriodDays === null ? "Unlimited trading period" : `${r.maxTradingPeriodDays} days to pass`,
                `Start for ${usd0(config.payLater.activationFeeUsd)} with Pay Later`,
              ];
        return (
          <article key={m.id} className={cn("group relative flex flex-col rounded-[2rem] border bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow sm:p-8", featured ? "border-primary/60 shadow-glow" : "border-border")}>
            <div className="flex items-center justify-between gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary-soft">
                <Icon className="size-6" />
              </span>
              {badge && <span className={cn("rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider", featured ? "bg-orange text-orange-foreground" : "border border-border text-muted-foreground")}>{badge}</span>}
            </div>
            <h3 className="mt-6 text-2xl font-bold">{m.name}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{m.tagline}</p>
            <p className="mt-6 text-sm text-muted-foreground">
              From <span className="tabular font-display text-4xl font-extrabold text-foreground">{usdAuto(from(m.id))}</span>
            </p>
            {applied && (
              <p className="mt-2 text-xs font-semibold text-success">
                {promoPct(config, m.id)}% off with code <span className="tabular">{code}</span>, already applied
              </p>
            )}
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {points.map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                    <Check className="size-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <Button asChild variant={featured ? "cta" : "glass"} size="lg" className="mt-8 w-full">
              <Link to="/checkout" search={{ model: m.id }}>
                Get {m.name} <ArrowRight />
              </Link>
            </Button>
          </article>
        );
      })}
    </div>
  );
}
