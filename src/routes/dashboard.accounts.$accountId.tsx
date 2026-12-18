import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, SearchX } from "lucide-react";
import { toast } from "sonner";

import { DirectionPill, EquityChart, ObjectiveMeters, tradeColumns } from "@/components/dashboard/parts";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { AccountStatusBadge, EmptyState, Note, PageHeader, Panel, Pnl, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getInstrument } from "@/data/market";
import { positionsForAccount, tradesForAccount, tradeStats, type OpenPosition } from "@/data/trades";
import { fmtDate, fmtDateTime, fmtPrice, pct, signedUsd, sizeLabel, usd } from "@/lib/format";
import { accountObjectives, challengeFee, getModel, getPlan, paymentBreakdown, stageLabels, statusLabels } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/accounts/$accountId")({
  head: ({ params }) => pageHead(`Account ${params.accountId.replace("acc-", "GG-")}`, "Summary, positions, closed trades, statistics and objectives for a trading account."),
  component: AccountDetails,
});

const positionColumns: Column<OpenPosition>[] = [
  { key: "symbol", header: "Symbol", cell: (p) => <span className="font-medium">{p.symbol}</span> },
  { key: "side", header: "Side", cell: (p) => <DirectionPill direction={p.direction} /> },
  { key: "volume", header: "Lots", align: "right", cell: (p) => <span className="tabular">{p.volume.toFixed(2)}</span> },
  { key: "entry", header: "Entry", align: "right", cell: (p) => <span className="tabular">{fmtPrice(p.entryPrice, getInstrument(p.symbol).digits)}</span> },
  { key: "sl", header: "SL", align: "right", cell: (p) => <span className="tabular text-muted-foreground">{p.stopLoss === null ? "—" : fmtPrice(p.stopLoss, getInstrument(p.symbol).digits)}</span> },
  { key: "tp", header: "TP", align: "right", cell: (p) => <span className="tabular text-muted-foreground">{p.takeProfit === null ? "—" : fmtPrice(p.takeProfit, getInstrument(p.symbol).digits)}</span> },
  { key: "opened", header: "Opened", cell: (p) => <span className="tabular text-muted-foreground">{fmtDateTime(p.openedAt)}</span> },
  { key: "pnl", header: "Floating P/L", align: "right", cell: (p) => <Pnl value={p.pnl}>{signedUsd(p.pnl)}</Pnl> },
];

