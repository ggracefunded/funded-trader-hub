import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgePercent, Check, Copy, Layers, Timer } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { usdAuto } from "@/lib/format";
import { challengeFee, listFee, promoPct } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/offers")({
  head: () => pageHead("My Offers", "Your discount code and the other offers available on your next challenge."),
  component: Offers,
});

function Offers() {
  const { config } = useAppState();
  const { data, applyPromo, removePromo } = useTrader();
  const code = config.promo.code;
  const plan = config.plans[0];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied`);
    } catch {
      toast.error("Copying is blocked in this browser");
    }
  };

  return (
    <>
      <PageHeader title="My Offers" description="Offers that apply to your next order." />

      <section className="overflow-hidden rounded-2xl border border-orange/50 bg-linear-to-br from-orange/20 via-surface to-surface shadow-card">
        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="orange"><BadgePercent className="size-3" /> Discount code</Pill>
              {data.promoApplied ? <Pill tone="green"><Check className="size-3" /> Applied to your checkout</Pill> : <Pill>Removed from your checkout</Pill>}
            </div>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {promoPct(config, "two-step")}% off Two-Step · {promoPct(config, "one-step")}% off One-Step and Instant Funding
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">The code is added to every order for you. You can remove it at checkout and add it back at any time.</p>
          </div>
          <div className="space-y-3">
            <button type="button" onClick={copy} className="flex w-full items-center justify-between gap-6 rounded-xl border border-dashed border-orange/70 bg-background/60 px-5 py-3 text-left transition-colors hover:bg-background">
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Your code</span>
                <span className="tabular block font-display text-2xl font-extrabold text-orange">{code}</span>
              </span>
              <Copy className="size-5 text-muted-foreground" />
            </button>
            <div className="flex gap-2">
              <Button asChild variant="cta" className="flex-1">
                <Link to="/checkout">Use it now <ArrowRight /></Link>
              </Button>
              {data.promoApplied ? (
                <Button variant="outline" onClick={() => { removePromo(); toast("Discount code removed"); }}>Remove</Button>
              ) : (
                <Button variant="outline" onClick={() => { applyPromo(code); toast.success(`${code} applied`); }}>Apply</Button>
              )}
            </div>
          </div>
        </div>
        {plan && (
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full min-w-[520px] text-sm">
              <caption className="sr-only">Price of the {plan.name} $5K account before and after the code</caption>
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th scope="col" className="px-5 py-3 font-medium sm:px-8">{plan.name} $5K account</th>
                  <th scope="col" className="px-5 py-3 font-medium">Before</th>
                  <th scope="col" className="px-5 py-3 font-medium">Discount</th>
                  <th scope="col" className="px-5 py-3 font-medium">With {code}</th>
                </tr>
              </thead>
              <tbody>
                {config.models.map((m) => (
                  <tr key={m.id} className="border-t border-border/60">
                    <th scope="row" className="px-5 py-3 text-left font-semibold sm:px-8">{m.name}</th>
                    <td className="tabular px-5 py-3 text-muted-foreground line-through">{usdAuto(listFee(config, plan.id, 5000, m.id) ?? 0)}</td>
                    <td className="tabular px-5 py-3 text-success">−{promoPct(config, m.id)}%</td>
                    <td className="tabular px-5 py-3 font-display text-base font-bold">{usdAuto(challengeFee(config, plan.id, 5000, m.id) ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <article className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-card">
          <span className="grid size-11 place-items-center rounded-xl bg-success/15 text-success"><Timer className="size-5" /></span>
          <h2 className="mt-4 text-xl font-bold">Start for {usdAuto(config.payLater.activationFeeUsd)} with Pay Later</h2>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">Pay a {usdAuto(config.payLater.activationFeeUsd)} activation fee today and the rest of the fee only after you pass. Available on One-Step and Two-Step challenges, and it works together with {code}.</p>
          <Button asChild variant="outline" className="mt-5 self-start">
            <Link to="/checkout" search={{ pay: "later" }}>Start for {usdAuto(config.payLater.activationFeeUsd)} <ArrowRight /></Link>
          </Button>
        </article>
        <article className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-card">
          <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary-soft"><Layers className="size-5" /></span>
          <h2 className="mt-4 text-xl font-bold">Up to {config.maxAccountsPerOrder} accounts in one order</h2>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">Buy several identical accounts at once. The discount applies to every account in the order, and each one is tracked on its own.</p>
          <Button asChild variant="outline" className="mt-5 self-start">
            <Link to="/checkout" search={{ qty: config.maxAccountsPerOrder }}>Build an order <ArrowRight /></Link>
          </Button>
        </article>
      </div>
    </>
  );
}
