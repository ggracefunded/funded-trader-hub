import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GalleryVerticalEnd, Share2 } from "lucide-react";
import { z } from "zod";

import { AccountPicker, PnlBars, tradeColumns } from "@/components/dashboard/parts";
import { accountSubject, PnlCardDialog, type PnlSubject } from "@/components/dashboard/ShareCards";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState, PageHeader, Panel, Pnl, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { tradesForAccount, tradeStats } from "@/data/trades";
import { pct, signedUsd } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { byDay, bySymbol } from "@/lib/stats";
import { inPeriod, periods, type PeriodId } from "@/lib/trader";
import { cn } from "@/lib/utils";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/recaps")({
  validateSearch: z.object({ account: z.string().optional().catch(undefined), period: z.string().optional().catch(undefined) }),
  head: () => pageHead("Recaps", "Weekly and monthly recaps of your trading: profit and loss, win rate, best symbols and best days."),
  component: Recaps,
});

function Recaps() {
  const { config } = useAppState();
  const accounts = useMyAccounts();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [card, setCard] = useState<PnlSubject | null>(null);
  const account = accounts.find((a) => a.id === search.account) ?? accounts[0];
  const period: PeriodId = periods.find((p) => p.id === search.period)?.id ?? "week";
  const label = periods.find((p) => p.id === period)?.label ?? "";
  const trades = useMemo(() => (account ? inPeriod(tradesForAccount(account), period) : []), [account, period]);

  if (!account) {
    return (
      <>
        <PageHeader title="Recaps" description="A summary of each week and month of your trading." />
        <Panel>
          <EmptyState icon={GalleryVerticalEnd} title="No accounts yet" description="Recaps appear once you have a trading account." action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
        </Panel>
      </>
    );
  }

  const s = tradeStats(trades);
  const days = byDay(trades).map((d) => ({ key: d.key.slice(5), pnl: d.pnl }));
  const symbols = bySymbol(trades);
  const best = [...trades].sort((a, b) => b.pnl - a.pnl)[0];
  const worst = [...trades].sort((a, b) => a.pnl - b.pnl)[0];
  const set = (patch: { account?: string; period?: string }) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });

  return (
    <>
      <PageHeader
        title="Recaps"
        description="A summary of each week and month of your trading, ready to share."
        actions={
          <>
            <AccountPicker accounts={accounts} value={account.id} config={config} onChange={(id) => set({ account: id })} />
            <Button disabled={trades.length === 0} onClick={() => setCard(accountSubject(config, account, trades, label))}>
              <Share2 /> Share recap
            </Button>
          </>
        }
      />

      <div role="tablist" aria-label="Period" className="mb-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-surface p-1">
        {periods.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={p.id === period} onClick={() => set({ period: p.id })} className={cn("whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors", p.id === period ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {p.label}
          </button>
        ))}
      </div>

      {trades.length === 0 ? (
        <Panel>
          <EmptyState icon={GalleryVerticalEnd} title={`No closed trades ${label.toLowerCase()}`} description="Pick another period or account to see a recap." />
        </Panel>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Net profit / loss" value={signedUsd(s.net)} hint={`${pct((s.net / account.size) * 100)} of the account`} tone={s.net >= 0 ? "green" : "red"} />
            <StatCard label="Trades" value={s.total} hint={`${s.wins} won · ${s.losses} lost`} />
            <StatCard label="Win rate" value={pct(s.winRate, 0)} hint={s.profitFactor === null ? "No losing trades" : `Profit factor ${s.profitFactor.toFixed(2)}`} />
            <StatCard label="Days traded" value={days.length} hint={`Average ${signedUsd(s.net / Math.max(1, days.length))} a day`} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Panel title="Profit and loss by day">
              <PnlBars data={days} label={`Profit and loss by day, ${label.toLowerCase()}`} />
            </Panel>
            <Panel title="Highlights">
              <dl className="divide-y divide-border/60 text-sm">
                {(
                  [
                    ["Best trade", best ? `${best.symbol} ${best.direction}` : "—", best?.pnl ?? 0],
                    ["Worst trade", worst ? `${worst.symbol} ${worst.direction}` : "—", worst?.pnl ?? 0],
                    ["Best symbol", symbols[0]?.key ?? "—", symbols[0]?.pnl ?? 0],
                    ["Weakest symbol", symbols[symbols.length - 1]?.key ?? "—", symbols[symbols.length - 1]?.pnl ?? 0],
                    ["Average win", `${s.wins} trades`, s.avgWin],
                    ["Average loss", `${s.losses} trades`, s.avgLoss],
                  ] as const
                ).map(([k, what, value]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right">
                      <span className="mr-3 uppercase text-muted-foreground">{what}</span>
                      <Pnl value={value} className="font-semibold">{signedUsd(value)}</Pnl>
                    </dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>

          <Panel className="mt-6" title={`Trades ${label.toLowerCase()}`} bodyClassName="p-0">
            <DataTable caption="Trades in this recap" columns={tradeColumns()} rows={trades} rowKey={(t) => t.id} pageSize={8} initialSort={{ key: "closed", dir: "desc" }} emptyTitle="No trades" />
          </Panel>
        </>
      )}
      <PnlCardDialog subject={card} onClose={() => setCard(null)} />
    </>
  );
}