function AccountDetails() {
  const { accountId } = Route.useParams();
  const { config, setAccountStatus } = useAppState();
  const account = useMyAccounts().find((a) => a.id === accountId);

  if (!account) {
    return (
      <Panel>
        <EmptyState icon={SearchX} title="Account not found" description="This account is not on your profile." action={<Button asChild><Link to="/dashboard/accounts">Back to my accounts</Link></Button>} />
      </Panel>
    );
  }

  const plan = getPlan(config, account.planId);
  const o = accountObjectives(config, account);
  const trades = tradesForAccount(account);
  const positions = positionsForAccount(account);
  const stats = tradeStats(trades);
  const fee = challengeFee(config, account.planId, account.size, account.modelId);
  const balanceDue = fee !== null && account.payLater ? paymentBreakdown(config, fee, true).dueAfterPassing : 0;

  const days = [...new Set(trades.map((t) => t.closedAt.slice(0, 10)))];
  const activity = [
    ...(account.status !== "active" ? [{ at: trades[0]?.closedAt ?? account.createdAt, text: `Status changed to ${statusLabels[account.status]}` }] : []),
    ...days.map((d) => {
      const list = trades.filter((t) => t.closedAt.startsWith(d));
      return { at: `${d}T23:59:00Z`, text: `${list.length} trades closed, ${signedUsd(list.reduce((s, t) => s + t.pnl, 0))}` };
    }),
    { at: account.createdAt, text: `Account opened${account.payLater ? " with Pay Later" : ""}` },
  ];

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2 text-muted-foreground">
        <Link to="/dashboard/accounts">
          <ArrowLeft /> My accounts
        </Link>
      </Button>
      <PageHeader title={account.number} description={`${plan.name} ${sizeLabel(account.size)} · ${getModel(config, account.modelId).name} · ${stageLabels[account.stage]}`} actions={<AccountStatusBadge status={account.status} />} />

      {account.status === "payment_required" && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-orange/40 bg-orange/10 p-5">
          <div>
            <p className="font-medium">Pay Later balance due: {usd(balanceDue)}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">You passed the challenge. The balance of the challenge fee is due before the funded stage starts.</p>
          </div>
          <Button
            variant="cta"
            onClick={() => {
              setAccountStatus(account.id, "funded");
              toast.success("Demo: balance marked as paid. No payment was taken.");
            }}
          >
            Pay balance (demo)
          </Button>
        </div>
      )}
      {account.status === "breached" && <Note tone="red" className="mb-6">This account exceeded a drawdown limit and the challenge has ended. It can no longer be traded.</Note>}
      {account.status === "review" && <Note tone="amber" className="mb-6">Objectives are met. The trading on this account is being checked against the rules.</Note>}

      <Tabs defaultValue="summary">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="positions">Positions ({positions.length})</TabsTrigger>
            <TabsTrigger value="trades">Closed trades</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
            <TabsTrigger value="objectives">Objectives</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="summary" className="mt-5 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Balance" value={usd(account.balance)} />
            <StatCard label="Equity" value={usd(account.equity)} />
            <StatCard label="Total profit / loss" value={signedUsd(o.totalPnl)} hint={pct(o.totalPnlPct)} tone={o.totalPnl >= 0 ? "green" : "red"} />
            <StatCard label="Today's profit / loss" value={signedUsd(account.todayPnl)} tone={account.todayPnl > 0 ? "green" : account.todayPnl < 0 ? "red" : "neutral"} />
          </div>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Panel title="Account balance" description="Balance after each closed trade">
              <EquityChart account={account} />
            </Panel>
            <Panel title="Account details">
              <dl className="space-y-3 text-sm">
                {[
                  ["Plan", plan.name],
                  ["Account size", `${usd(account.size, 0)}`],
                  ["Stage", stageLabels[account.stage]],
                  ["Opened", fmtDate(account.createdAt)],
                  ["Payment", account.payLater ? "Pay Later" : "Paid in full"],
                  ["Daily drawdown limit", pct(plan.dailyDrawdownPct, 0)],
                  ["Maximum drawdown limit", pct(plan.maxDrawdownPct, 0)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="positions" className="mt-5">
          <Panel title="Open positions" bodyClassName="p-0">
            <DataTable caption="Open positions" columns={positionColumns} rows={positions} rowKey={(p) => p.id} emptyTitle="No open positions" emptyDescription="Positions you open on this account will appear here." />
          </Panel>
        </TabsContent>

        <TabsContent value="trades" className="mt-5">
          <Panel title="Closed trades" bodyClassName="p-0">
            <DataTable caption="Closed trades" columns={tradeColumns()} rows={trades} rowKey={(t) => t.id} initialSort={{ key: "closed", dir: "desc" }} emptyTitle="No closed trades yet" />
          </Panel>
        </TabsContent>

        <TabsContent value="stats" className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Closed trades" value={stats.total} hint={`${stats.wins} won · ${stats.losses} lost`} />
            <StatCard label="Win rate" value={pct(stats.winRate, 1)} />
            <StatCard label="Profit factor" value={stats.profitFactor === null ? "—" : stats.profitFactor.toFixed(2)} hint="Gross profit ÷ gross loss" />
            <StatCard label="Net result" value={signedUsd(stats.net)} tone={stats.net >= 0 ? "green" : "red"} />
            <StatCard label="Average win" value={signedUsd(stats.avgWin)} tone="green" />
            <StatCard label="Average loss" value={signedUsd(stats.avgLoss)} tone="red" />
            <StatCard label="Best trade" value={signedUsd(stats.best)} tone="green" />
            <StatCard label="Worst trade" value={signedUsd(stats.worst)} tone="red" />
          </div>
        </TabsContent>

        <TabsContent value="objectives" className="mt-5">
          <Panel title="Objectives and drawdown" description={`Drawdown is measured from the ${config.rules.drawdownBasis.toLowerCase()}.`}>
            <div className="max-w-2xl">
              <ObjectiveMeters config={config} account={account} />
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="activity" className="mt-5">
          <Panel title="Account activity">
            <ol className="space-y-4">
              {activity.map((a, i) => (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm">
                  <span className="mt-1.5 size-2 rounded-full bg-primary" />
                  <div>
                    <p>{a.text}</p>
                    <p className="text-xs text-muted-foreground">{fmtDate(a.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </TabsContent>
      </Tabs>
    </>
  );
}
