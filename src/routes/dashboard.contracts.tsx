import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Download, FileSignature } from "lucide-react";
import { toast } from "sonner";

import { accountTitle } from "@/components/dashboard/parts";
import { Field } from "@/components/shared/form";
import { EmptyState, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { fmtDateTime, usd } from "@/lib/format";
import { downloadText } from "@/lib/image";
import { getPlan } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { hasPassed } from "@/lib/trader";
import { useAppState, useMyAccounts } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { ChallengeConfig, TradingAccount } from "@/types";

export const Route = createFileRoute("/dashboard/contracts")({
  head: () => pageHead("Contracts", "Read, sign and download the trader agreement for each account that has passed its evaluation."),
  component: Contracts,
});

/** The agreement for one account. Every figure comes from the challenge config. */
function agreement(config: ChallengeConfig, a: TradingAccount): [string, string][] {
  const plan = getPlan(config, a.planId);
  const r = config.rules;
  return [
    ["1. The account", `This agreement covers trading account ${a.number}, a ${accountTitle(config, a).split(" · ")[0]} account with a starting balance of ${usd(a.size, 0)}. The account is a demo account with virtual funds in a simulated trading environment. You do not own the balance and cannot withdraw it.`],
    ["2. Your role", "You trade the account yourself, following the rules below. You may not share access to the account or let another person trade it."],
    ["3. Risk limits", `Equity must not fall more than ${plan.dailyDrawdownPct}% below the starting balance in one day (reset ${r.dailyReset}) or more than ${plan.maxDrawdownPct}% below the starting balance at any time. Reaching either limit closes the account.`],
    ["4. Rewards", `You may request a performance reward every ${r.rewardCycleDays} days. Your share is ${r.profitSplitTraderPct}% of the profit above the starting balance. Each request is reviewed against these rules before it is approved, and rewards are paid by ${r.rewardMethods.toLowerCase()}.`],
    ["5. Permitted trading", `News trading is ${r.newsTrading ? "allowed" : "not allowed"}. Holding positions over the weekend is ${r.weekendHolding ? "allowed" : "not allowed"}. Expert advisors are ${r.expertAdvisors ? "allowed" : "not allowed"}. Trading that exploits errors in prices or the platform is not allowed.`],
    ["6. Ending the agreement", "Either side may end this agreement at any time. A reward already approved before the end date is still paid."],
    ["7. No guarantee", "No result, reward or funded status is guaranteed. Nothing in this agreement is investment advice."],
  ];
}

function Contracts() {
  const { config, session } = useAppState();
  const { data, patch } = useTrader();
  const accounts = useMyAccounts().filter(hasPassed);
  const [open, setOpen] = useState<TradingAccount | null>(null);
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const signed = open ? data.contracts[open.id] : undefined;

  const show = (a: TradingAccount) => {
    setOpen(a);
    setName("");
    setAgree(false);
    setError(undefined);
  };
  const sign = (e: FormEvent) => {
    e.preventDefault();
    if (!open) return;
    if (name.trim().toLowerCase() !== (session?.name ?? "").trim().toLowerCase()) return setError(`Type your full name exactly as on your profile: ${session?.name ?? ""}`);
    if (!agree) return setError("Tick the box to confirm you have read the agreement");
    patch((d) => ({ contracts: { ...d.contracts, [open.id]: { name: name.trim(), at: new Date().toISOString() } } }));
    toast.success(`Agreement signed for ${open.number}`);
    setError(undefined);
  };
  const download = (a: TradingAccount) => {
    const s = data.contracts[a.id];
    downloadText(`ggfunded-agreement-${a.number.toLowerCase()}.txt`, ["GGFUNDED — TRADER AGREEMENT", "", ...agreement(config, a).flatMap(([h, b]) => [h, b, ""]), s ? `Signed by ${s.name} on ${fmtDateTime(s.at)} UTC` : "Not signed"].join("\r\n"));
  };

  return (
    <>
      <PageHeader title="Contracts" description="The trader agreement for each account that has passed its evaluation. Sign it to keep the account in good standing." />
      <Panel bodyClassName="p-0">
        {accounts.length === 0 ? (
          <EmptyState icon={FileSignature} title="No contracts yet" description="An agreement is prepared when an account passes its evaluation." action={<Button asChild variant="outline"><Link to="/dashboard/objectives">See your objectives</Link></Button>} />
        ) : (
          <ul className="divide-y divide-border">
            {accounts.map((a) => {
              const s = data.contracts[a.id];
              return (
                <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      Trader agreement · {a.number}
                      {s ? <Pill tone="green"><CheckCircle2 className="size-3" /> Signed</Pill> : <Pill tone="amber">Signature needed</Pill>}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{accountTitle(config, a)}{s && ` · signed ${fmtDateTime(s.at)}`}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant={s ? "outline" : "cta"} size="sm" onClick={() => show(a)}>{s ? "View" : "Review and sign"}</Button>
                    <Button variant="outline" size="icon" className="size-8" aria-label={`Download agreement for ${a.number}`} onClick={() => download(a)}><Download /></Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-border bg-surface">
          <DialogHeader>
            <DialogTitle>Trader agreement · {open?.number}</DialogTitle>
            <DialogDescription>{open && accountTitle(config, open)}</DialogDescription>
          </DialogHeader>
          {open && (
            <>
              <div className="max-h-80 space-y-4 overflow-y-auto rounded-lg border border-border bg-background/50 p-4 text-sm leading-relaxed">
                {agreement(config, open).map(([h, b]) => (
                  <section key={h}>
                    <h3 className="font-semibold">{h}</h3>
                    <p className="mt-1 text-muted-foreground">{b}</p>
                  </section>
                ))}
              </div>
              {signed ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-success/40 bg-success/10 p-4 text-sm">
                  <p>
                    <span className="font-display text-lg italic">{signed.name}</span>
                    <span className="block text-xs text-muted-foreground">Signed {fmtDateTime(signed.at)} UTC</span>
                  </p>
                  <Button variant="outline" onClick={() => download(open)}><Download /> Download</Button>
                </div>
              ) : (
                <form onSubmit={sign} noValidate className="space-y-4">
                  <Field id="sign-name" label="Type your full name to sign" error={error}>
                    <Input id="sign-name" value={name} autoComplete="name" onChange={(e) => { setName(e.target.value); setError(undefined); }} />
                  </Field>
                  <label className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Checkbox checked={agree} onCheckedChange={(v) => { setAgree(v === true); setError(undefined); }} className="mt-0.5" />
                    I have read this agreement and accept it for account {open.number}.
                  </label>
                  <Button type="submit" variant="cta"><FileSignature /> Sign agreement</Button>
                </form>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
