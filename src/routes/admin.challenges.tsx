import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { Field } from "@/components/shared/form";
import { Note, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { defaultChallengeConfig } from "@/config/challenges";
import { sizeLabel } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import type { ChallengeConfig } from "@/types";

export const Route = createFileRoute("/admin/challenges")({
  head: () => pageHead("Challenge editor", "Edit plan fees, drawdown limits and rules for the demo pricing page."),
  component: ChallengeEditor,
});

type Draft = {
  plans: { id: string; name: string; tagline: string; fee: string; daily: string; max: string }[];
  phase1: string;
  phase2: string;
  minDays: string;
  maxPeriod: string;
  split: string;
  activation: string;
};

const toDraft = (c: ChallengeConfig): Draft => ({
  plans: c.plans.map((p) => ({ id: p.id, name: p.name, tagline: p.tagline, fee: String(p.feeUsd5k), daily: String(p.dailyDrawdownPct), max: String(p.maxDrawdownPct) })),
  phase1: String(c.rules.phase1TargetPct),
  phase2: String(c.rules.phase2TargetPct),
  minDays: String(c.rules.minTradingDays),
  maxPeriod: c.rules.maxTradingPeriodDays === null ? "" : String(c.rules.maxTradingPeriodDays),
  split: String(c.rules.profitSplitTraderPct),
  activation: String(c.payLater.activationFeeUsd),
});

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

function ChallengeEditor() {
  const { config, setConfig, resetConfig } = useAppState();
  const [draft, setDraft] = useState<Draft>(() => toDraft(config));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(config));

  const setPlan = (i: number, patch: Partial<Draft["plans"][number]>) => setDraft((d) => ({ ...d, plans: d.plans.map((p, k) => (k === i ? { ...p, ...patch } : p)) }));

  const save = (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    const range = (key: string, value: number, min: number, max: number, label: string) => {
      if (!Number.isFinite(value) || value < min || value > max) err[key] = `${label} must be between ${min} and ${max}`;
    };
    draft.plans.forEach((p, i) => {
      if (p.tagline.trim().length < 3 || p.tagline.length > 80) err[`tagline-${i}`] = "Tagline must be 3 to 80 characters";
      range(`fee-${i}`, num(p.fee), 1, 10000, "Fee");
      range(`daily-${i}`, num(p.daily), 0.5, 50, "Daily drawdown");
      range(`max-${i}`, num(p.max), 0.5, 50, "Maximum drawdown");
      if (!err[`daily-${i}`] && !err[`max-${i}`] && num(p.daily) > num(p.max)) err[`daily-${i}`] = "Daily drawdown cannot be more than maximum drawdown";
      if (!err[`fee-${i}`] && num(draft.activation) >= num(p.fee)) err[`fee-${i}`] = "Fee must be more than the Pay Later activation fee";
    });
    range("phase1", num(draft.phase1), 1, 50, "Phase 1 target");
    range("phase2", num(draft.phase2), 1, 50, "Phase 2 target");
    range("minDays", num(draft.minDays), 0, 60, "Minimum trading days");
    if (!Number.isInteger(num(draft.minDays))) err["minDays"] = "Minimum trading days must be a whole number";
    if (draft.maxPeriod.trim() !== "" && (!Number.isInteger(num(draft.maxPeriod)) || num(draft.maxPeriod) < 1 || num(draft.maxPeriod) > 365)) err["maxPeriod"] = "Use a whole number of days from 1 to 365, or leave empty";
    range("split", num(draft.split), 1, 100, "Trader split");
    range("activation", num(draft.activation), 1, 1000, "Activation fee");
    setErrors(err);
    if (Object.keys(err).length > 0) {
      toast.error("Some values need fixing before saving");
      return;
    }
    setConfig({
      ...config,
      plans: config.plans.map((p, i) => {
        const d = draft.plans[i];
        return d ? { ...p, tagline: d.tagline.trim(), feeUsd5k: num(d.fee), dailyDrawdownPct: num(d.daily), maxDrawdownPct: num(d.max) } : p;
      }),
      rules: { ...config.rules, phase1TargetPct: num(draft.phase1), phase2TargetPct: num(draft.phase2), minTradingDays: num(draft.minDays), maxTradingPeriodDays: draft.maxPeriod.trim() === "" ? null : num(draft.maxPeriod), profitSplitTraderPct: num(draft.split) },
      payLater: { activationFeeUsd: num(draft.activation) },
    });
    toast.success("Saved. The pricing page now shows these values for this session.");
  };

  const numberField = (id: string, label: string, value: string, onChange: (v: string) => void, hint?: string) => (
    <Field id={id} label={label} error={errors[id]} {...(hint ? { hint } : {})}>
      <Input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(errors[id])} className="tabular" />
    </Field>
  );

  return (
    <form onSubmit={save} noValidate>
      <PageHeader
        title="Challenge editor"
        description="Edit plans and rules. Changes update the public pricing page for this browser session only."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetConfig();
                setDraft(toDraft(defaultChallengeConfig));
                setErrors({});
                toast.success("Restored the approved defaults");
              }}
            >
              Restore defaults
            </Button>
            <Button type="submit" variant="cta" disabled={!dirty}>Save changes</Button>
          </>
        }
      />
      <Note tone="amber" className="mb-5">Frontend state only: nothing is stored on a server, and a page reload restores the approved pricing.</Note>

      <div className="grid gap-5 xl:grid-cols-3">
        {draft.plans.map((p, i) => (
          <Panel key={p.id} title={p.name} description="$5K account">
            <div className="space-y-4">
              <Field id={`tagline-${i}`} label="Tagline" error={errors[`tagline-${i}`]}>
                <Input id={`tagline-${i}`} value={p.tagline} onChange={(e) => setPlan(i, { tagline: e.target.value })} />
              </Field>
              {numberField(`fee-${i}`, "Fee (USD)", p.fee, (v) => setPlan(i, { fee: v }))}
              <div className="grid grid-cols-2 gap-3">
                {numberField(`daily-${i}`, "Daily drawdown %", p.daily, (v) => setPlan(i, { daily: v }))}
                {numberField(`max-${i}`, "Maximum drawdown %", p.max, (v) => setPlan(i, { max: v }))}
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="Rules" description="Apply to all three plans">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {numberField("phase1", "Phase 1 target %", draft.phase1, (v) => setDraft({ ...draft, phase1: v }))}
            {numberField("phase2", "Phase 2 target %", draft.phase2, (v) => setDraft({ ...draft, phase2: v }))}
            {numberField("minDays", "Minimum trading days", draft.minDays, (v) => setDraft({ ...draft, minDays: v }))}
            {numberField("maxPeriod", "Maximum trading period (days)", draft.maxPeriod, (v) => setDraft({ ...draft, maxPeriod: v }), "Empty = Unlimited")}
            {numberField("split", "Trader split %", draft.split, (v) => setDraft({ ...draft, split: v }))}
            {numberField("activation", "Pay Later activation fee (USD)", draft.activation, (v) => setDraft({ ...draft, activation: v }))}
          </div>
        </Panel>
        <Panel title="Account sizes" description="Fees per size are set in the challenge configuration">
          <ul className="space-y-2.5 text-sm">
            {config.sizes.map((s) => (
              <li key={s.size} className="flex items-center justify-between">
                <span className="font-display font-semibold">{sizeLabel(s.size)}</span>
                <Pill tone={s.priced ? "green" : "neutral"}>{s.priced ? "On sale" : "Off sale"}</Pill>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">The $5K fees are edited above. Fees for larger sizes are listed on the public pricing page.</p>
        </Panel>
      </div>
      <Button asChild variant="link" className="mt-4 px-0">
        <Link to="/challenges">Open the public pricing page</Link>
      </Button>
    </form>
  );
}
