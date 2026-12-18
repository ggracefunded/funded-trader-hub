import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, SearchX } from "lucide-react";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { AccountStatusBadge, EmptyState, PageHeader, Panel, PayoutStatusBadge, Pill, Pnl, TicketStatusBadge, traderTone } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { traderById } from "@/data/traders";
import { fmtDate, initials, signedUsd, sizeLabel, usd } from "@/lib/format";
import { getPlan, stageLabels } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import type { TradingAccount } from "@/types";

export const Route = createFileRoute("/admin/traders/$traderId")({
  head: ({ params }) => pageHead(`Trader ${params.traderId}`, "Trader profile with accounts, payouts and support tickets (sample data)."),
  component: TraderProfile,
});

function TraderProfile() {
  const { traderId } = Route.useParams();
  const { config, accounts, payouts, tickets } = useAppState();
  const trader = traderById(traderId);

  if (!trader) {
    return (
      <Panel>
        <EmptyState icon={SearchX} title="Trader not found" description="No trader has this ID." action={<Button asChild><Link to="/admin/traders">Back to traders</Link></Button>} />
      </Panel>
    );
  }
  const mine = accounts.filter((a) => a.traderId === trader.id);
  const myPayouts = payouts.filter((p) => p.traderId === trader.id);
  const myTickets = tickets.filter((t) => t.traderId === trader.id);

  const columns: Column<TradingAccount>[] = [
    { key: "number", header: "Account", cell: (a) => <span className="font-medium">{a.number}</span> },
    { key: "plan", header: "Plan", cell: (a) => `${getPlan(config, a.planId).name} ${sizeLabel(a.size)}` },
    { key: "stage", header: "Stage", cell: (a) => stageLabels[a.stage] },
    { key: "status", header: "Status", cell: (a) => <AccountStatusBadge status={a.status} /> },
    { key: "balance", header: "Balance", align: "right", cell: (a) => <span className="tabular">{usd(a.balance)}</span>, sortValue: (a) => a.balance },
    { key: "pnl", header: "P/L", align: "right", cell: (a) => <Pnl value={a.equity - a.size}>{signedUsd(a.equity - a.size)}</Pnl>, sortValue: (a) => a.equity - a.size },
    { key: "opened", header: "Opened", cell: (a) => <span className="tabular text-muted-foreground">{fmtDate(a.createdAt)}</span>, sortValue: (a) => Date.parse(a.createdAt) },
  ];

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2 text-muted-foreground">
        <Link to="/admin/traders">
          <ArrowLeft /> Traders
        </Link>
      </Button>
      <PageHeader title={trader.name} description={`${trader.id} · ${trader.email}`} actions={<Pill tone={traderTone[trader.status]} className="capitalize">{trader.status}</Pill>} />
      <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <Panel>
          <span className="grid size-14 place-items-center rounded-full bg-orange/15 font-display text-lg font-semibold text-orange">{initials(trader.name)}</span>
          <dl className="mt-5 space-y-3 text-sm">
            {[
              ["Country", trader.country],
              ["Joined", fmtDate(trader.joinedAt)],
              ["Accounts", String(mine.length)],
              ["Reward requests", String(myPayouts.length)],
              ["Support tickets", String(myTickets.length)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <Button asChild variant="outline" className="mt-5 w-full">
            <Link to="/admin/accounts" search={{ q: trader.name }}>Manage this trader's accounts</Link>
          </Button>
        </Panel>
        <div className="space-y-5">
          <Panel title="Accounts" bodyClassName="p-0">
            <DataTable caption="Trader accounts" columns={columns} rows={mine} rowKey={(a) => a.id} emptyTitle="No accounts" />
          </Panel>
          <Panel title="Reward requests">
            {myPayouts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reward requests.</p>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {myPayouts.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span>{p.id} · {fmtDate(p.requestedAt)} · {p.method}</span>
                    <span className="flex items-center gap-3">
                      <span className="tabular font-medium">{usd(p.amount)}</span>
                      <PayoutStatusBadge status={p.status} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Support tickets">
            {myTickets.length === 0 ? (
              <p className="text-sm text-muted-foreground">No support tickets.</p>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {myTickets.map((t) => (
                  <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <Link to="/admin/support" search={{ ticket: t.id }} className="underline-offset-4 hover:underline">{t.id} · {t.subject}</Link>
                    <TicketStatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
