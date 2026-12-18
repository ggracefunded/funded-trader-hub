import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Bitcoin, Check, DollarSign, Gauge, Gem, KeyRound, LayoutDashboard, Receipt, ShieldCheck, TrendingUp, Wallet } from "lucide-react";

import { Eyebrow, PublicLayout, Section } from "@/components/layout/PublicLayout";
import { AccountConfigurator } from "@/components/marketing/AccountConfigurator";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { Button } from "@/components/ui/button";
import { brand, instruments } from "@/config/brand";
import { faqItems } from "@/data/faq";
import { headlineSteps } from "@/data/steps";
import { HeroChart } from "@/components/marketing/HeroChart";
import { HeroFilm } from "@/components/marketing/HeroFilm";
import { usd0 } from "@/lib/format";
import { lowestFee as lowestFeeOf } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/")({
  head: () => pageHead("Trade our capital, earn real rewards", brand.subheadline),
  component: Index,
});

const marketMeta = {
  Forex: { icon: DollarSign, body: "Majors and minors" },
  Metals: { icon: Gem, body: "Gold and silver" },
  Indices: { icon: BarChart3, body: "US and European indices" },
  Crypto: { icon: Bitcoin, body: "Bitcoin and Ethereum" },
} as const;

const stepIcons = [KeyRound, TrendingUp, Wallet] as const;

