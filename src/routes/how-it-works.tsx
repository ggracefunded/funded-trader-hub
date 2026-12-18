import { createFileRoute } from "@tanstack/react-router";

import { PageHero, PublicLayout, Section } from "@/components/layout/PublicLayout";
import { CtaBand } from "@/components/marketing/CtaBand";
import { journeySteps } from "@/data/steps";
import { allowed, statusLabels, timeLimitLabel } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/how-it-works")({
  head: () => pageHead("How it works", "How GGFUNDED works: unlock capital, pass the two-step challenge, get funded and earn rewards."),
  component: HowItWorks,
});

function HowItWorks() {
  const { config } = useAppState();
  const r = config.rules;
  return (
    <PublicLayout>
      <PageHero eyebrow="How it works" title="Your skills, our risk" description="Unlock capital, trade, earn. Here is the full path from choosing your account to getting paid." />
      <div className="container-page pb-16">
        <ol className="mx-auto max-w-3xl">
          {journeySteps.map((step, i) => (
            <li key={step.title} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-5 pb-10 last:pb-0">
              {i < journeySteps.length - 1 && <span aria-hidden className="absolute left-5 top-10 h-full w-px bg-border" />}
              <span className="tabular relative grid size-10 place-items-center rounded-full border border-primary/50 bg-surface font-display text-sm font-semibold text-primary-soft">{i + 1}</span>
              <div className="pt-1.5">
                <h2 className="text-lg font-semibold">{step.title}</h2>
                <p className="mt-1.5 text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <Section eyebrow="Objectives" title="Clear objectives for every phase" className="border-t border-border py-16 sm:py-24">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Phase 1", `${r.phase1TargetPct}% profit target`, `Minimum ${r.minTradingDays} trading days`],
            ["Phase 2", `${r.phase2TargetPct}% profit target`, `Minimum ${r.minTradingDays} trading days`],
            ["Funded", `${r.profitSplitTraderPct}% profit split`, `Request rewards every ${r.rewardCycleDays} days`],
          ].map(([t, a, b]) => (
            <div key={t} className="rounded-3xl border border-border bg-surface p-7 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">{t}</p>
              <p className="mt-4 font-display text-2xl font-bold">{a}</p>
              <p className="mt-1 text-sm text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Trading rules" title="Rules you can read in 60 seconds" description="Same for every trader. No hidden rules." className="border-t border-border py-16 sm:py-24">
        <dl className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Max Daily Loss", `${Math.min(...config.plans.map((p) => p.dailyDrawdownPct))}% to ${Math.max(...config.plans.map((p) => p.dailyDrawdownPct))}%`, `Resets at ${r.dailyReset}`],
            ["Max Loss", `${Math.min(...config.plans.map((p) => p.maxDrawdownPct))}% to ${Math.max(...config.plans.map((p) => p.maxDrawdownPct))}%`, `Static, from the ${r.drawdownBasis.toLowerCase()}`],
            ["Time Limit", timeLimitLabel(config), "Pass on your own clock"],
            ["Leverage", r.leverage, "On every account"],
            ["News Trading", allowed(r.newsTrading), "Trade the releases you want"],
            ["Weekend Holding", allowed(r.weekendHolding), "Keep positions open over the weekend"],
            ["Expert Advisors", allowed(r.expertAdvisors), "Run your own strategy"],
            ["Consistency Rule", r.consistencyRule, "In the challenge and when funded"],
          ].map(([k, v, hint]) => (
            <div key={k} className="bg-surface px-6 py-5">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-display text-2xl font-bold">{v}</dd>
              <dd className="mt-1 text-xs text-muted-foreground">{hint}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section eyebrow="Account status" title="Always know where you stand" className="border-t border-border py-16 sm:py-24">
        <dl className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2">
          {(
            [
              ["active", "You are trading a phase of the challenge."],
              ["review", "Objectives are met and the trading is being checked against the rules."],
              ["payment_required", "A Pay Later balance is due before your funded account is unlocked."],
              ["funded", "The challenge is passed and your funded account is live."],
              ["breached", "A drawdown limit was exceeded and the challenge has ended."],
              ["suspended", "The account is paused while something is being looked into."],
              ["closed", "The account is no longer in use."],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="bg-surface px-5 py-4">
              <dt className="font-medium">{statusLabels[k]}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <CtaBand />
    </PublicLayout>
  );
}
