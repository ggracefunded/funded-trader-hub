import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pct, sizeLabel, usd0, usdAuto } from "@/lib/format";
import { clampQuantity, modelTargets, orderTotals, timeLimitLabel } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";

import { PromoCode, usePrice } from "./PromoCode";
import type { ModelId, PlanId } from "@/types";

const label = "text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground";
const chip = (on: boolean) =>
  cn(
    "rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
    on ? "border-primary bg-primary/15 shadow-glow" : "border-border bg-background/40 hover:border-primary/50",
  );

/**
 * "Choose your account" builder: challenge type, plan, size, quantity and payment on the left, live rules and price on the right.
 * Size and payment are controlled so a page can keep them in the URL.
 */
export function AccountConfigurator({ size, payLater, onSize, onPayLater }: { size: number; payLater: boolean; onSize: (size: number) => void; onPayLater: (payLater: boolean) => void }) {
  const { config } = useAppState();
  const { applied, price } = usePrice();
  const [planId, setPlanId] = useState<PlanId>("delta");
  const [modelId, setModelId] = useState<ModelId>("two-step");
  const [quantity, setQuantity] = useState(1);
  const plan = config.plans.find((p) => p.id === planId) ?? config.plans[0];
  if (!plan) return null;

  const model = config.models.find((m) => m.id === modelId) ?? config.models[0];
  if (!model) return null;

  const r = config.rules;
  const targets = modelTargets(config, model.id);
  const later = payLater && model.payLater;
  const pay = orderTotals(config, { planId: plan.id, size, modelId: model.id, quantity, payLater: later, promoApplied: applied });
  const perPhase = targets.length > 1 ? " per phase" : "";
  const money = (p: number) => usd0((size * p) / 100);

  const challengeRules: [string, string][] = [
    ...(targets.length ? targets.map((t, i): [string, string] => [targets.length > 1 ? `Profit Target Phase ${i + 1}` : "Profit Target", pct(t, 0)]) : ([["Profit Target", "None"]] as [string, string][])),
    ["Max Daily Loss", `${pct(plan.dailyDrawdownPct, 0)} · ${money(plan.dailyDrawdownPct)}`],
    ["Max Loss", `${pct(plan.maxDrawdownPct, 0)} · ${money(plan.maxDrawdownPct)}`],
    ["Min Trading Days", targets.length ? `${r.minTradingDays}${perPhase}` : "None"],
    ["Time Limit", timeLimitLabel(config)],
    ["Leverage", r.leverage],
  ];
  const fundedRules: [string, string][] = [
    ["Profit Split", `${r.profitSplitTraderPct}%`],
    ["Max Daily Loss", `${pct(plan.dailyDrawdownPct, 0)} · ${money(plan.dailyDrawdownPct)}`],
    ["Max Loss", `${pct(plan.maxDrawdownPct, 0)} · ${money(plan.maxDrawdownPct)}`],
    ["Drawdown Type", "Static"],
    ["Rewards", `Every ${r.rewardCycleDays} days`],
    ["Consistency Rule", r.consistencyRule],
    ["Daily Reset", r.dailyReset],
  ];

  return (
    <div className="glass-card overflow-hidden rounded-[2rem] bg-surface/70">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-8 p-6 sm:p-9">
          <div>
            <p className={label}>Challenge type</p>
            <div role="group" aria-label="Challenge type" className="mt-3 grid gap-3 sm:grid-cols-3">
              {config.models.map((m) => (
                <button key={m.id} type="button" aria-pressed={m.id === model.id} onClick={() => setModelId(m.id)} className={chip(m.id === model.id)}>
                  <span className="font-display text-lg font-bold">{m.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{m.tagline}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className={label}>Plan</p>
            <div role="group" aria-label="Plan" className="mt-3 grid gap-3 sm:grid-cols-3">
              {config.plans.map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === plan.id} onClick={() => setPlanId(p.id)} className={chip(p.id === plan.id)}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold">{p.name}</span>
                    {p.id === "delta" && <span className="rounded-full bg-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-foreground">Popular</span>}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {p.dailyDrawdownPct}% daily · {p.maxDrawdownPct}% max loss
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className={label}>Account size</p>
              <div role="group" aria-label="Account size" className="mt-3 flex flex-wrap gap-2">
                {config.sizes.filter((s) => s.priced).map((s) => (
                  <button key={s.size} type="button" aria-pressed={s.size === size} onClick={() => onSize(s.size)} className={cn(chip(s.size === size), "px-3.5 py-2.5")}>
                    <span className="block font-display font-bold">{sizeLabel(s.size)}</span>
                    <span className="tabular block text-[11px] text-muted-foreground">{(() => { const f = price(plan.id, s.size, model.id); return f === null ? "—" : usdAuto(f.fee); })()}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className={label}>Payment</p>
              <div role="group" aria-label="Payment option" className="mt-3 inline-flex rounded-full border border-border bg-background/40 p-1">
                {[false, true].map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    aria-pressed={opt === later}
                    disabled={opt && !model.payLater}
                    onClick={() => onPayLater(opt)}
                    className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40", opt === later ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
                  >
                    {opt ? "Pay Later" : "Pay in full"}
                  </button>
                ))}
              </div>
              {!model.payLater && <p className="mt-2 max-w-44 text-xs text-muted-foreground">Pay Later is for challenges. {model.name} is paid in full.</p>}
            </div>
          </div>

          <ul className="flex flex-wrap gap-2 text-sm">
            {[
              ["News Trading", r.newsTrading],
              ["Weekend Holding", r.weekendHolding],
              ["Expert Advisors", r.expertAdvisors],
              ["Unlimited Trading Period", r.maxTradingPeriodDays === null],
            ]
              .filter(([, on]) => on)
              .map(([t]) => (
                <li key={String(t)} className="flex items-center gap-1.5 rounded-full border border-border bg-background/40 px-3 py-1.5 font-medium">
                  <Check className="size-3.5 text-success" />
                  {t}
                </li>
              ))}
          </ul>

          <div className="grid gap-6 md:grid-cols-2">
            {(
              [
                [targets.length ? "Challenge rules" : "Account rules", challengeRules],
                ["Funded & reward rules", fundedRules],
              ] as const
            ).map(([title, rows]) => (
              <div key={title} className="rounded-2xl border border-border bg-background/40 p-5">
                <p className="text-sm font-semibold">{title}</p>
                <dl className="mt-3 divide-y divide-border/60 text-sm">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="tabular text-right font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>

        <aside className="flex flex-col border-t border-border bg-background/50 p-6 sm:p-9 lg:border-l lg:border-t-0">
          <p className={label}>Your account</p>
          <p className="mt-3 font-display text-2xl font-bold">
            {plan.name} {sizeLabel(size)}
          </p>
          <p className="text-sm text-muted-foreground">{targets.length ? `${model.name} challenge` : model.name}</p>

          <div className="mt-6 flex items-center justify-between gap-4">
            <p className={label}>Accounts</p>
            <div role="group" aria-label="Number of accounts" className="inline-flex items-center gap-1 rounded-full border border-border bg-background/40 p-1">
              <button type="button" aria-label="Remove one account" disabled={quantity <= 1} onClick={() => setQuantity(clampQuantity(config, quantity - 1))} className="grid size-8 place-items-center rounded-full transition-colors hover:bg-surface-2 disabled:opacity-40">
                <Minus className="size-4" />
              </button>
              <span aria-live="polite" className="tabular w-7 text-center font-display font-bold">{quantity}</span>
              <button type="button" aria-label="Add one account" disabled={quantity >= config.maxAccountsPerOrder} onClick={() => setQuantity(clampQuantity(config, quantity + 1))} className="grid size-8 place-items-center rounded-full transition-colors hover:bg-surface-2 disabled:opacity-40">
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-6 border-y border-border py-6">
            {pay ? (
              <>
                {pay.discount > 0 && (
                  <p className="mb-1 flex flex-wrap items-center gap-2 text-sm">
                    <s className="tabular text-muted-foreground"><span className="sr-only">Was </span>{usdAuto(pay.listTotal)}</s>
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-bold text-success">−{pay.discountPct}%</span>
                  </p>
                )}
                <p className="tabular font-display text-6xl font-extrabold">{usdAuto(pay.dueNow)}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {later ? `Today. ${usdAuto(pay.dueAfterPassing)} only after you pass` : model.payLater ? `One-time fee · or start for ${usd0(config.payLater.activationFeeUsd * quantity)}` : "One-time fee"}
                  {quantity > 1 && ` · ${quantity} accounts`}
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-3xl font-bold">Not available</p>
                <p className="mt-2 text-sm text-muted-foreground">Pick another account size to see the fee.</p>
              </>
            )}
            <PromoCode modelId={model.id} className="mt-5" />
          </div>

          <ul className="mt-6 flex-1 space-y-3 text-sm">
            {[`${r.profitSplitTraderPct}% profit split`, "One-time fee, no recurring costs", "You're not liable for any losses", `Up to ${config.maxAccountsPerOrder} accounts in one order`].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                  <Check className="size-3" />
                </span>
                {t}
              </li>
            ))}
          </ul>

          {pay ? (
            <Button asChild variant="cta" size="xl" className="mt-8 w-full">
              <Link to="/checkout" search={{ model: model.id, plan: plan.id, size, ...(quantity > 1 ? { qty: quantity } : {}), ...(later ? { pay: "later" } : {}) }}>
                Get Funded <ArrowRight />
              </Link>
            </Button>
          ) : (
            <Button variant="glass" size="xl" className="mt-8 w-full" onClick={() => onSize(5000)}>
              Switch to $5K
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