function Index() {
  const { config } = useAppState();
  const [size, setSize] = useState(5000);
  const [payLater, setPayLater] = useState(false);
  const r = config.rules;
  const lowestFee = lowestFeeOf(config);
  const largest = Math.max(...config.sizes.filter((s) => s.priced).map((s) => s.size));
  const startFee = usd0(config.payLater.activationFeeUsd);
  const maxDd = Math.max(...config.plans.map((p) => p.maxDrawdownPct));

  return (
    <PublicLayout>
      <section className="relative overflow-hidden">
        <div aria-hidden className="bg-hero absolute inset-0" />
        <HeroFilm className="absolute inset-0 opacity-45 mix-blend-screen [mask-image:linear-gradient(to_bottom,black_55%,transparent)] lg:opacity-60" />
        <div aria-hidden className="bg-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_65%)]" />
        <HeroChart className="absolute inset-x-0 top-24 h-[30rem] opacity-35 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)] lg:top-20 lg:h-[40rem] lg:opacity-90 lg:[mask-image:linear-gradient(to_right,transparent_34%,black_74%)]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-background" />

        <div className="container-page relative grid items-center gap-14 pb-16 pt-36 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:pb-24 lg:pt-48">
          <div>
            <Eyebrow>Forex, metals, indices &amp; crypto prop firm</Eyebrow>
            <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl">
              Trade our capital.
              <br />
              <span className="text-gradient">Earn real rewards.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">
              Our capital, your profits. Get funded from {usd0(lowestFee)} and keep {r.profitSplitTraderPct}% of what you make.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild variant="cta" size="xl">
                <Link to="/checkout">
                  Get Funded <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="glass" size="xl">
                <Link to="/checkout" search={{ pay: "later" }}>
                  Start for {startFee}
                </Link>
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["One-time fee", "No recurring costs", "You're not liable for losses"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="size-4 text-success" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product illustration: what a funded account looks like in the dashboard. */}
          <div aria-hidden className="relative mx-auto w-full max-w-md lg:ml-auto">
            <div className="absolute -inset-10 rounded-full bg-primary/25 blur-3xl" />
            <div className="glass-card hero-float relative rounded-[2rem] p-6 sm:p-7">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-semibold">
                  <span className="size-2 animate-pulse rounded-full bg-success" /> OMEGA $5K
                </span>
                <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-semibold text-success">Funded</span>
              </div>
              <p className="mt-8 text-sm text-muted-foreground">Trading Account Balance</p>
              <p className="tabular mt-1 font-display text-5xl font-extrabold sm:text-6xl">$5,412.50</p>
              <p className="tabular mt-2 text-sm font-medium text-success">+$412.50 · +8.25%</p>
              <svg viewBox="0 0 320 90" className="mt-6 w-full text-primary-soft" fill="none">
                <path d="M0 78 C30 70 44 74 66 60 S104 66 128 46 168 52 190 34 232 40 254 20 300 22 320 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M0 78 C30 70 44 74 66 60 S104 66 128 46 168 52 190 34 232 40 254 20 300 22 320 6 V90 H0Z" fill="currentColor" opacity="0.12" />
              </svg>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-border bg-background/50 p-3.5">
                  <p className="text-xs text-muted-foreground">Profit split</p>
                  <p className="tabular mt-1 font-display text-xl font-bold">{r.profitSplitTraderPct}%</p>
                </div>
                <div className="rounded-2xl border border-border bg-background/50 p-3.5">
                  <p className="text-xs text-muted-foreground">Your share</p>
                  <p className="tabular mt-1 font-display text-xl font-bold">{usd0((412.5 * r.profitSplitTraderPct) / 100)}</p>
                </div>
              </div>
              <div className="mt-4 grid h-12 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">Request Reward</div>
            </div>
          </div>
        </div>

        <div className="container-page relative pb-16">
          <dl className="glass-card grid divide-y divide-border rounded-3xl sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {[
              ["Challenge fee from", usd0(lowestFee)],
              ["Profit split", `${r.profitSplitTraderPct}%`],
              ["Accounts up to", `$${largest / 1000}K`],
              ["Max loss up to", `${maxDd}%`],
            ].map(([k, v]) => (
              <div key={k} className="px-7 py-6">
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="tabular mt-1 font-display text-3xl font-bold sm:text-4xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section id="accounts" eyebrow="Configure your challenge" title="Choose your account" description="Every target, drawdown and fee on screen before you spend anything.">
        <AccountConfigurator size={size} payLater={payLater} onSize={setSize} onPayLater={setPayLater} />
      </Section>

      <Section eyebrow="How it works" title="Your skills, our risk" description="Trade with our capital and get paid real rewards." className="border-t border-border py-16 sm:py-24">
        <ol className="grid gap-5 md:grid-cols-3">
          {headlineSteps.map((step, i) => {
            const Icon = stepIcons[i] ?? KeyRound;
            return (
              <li key={step.title} className="relative overflow-hidden rounded-3xl border border-border bg-surface p-7">
                <span aria-hidden className="tabular absolute -right-2 -top-6 font-display text-[7rem] font-extrabold leading-none text-foreground/5">
                  0{i + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary-soft">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-6 text-2xl font-bold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.body}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild variant="cta" size="lg">
            <Link to="/checkout">Get Funded</Link>
          </Button>
          <Button asChild variant="glass" size="lg">
            <Link to="/how-it-works">Learn More</Link>
          </Button>
        </div>
      </Section>

      <Section eyebrow="Markets" title="Trade any market" description="Forex, metals, indices and crypto, all in one place." className="border-t border-border py-16 sm:py-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(marketMeta) as (keyof typeof marketMeta)[]).map((group) => {
            const { icon: Icon, body } = marketMeta[group];
            return (
              <div key={group} className="rounded-3xl border border-border bg-surface p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary-soft">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-xl font-bold">{group}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {instruments
                    .filter((inst) => inst.group === group)
                    .map((inst) => (
                      <li key={inst.symbol} className="rounded-full border border-border bg-background/50 px-2.5 py-1 text-xs font-medium">
                        {inst.symbol}
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Why GGFUNDED" title="Why traders choose GGFUNDED" description="Built for traders who want clear rules and a fair shot." className="border-t border-border py-16 sm:py-24">
        <div className="grid gap-5 md:grid-cols-6">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 md:col-span-4">
            <div aria-hidden className="bg-hero absolute inset-0 opacity-70" />
            <div className="relative">
              <Eyebrow>Profit split</Eyebrow>
              <p className="tabular mt-4 font-display text-7xl font-extrabold sm:text-8xl">{r.profitSplitTraderPct}%</p>
              <h3 className="mt-4 text-2xl font-bold">Keep {r.profitSplitTraderPct}% of your wins</h3>
              <p className="mt-2 max-w-md text-muted-foreground">No tier system buried in fine print. The split is on the pricing card before you buy.</p>
            </div>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-8 md:col-span-2">
            <span className="grid size-11 place-items-center rounded-2xl bg-orange/15 text-orange">
              <Wallet className="size-5" />
            </span>
            <p className="tabular mt-6 font-display text-5xl font-extrabold">{startFee}</p>
            <h3 className="mt-3 text-xl font-bold">Pay {startFee} to start</h3>
            <p className="mt-2 text-sm text-muted-foreground">Start today for {startFee} and pay the rest only after you pass.</p>
          </div>
          {[
            { icon: Receipt, title: "One-time fees", body: "No recurring costs. No subscriptions. Pay once for your challenge." },
            { icon: ShieldCheck, title: "Simple rules", body: "Clear objectives for every account. Same for every trader, no hidden rules." },
            { icon: Gauge, title: "Pick your drawdown", body: `Three accounts with the same targets and up to ${maxDd}% max loss.` },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-3xl border border-border bg-surface p-8 md:col-span-2">
              <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary-soft">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
          <div className="grid items-center gap-8 rounded-3xl border border-border bg-surface p-8 md:col-span-6 md:grid-cols-2">
            <div>
              <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary-soft">
                <LayoutDashboard className="size-5" />
              </span>
              <h3 className="mt-6 text-2xl font-bold">Innovative modern dashboard</h3>
              <p className="mt-2 text-muted-foreground">Live equity and P&amp;L on every account. Your stats after every trade. Request rewards in a tap.</p>
              <Button asChild variant="glass" className="mt-6">
                <Link to="/login">
                  Open the dashboard <ArrowRight />
                </Link>
              </Button>
            </div>
            <div aria-hidden className="space-y-4 rounded-2xl border border-border bg-background/50 p-5 text-sm">
              {[
                ["Profit target", "5.6% of 8%", 70, "bg-primary"],
                ["Max daily loss", "1.2% of 4%", 30, "bg-success"],
                ["Max loss", "2.4% of 8%", 30, "bg-success"],
                ["Trading days", "4 of 5", 80, "bg-orange"],
              ].map(([k, v, w, c]) => (
                <div key={k}>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="tabular font-semibold">{v}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className={`h-full rounded-full ${c}`} style={{ width: `${w}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section eyebrow="FAQ" title="The questions you'd ask before you buy" className="border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <FaqList items={faqItems.slice(0, 6)} />
          <div className="mt-8 text-center">
            <Button asChild variant="glass">
              <Link to="/faq">
                View all questions <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </Section>

      <CtaBand />
    </PublicLayout>
  );
}
