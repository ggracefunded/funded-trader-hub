import { createFileRoute } from "@tanstack/react-router";
import { Check, Clock, ShieldCheck } from "lucide-react";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { Meter, Note, PageHeader, Panel, PayoutStatusBadge, StatCard } from "@/components/shared/ui";
import { fmtDate, pct, usd } from "@/lib/format";
import { allowed, timeLimitLabel } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import type { Payout } from "@/types";

export const Route = createFileRoute("/dashboard/transparency")({
  head: () => pageHead("Transparency", "How reward requests are reviewed, how long they take and how each one ended."),
  component: Transparency,
});

const DAY = 86400000;

function Transparency() {
  const { config, payouts } = useAppState();
  const r = config.rules;
  const decided = payouts.filter((p) => p.status !== "pending");
  const ok = decided.filter((p) => p.status !== "rejected");
  const done = payouts.filter((p) => p.status === "completed" && p.processedAt);
  const avgDays = done.length ? done.reduce((s, p) => s + (Date.parse(p.processedAt ?? p.requestedAt) - Date.parse(p.requestedAt)) / DAY, 0) / done.length : 0;
  const methods = [...new Set(payouts.map((p) => p.method))].map((m) => ({ method: m, count: payouts.filter((p) => p.method === m).length }));

  const columns: Column<Payout>[] = [
    { key: "id", header: "Request", cell: (p) => <span className="font-medium">{p.id}</span> },
    { key: "account", header: "Account", cell: (p) => <span className="tabular text-muted-foreground">GG-••{p.accountId.slice(-3)}</span> },
    { key: "requested", header: "Requested", cell: (p) => <span className="tabular text-muted-foreground">{fmtDate(p.requestedAt)}</span>, sortValue: (p) => Date.parse(p.requestedAt) },
    { key: "took", header: "Handled in", cell: (p) => <span className="tabular text-muted-foreground">{p.processedAt ? `${Math.max(1, Math.round((Date.parse(p.processedAt) - Date.parse(p.requestedAt)) / DAY))} d` : "—"}</span> },
    { key: "method", header: "Method", cell: (p) => p.method },
    { key: "status", header: "Status", cell: (p) => <PayoutStatusBadge status={p.status} /> },
    { key: "amount", header: "Amount", align: "right", cell: (p) => <span className="tabular font-medium">{usd(p.amount)}</span>, sortValue: (p) => p.amount },
  ];

  return (
    <>
      <PageHeader title="Transparency" description="How reward requests are reviewed, how long they take and how each one ended. Account numbers are masked." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Requests on record" value={payouts.length} hint={`${payouts.filter((p) => p.status === "pending").length} waiting for review`} icon={ShieldCheck} />
        <StatCard label="Approved after review" value={decided.length ? pct((ok.length / decided.length) * 100, 0) : "—"} hint={`${ok.length} of ${decided.length} decided`} tone="green" icon={Check} />
        <StatCard label="Average handling time" value={done.length ? `${avgDays.toFixed(1)} days` : "—"} hint="Request to completed" icon={Clock} />
        <StatCard label="Rewards completed" value={usd(done.reduce((s, p) => s + p.amount, 0))} hint={`${done.length} requests`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="How a reward request is handled">
          <ol className="space-y-4 text-sm">
            {[
              ["You request", `From a funded account, every ${r.rewardCycleDays} days. You keep ${r.profitSplitTraderPct}% of the profit above the starting balance.`],
              ["We review", "Trades are checked against the rules of the account: drawdown limits, minimum trading days and prohibited practices."],
              ["Approved or rejected", "You see the decision on the Withdrawal page. A rejected request always names the rule that was broken."],
              ["Completed", `Sent by ${r.rewardMethods.toLowerCase()}. The request then shows as completed with its date.`],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 font-display text-xs font-bold text-primary-soft">{i + 1}</span>
                <span>
                  <span className="block font-medium">{t}</span>
                  <span className="text-muted-foreground">{b}</span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
        <div className="space-y-6">
          <Panel title="Requests by method">
            <ul className="space-y-4">
              {methods.map((m) => (
                <li key={m.method}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{m.method}</span>
                    <span className="tabular text-muted-foreground">{m.count} requests</span>
                  </div>
                  <Meter className="mt-2" value={(m.count / Math.max(1, payouts.length)) * 100} label={`${m.method} share`} />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="The rules every account trades under">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {[
                ["Profit split", `${r.profitSplitTraderPct}% to you`],
                ["Reward cycle", `Every ${r.rewardCycleDays} days`],
                ["Time limit", timeLimitLabel(config)],
                ["Drawdown basis", r.drawdownBasis],
                ["News trading", allowed(r.newsTrading)],
                ["Weekend holding", allowed(r.weekendHolding)],
                ["Expert advisors", allowed(r.expertAdvisors)],
                ["Consistency rule", r.consistencyRule],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>

      <Panel className="mt-6" title="Reward requests" description="Newest first" bodyClassName="p-0">
        <DataTable caption="Reward requests" columns={columns} rows={payouts} rowKey={(p) => p.id} pageSize={8} initialSort={{ key: "requested", dir: "desc" }} emptyTitle="No reward requests yet" />
      </Panel>
      <Note tone="amber" className="mt-6">These are sample records for demo accounts. No reward is guaranteed: every request is reviewed against the rules first.</Note>
    </>
  );
}
