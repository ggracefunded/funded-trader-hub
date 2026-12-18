import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { PageHero, PublicLayout } from "@/components/layout/PublicLayout";
import { PriceTag, PromoCode } from "@/components/marketing/PromoCode";
import { Field } from "@/components/shared/form";
import { Note, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { pct, sizeLabel, usd } from "@/lib/format";
import { clampQuantity, modelTargets, orderTotals } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { fieldErrors } from "@/lib/validation";
import { checkoutService } from "@/services";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { ModelId, PlanId } from "@/types";

export const Route = createFileRoute("/checkout")({
  validateSearch: z.object({ model: z.string().optional().catch(undefined), qty: z.number().optional().catch(undefined), plan: z.string().optional().catch(undefined), size: z.number().optional().catch(undefined), pay: z.string().optional().catch(undefined) }),
  head: () => pageHead("Checkout", "Demo checkout for a GGFUNDED challenge. No payment is taken."),
  component: Checkout,
});

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(160),
  country: z.string().trim().min(2, "Enter your country of residence").max(60),
  terms: z.literal(true, { error: "You need to accept the terms to continue" }),
});

function Checkout() {
  const { config, session, addDemoAccounts } = useAppState();
  const { data: trader, addOrder } = useTrader();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const size = config.sizes.find((s) => s.priced && s.size === search.size)?.size ?? 5000;
  const plan = config.plans.find((p) => p.id === search.plan) ?? config.plans[0];
  const model = config.models.find((m) => m.id === search.model) ?? config.models.find((m) => m.id === "two-step") ?? config.models[0];
  const quantity = clampQuantity(config, search.qty);
  const payLater = search.pay === "later" && Boolean(model?.payLater);

  const [form, setForm] = useState({ name: "", email: "", country: "", terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ orderRef: string; accounts: string[]; title: string; dueLater: number } | null>(null);

  if (!plan || !model) return null;
  const price = (planId: PlanId, later: boolean) => orderTotals(config, { planId, size, modelId: model.id, quantity, payLater: later, promoApplied: trader.promoApplied });
  const totals = price(plan.id, payLater);
  if (!totals) return null;
  const full = price(plan.id, false) ?? totals;
  const later = price(plan.id, true) ?? totals;
  const pay = totals;
  const isChallenge = modelTargets(config, model.id).length > 0;

  const setSearch = (next: { model?: ModelId; qty?: number; plan?: PlanId; size?: number; pay?: "later" | undefined }) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { orderRef } = await checkoutService.placeOrder({ planId: plan.id, modelId: model.id, size, quantity, payLater, name: parsed.data.name, email: parsed.data.email, country: parsed.data.country });
      const added = addDemoAccounts({ planId: plan.id, modelId: model.id, size, payLater, quantity });
      addOrder({
        id: `ORD-${added[0]?.number.slice(3) ?? orderRef}`,
        placedAt: new Date().toISOString(),
        planId: plan.id,
        modelId: model.id,
        size,
        quantity,
        payLater,
        listTotal: totals.listTotal,
        discount: totals.discount,
        promoCode: totals.promoCode,
        total: totals.total,
        paidNow: totals.dueNow,
        dueLater: totals.dueAfterPassing,
        accountNumbers: added.map((a) => a.number),
      });
      setDone({ orderRef, accounts: added.map((a) => a.number), title: `${quantity > 1 ? `${quantity} × ` : ""}${plan.name} ${sizeLabel(size)} ${model.name}`, dueLater: pay.dueAfterPassing });
      toast.success("Demo order placed. No payment was taken.");
      window.scrollTo({ top: 0 });
    } catch {
      toast.error("The demo order could not be placed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <PublicLayout>
        <div className="container-page max-w-2xl pb-20 pt-40">
          <div className="rounded-xl border border-border bg-surface p-8 text-center shadow-card">
            <CheckCircle2 className="mx-auto size-12 text-success" />
            <h1 className="mt-4 text-3xl font-semibold">Demo order confirmed</h1>
            <p className="mt-2 text-muted-foreground">
              {done.title} {done.accounts.length > 1 ? "accounts have" : "account has"} been added to the demo dashboard.
            </p>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border border-border bg-border text-left sm:grid-cols-2">
              {[
                ["Order reference", done.orderRef],
                [done.accounts.length > 1 ? "Trading accounts" : "Trading account", done.accounts.join(", ")],
                ["Charged today", `${usd(0)} (demo)`],
                ["Balance after passing", done.dueLater > 0 ? usd(done.dueLater) : "None"],
              ].map(([k, v]) => (
                <div key={k} className="bg-background/60 px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="tabular mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <Note tone="amber" className="mt-6 text-left">This is a demonstration. No payment was taken, no real account was created and the order exists only in this browser.</Note>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="cta" size="lg">
                <Link to={session ? "/dashboard" : "/login"}>{session ? "Go to dashboard" : "Sign in to the demo dashboard"}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/challenges">Back to challenges</Link>
              </Button>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const option = "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors";
  const input = (id: "name" | "email" | "country") => ({
    id,
    value: form[id],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [id]: e.target.value })),
    "aria-invalid": Boolean(errors[id]),
    ...(errors[id] ? { "aria-describedby": `${id}-error` } : {}),
  });

  return (
    <PublicLayout>
      <PageHero eyebrow="Checkout" title="Get Funded" description="Choose your account and how you want to pay, then enter your details." />
      <div className="container-page grid gap-8 pb-16 lg:grid-cols-[minmax(0,1fr)_380px]">
        <form onSubmit={submit} noValidate className="space-y-6">
          <Note tone="amber">
            <strong className="font-semibold">Demo checkout — no payment is taken.</strong> There are no card fields and nothing is charged.
          </Note>

          <Panel title="1. Challenge type">
            <div role="radiogroup" aria-label="Challenge type" className="grid gap-3 sm:grid-cols-3">
              {config.models.map((m) => {
                const on = m.id === model.id;
                return (
                  <button key={m.id} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ model: m.id })} className={cn(option, "flex-col gap-1", on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                    <span className="font-display font-semibold">{m.name}</span>
                    <span className="text-xs text-muted-foreground">{m.tagline}</span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="2. Plan">
            <div role="radiogroup" aria-label="Plan" className="grid gap-3 sm:grid-cols-3">
              {config.plans.map((p) => {
                const on = p.id === plan.id;
                return (
                  <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ plan: p.id })} className={cn(option, "flex-col gap-1", on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                    <span className="font-display font-semibold">{p.name}</span>
                    {(() => {
                      const t = price(p.id, false) ?? totals;
                      return <PriceTag list={t.unitList} fee={t.unitFee} className="text-sm" />;
                    })()}
                    <span className="text-xs text-muted-foreground">
                      {pct(p.dailyDrawdownPct, 0)} daily · {pct(p.maxDrawdownPct, 0)} max
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="3. Account size">
            <div role="radiogroup" aria-label="Account size" className="flex flex-wrap gap-2">
              {config.sizes
                .filter((s) => s.priced)
                .map((s) => {
                  const on = s.size === size;
                  return (
                    <button key={s.size} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ size: s.size })} className={cn("rounded-lg border px-4 py-2.5 font-display font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                      {sizeLabel(s.size)}
                    </button>
                  );
                })}
            </div>
          </Panel>

          <Panel title="4. Number of accounts">
            <div className="flex flex-wrap items-center gap-4">
              <div role="group" aria-label="Number of accounts" className="inline-flex items-center gap-1 rounded-lg border border-border p-1">
                <button type="button" aria-label="Remove one account" disabled={quantity <= 1} onClick={() => setSearch({ qty: quantity - 1 })} className="grid size-9 place-items-center rounded-md transition-colors hover:bg-surface-2 disabled:opacity-40">
                  <Minus className="size-4" />
                </button>
                <span aria-live="polite" className="tabular w-8 text-center font-display text-lg font-semibold">{quantity}</span>
                <button type="button" aria-label="Add one account" disabled={quantity >= config.maxAccountsPerOrder} onClick={() => setSearch({ qty: quantity + 1 })} className="grid size-9 place-items-center rounded-md transition-colors hover:bg-surface-2 disabled:opacity-40">
                  <Plus className="size-4" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground">Buy up to {config.maxAccountsPerOrder} identical accounts in one order. Each one is tracked on its own.</p>
            </div>
          </Panel>

          <Panel title="5. Payment option">
            <div role="radiogroup" aria-label="Payment option" className="grid gap-3 sm:grid-cols-2">
              {[
                { later: false, title: "Pay in full", body: `${usd(full.total)} today. Nothing further is due.` },
                ...(model.payLater
                  ? [{ later: true, title: "Pay Later", body: `${usd(later.dueNow)} non-refundable activation fee today. ${usd(later.dueAfterPassing)} balance due only after you pass.` }]
                  : []),
              ].map((o) => {
                const on = o.later === payLater;
                return (
                  <button key={o.title} type="button" role="radio" aria-checked={on} onClick={() => setSearch({ pay: o.later ? "later" : undefined })} className={cn(option, on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                    <span className={cn("mt-1 grid size-4 shrink-0 place-items-center rounded-full border", on ? "border-primary" : "border-muted-foreground")}>{on && <span className="size-2 rounded-full bg-primary" />}</span>
                    <span>
                      <span className="block font-medium">{o.title}</span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">{o.body}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="6. Your details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Full name" error={errors["name"]}>
                <Input {...input("name")} autoComplete="name" />
              </Field>
              <Field id="email" label="Email address" error={errors["email"]}>
                <Input {...input("email")} type="email" autoComplete="email" />
              </Field>
              <Field id="country" label="Country of residence" error={errors["country"]} className="sm:col-span-2">
                <Input {...input("country")} autoComplete="country-name" />
              </Field>
            </div>
            <div className="mt-5 flex items-start gap-3">
              <Checkbox id="terms" checked={form.terms} onCheckedChange={(v) => setForm((f) => ({ ...f, terms: v === true }))} aria-invalid={Boolean(errors["terms"])} className="mt-0.5" />
              <div>
                <label htmlFor="terms" className="text-sm text-muted-foreground">
                  I have read and accept the{" "}
                  <Link to="/legal/$slug" params={{ slug: "terms" }} className="text-primary-soft underline-offset-4 hover:underline">Terms &amp; Conditions</Link>,{" "}
                  <Link to="/legal/$slug" params={{ slug: "refunds" }} className="text-primary-soft underline-offset-4 hover:underline">Refund Policy</Link> and{" "}
                  <Link to="/legal/$slug" params={{ slug: "risk" }} className="text-primary-soft underline-offset-4 hover:underline">Risk Disclosure</Link>
                  {payLater && (
                    <>
                      , and the{" "}
                      <Link to="/legal/$slug" params={{ slug: "pay-later" }} className="text-primary-soft underline-offset-4 hover:underline">Pay Later Terms</Link>
                    </>
                  )}
                  .
                </label>
                {errors["terms"] && <p role="alert" className="mt-1 text-xs text-danger">{errors["terms"]}</p>}
              </div>
            </div>
          </Panel>

          <Button type="submit" variant="cta" size="xl" className="w-full sm:w-auto" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />}
            {busy ? "Placing demo order…" : "Place demo order"}
          </Button>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Order summary">
            <dl className="space-y-3 text-sm">
              {[
                ["Plan", plan.name],
                ["Account", `${sizeLabel(size)} · ${model.name}`],
                ["Daily drawdown", pct(plan.dailyDrawdownPct, 0)],
                ["Maximum drawdown", pct(plan.maxDrawdownPct, 0)],
                [isChallenge ? "Challenge fee" : "Account fee", usd(totals.unitList)],
                ["Accounts", String(quantity)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="tabular text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 border-t border-border pt-4">
              <PromoCode modelId={model.id} />
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className={totals.discount > 0 ? "tabular text-muted-foreground line-through" : "tabular font-medium"}>{usd(totals.listTotal)}</dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between gap-4 text-success">
                    <dt>
                      {totals.promoCode} ({totals.discountPct}% off)
                    </dt>
                    <dd className="tabular font-medium">−{usd(totals.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Order total</dt>
                  <dd className="tabular font-medium">{usd(totals.total)}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">Due today</span>
                <span className="tabular font-display text-2xl font-semibold">{usd(pay.dueNow)}</span>
              </div>
              {payLater && (
                <div className="flex justify-between gap-4 text-sm text-muted-foreground">
                  <span>Due after passing</span>
                  <span className="tabular">{usd(pay.dueAfterPassing)}</span>
                </div>
              )}
            </div>
            {payLater && <p className="mt-3 text-xs text-muted-foreground">The activation fee is non-refundable.</p>}
          </Panel>
        </aside>
      </div>
    </PublicLayout>
  );
}
