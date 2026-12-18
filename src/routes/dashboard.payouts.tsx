import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { Field } from "@/components/shared/form";
import { EmptyState, Note, PageHeader, Panel, PayoutStatusBadge, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEMO_TRADER_ID } from "@/data/traders";
import { fmtDate, usd } from "@/lib/format";
import { rewardAvailable } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState, useMyAccounts } from "@/store/app-state";
import type { Payout, TradingAccount } from "@/types";

export const Route = createFileRoute("/dashboard/payouts")({
  head: () => pageHead("Withdrawal", "Request a performance reward from a funded account and track earlier requests."),
  component: Payouts,
});

function Payouts() {
  const { config, payouts, requestPayout } = useAppState();
  const accounts = useMyAccounts();
  const mine = payouts.filter((p) => p.traderId === DEMO_TRADER_ID);
  const funded = accounts.filter((a) => a.status === "funded");
  const [target, setTarget] = useState<TradingAccount | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [method, setMethod] = useState("Bank transfer");

  const number = (id: string) => accounts.find((a) => a.id === id)?.number ?? id;
  const sum = (s: Payout["status"][]) => mine.filter((p) => s.includes(p.status)).reduce((t, p) => t + p.amount, 0);
  const available = target ? rewardAvailable(config, target, payouts) : 0;

  const columns: Column<Payout>[] = [
    { key: "id", header: "Request", cell: (p) => <span className="font-medium">{p.id}</span> },
    { key: "account", header: "Account", cell: (p) => number(p.accountId) },
    { key: "requested", header: "Requested", cell: (p) => <span className="tabular text-muted-foreground">{fmtDate(p.requestedAt)}</span>, sortValue: (p) => Date.parse(p.requestedAt) },
    { key: "processed", header: "Processed", cell: (p) => <span className="tabular text-muted-foreground">{p.processedAt ? fmtDate(p.processedAt) : "—"}</span> },
    { key: "method", header: "Method", cell: (p) => p.method },
    { key: "status", header: "Status", cell: (p) => <PayoutStatusBadge status={p.status} /> },
    { key: "amount", header: "Amount", align: "right", cell: (p) => <span className="tabular font-medium">{usd(p.amount)}</span>, sortValue: (p) => p.amount },
  ];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!target) return;
    const value = Number(amount);
    if (!amount.trim() || !Number.isFinite(value) || value <= 0) return setError("Enter an amount greater than zero");
    if (value > available) return setError(`The most you can request is ${usd(available)}`);
    requestPayout(target.id, Math.round(value * 100) / 100, method);
    toast.success("Demo reward request submitted for review");
    setTarget(null);
  };

  return (
    <>
      <PageHeader title="Withdrawal" description="Request a performance reward from a funded account and track earlier requests." />
      <Note tone="amber" className="mb-6">Sample records. Rewards are reviewed against the rules before they are approved, and no reward is guaranteed.</Note>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Completed" value={usd(sum(["completed"]))} tone="green" />
        <StatCard label="Pending or approved" value={usd(sum(["pending", "approved"]))} />
        <StatCard label="Planned split" value={`${config.rules.profitSplitTraderPct}/${100 - config.rules.profitSplitTraderPct}`} hint="Trader / GGFUNDED" />
      </div>

      <Panel className="mt-6" title="Funded accounts">
        {funded.length === 0 ? (
          <EmptyState icon={Wallet} title="No funded accounts" description="Reward requests open once an account reaches the funded stage." />
        ) : (
          <ul className="divide-y divide-border">
            {funded.map((a) => {
              const can = rewardAvailable(config, a, payouts);
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium">{a.number}</p>
                    <p className="text-sm text-muted-foreground">
                      Available to request: <span className="tabular text-foreground">{usd(can)}</span>
                    </p>
                  </div>
                  <Button
                    disabled={can <= 0}
                    onClick={() => {
                      setTarget(a);
                      setAmount(can.toFixed(2));
                      setError(undefined);
                    }}
                  >
                    Request reward
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel className="mt-6" title="Request history" bodyClassName="p-0">
        <DataTable caption="Reward requests" columns={columns} rows={mine} rowKey={(p) => p.id} initialSort={{ key: "requested", dir: "desc" }} emptyTitle="No reward requests yet" />
      </Panel>

      <Dialog open={target !== null} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent className="border-border bg-surface">
          <DialogHeader>
            <DialogTitle>Request a reward</DialogTitle>
            <DialogDescription>
              {target?.number} · up to {usd(available)} available. Demo only — no money moves.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} noValidate className="space-y-4">
            <Field id="amount" label="Amount (USD)" error={error}>
              <Input id="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={Boolean(error)} />
            </Field>
            <Field id="method" label="Send by">
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger id="method"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bank transfer">Bank transfer</SelectItem>
                  <SelectItem value="Crypto (USDT)">Crypto (USDT)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setTarget(null)}>Cancel</Button>
              <Button type="submit">Submit request</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
