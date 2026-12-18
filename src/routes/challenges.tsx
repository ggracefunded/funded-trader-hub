import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { z } from "zod";

import { PageHero, PublicLayout, Section } from "@/components/layout/PublicLayout";
import { CtaBand } from "@/components/marketing/CtaBand";
import { AccountConfigurator } from "@/components/marketing/AccountConfigurator";
import { PriceTag, usePrice } from "@/components/marketing/PromoCode";
import { Button } from "@/components/ui/button";
import { pct, sizeLabel, usd0, usdAuto } from "@/lib/format";
import { allowed, paymentBreakdown, promoPct, timeLimitLabel } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/challenges")({
  validateSearch: z.object({ size: z.number().optional().catch(undefined), pay: z.string().optional().catch(undefined) }),
  head: () => pageHead("Challenges & pricing", "Choose your GGFUNDED account: ALPHA, DELTA or OMEGA two-step challenges from $5K to $200K, from $15, or start for $5 with Pay Later."),
  component: Challenges,
});

function Challenges() {
  const { config } = useAppState();
  const { applied, code, price } = usePrice();
  const challengeFee = (_c: typeof config, planId: Parameters<typeof price>[0], sz: number) => price(planId, sz)?.fee ?? null;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const size = config.sizes.find((s) => s.size === search.size)?.size ?? 5000;
  const payLater = search.pay === "later";
  const r = config.rules;

  const rows: { label: string; values: string[] }[] = [
    { label: "One-time fee", values: config.plans.map((p) => { const f = challengeFee(config, p.id, size); return f === null ? "—" : usdAuto(f); }) },
    { label: "Today with Pay Later", values: config.plans.map((p) => { const f = challengeFee(config, p.id, size); return f === null ? "—" : usd0(paymentBreakdown(config, f, true).dueNow); }) },
    { label: "After you pass (Pay Later)", values: config.plans.map((p) => { const f = challengeFee(config, p.id, size); return f === null ? "—" : usdAuto(paymentBreakdown(config, f, true).dueAfterPassing); }) },
    { label: "Account size", values: config.plans.map(() => sizeLabel(size)) },
    { label: "Challenge type", values: config.plans.map(() => r.challengeType) },
    { label: "Profit Target Phase 1", values: config.plans.map(() => pct(r.phase1TargetPct, 0)) },
    { label: "Profit Target Phase 2", values: config.plans.map(() => pct(r.phase2TargetPct, 0)) },
    { label: "Max Daily Loss", values: config.plans.map((p) => pct(p.dailyDrawdownPct, 0)) },
    { label: "Max Loss", values: config.plans.map((p) => pct(p.maxDrawdownPct, 0)) },
    { label: "Min Trading Days", values: config.plans.map(() => `${r.minTradingDays} per phase`) },
    { label: "Time Limit", values: config.plans.map(() => timeLimitLabel(config)) },
    { label: "Drawdown Type", values: config.plans.map(() => "Static") },
    { label: "Daily Reset", values: config.plans.map(() => r.dailyReset) },
    { label: "Leverage", values: config.plans.map(() => r.leverage) },
    { label: "News Trading", values: config.plans.map(() => allowed(r.newsTrading)) },
    { label: "Weekend Holding", values: config.plans.map(() => allowed(r.weekendHolding)) },
    { label: "Expert Advisors", values: config.plans.map(() => allowed(r.expertAdvisors)) },
    { label: "Consistency Rule", values: config.plans.map(() => r.consistencyRule) },
    { label: "Profit Split", values: config.plans.map(() => `${r.profitSplitTraderPct}%`) },
    { label: "Rewards", values: config.plans.map(() => `Every ${r.rewardCycleDays} days`) },
    { label: "Reward Methods", values: config.plans.map(() => r.rewardMethods) },
  ];

  return (
    <PublicLayout>
      <PageHero eyebrow="Configure your challenge" title="Choose your account" description="Same profit targets on every account. You pick the drawdown room. Every rule and fee on screen before you buy." />

      <div className="container-page pb-6">
        <AccountConfigurator
          size={size}
          payLater={payLater}
          onSize={(next) => navigate({ to: ".", search: (prev) => ({ ...prev, size: next }), replace: true, resetScroll: false })}
          onPayLater={(later) => navigate({ to: ".", search: (prev) => ({ ...prev, pay: later ? "later" : undefined }), replace: true, resetScroll: false })}
        />
      </div>

      <Section eyebrow="Pricing" title="Every size, every account" description="One-time fees. Or start any of them for $5 with Pay Later." className="border-t border-border py-16 sm:py-24">
        <p className="mb-4 text-sm text-muted-foreground">
          {applied ? (
            <>
              Two-Step prices with code <strong className="tabular font-semibold text-success">{code}</strong> applied: {promoPct(config, "two-step")}% off. One-Step and Instant Funding get {promoPct(config, "one-step")}% off.
            </>
          ) : (
            <>Prices without a discount code. Add {code} in the account builder above for {promoPct(config, "two-step")}% off.</>
          )}
        </p>
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">One-time fee for each account size and model</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-5 py-4 text-left font-medium text-muted-foreground">Account size</th>
                {config.plans.map((p) => (
                  <th key={p.id} scope="col" className="px-5 py-4 text-left font-display text-base font-semibold">
                    {p.name}
                    <span className="block text-xs font-normal text-muted-foreground">{p.dailyDrawdownPct}% daily · {p.maxDrawdownPct}% max loss</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {config.sizes.filter((s) => s.priced).map((s) => (
                <tr key={s.size} className={s.size === size ? "border-b border-border/60 bg-primary/10 last:border-0" : "border-b border-border/60 last:border-0"}>
                  <th scope="row" className="px-5 py-3.5 text-left font-display font-semibold">{sizeLabel(s.size)}</th>
                  {config.plans.map((p) => {
                    const f = price(p.id, s.size);
                    return (
                      <td key={p.id} className="tabular px-5 py-3.5 font-medium">{f === null ? "—" : <PriceTag list={f.list} fee={f.fee} />}</td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section eyebrow="Compare" title="Three accounts, side by side" className="border-t border-border py-16 sm:py-24">
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">Comparison of ALPHA, DELTA and OMEGA for the {sizeLabel(size)} account</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-5 py-4 text-left font-medium text-muted-foreground">{sizeLabel(size)} account</th>
                {config.plans.map((p) => (
                  <th key={p.id} scope="col" className="px-5 py-4 text-left font-display text-base font-semibold">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="px-5 py-3.5 text-left font-normal text-muted-foreground">{row.label}</th>
                  {row.values.map((v, i) => (
                    <td key={i} className="tabular px-5 py-3.5 font-medium">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="pay-later" eyebrow="Pay Later" title="Pay $5 to start" description="Start today for $5 and pay the rest only after you pass." className="border-t border-border py-16 sm:py-24">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["1", `Pay ${usd0(config.payLater.activationFeeUsd)} today`, "A non-refundable activation fee unlocks your challenge."],
            ["2", "Pass on your own clock", "Same targets and drawdown limits as paying in full."],
            ["3", "Get funded", "Pay the rest of the fee only once you pass. If you do not pass, the $5 is all you ever spend."],
          ].map(([n, t, b]) => (
            <div key={n} className="rounded-3xl border border-border bg-surface p-7">
              <span className="tabular font-display text-sm font-semibold text-orange">0{n}</span>
              <h3 className="mt-3 text-xl font-bold">{t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild variant="glass">
            <Link to="/legal/$slug" params={{ slug: "pay-later" }}>
              Pay Later terms <ArrowRight />
            </Link>
          </Button>
        </div>
      </Section>

      <CtaBand />
    </PublicLayout>
  );
}
