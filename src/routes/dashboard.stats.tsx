import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, Share2 } from "lucide-react";

import { AccountPicker, EquityChart, PnlBars } from "@/components/dashboard/parts";
import { accountSubject, PnlCardDialog, tradeSubject, type PnlSubject } from "@/components/dashboard/ShareCards";
import { EmptyState, Meter, PageHeader, Panel, Pnl, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { tradesForAccount, tradeStats } from "@/data/trades";
import { fmtDateTime, pct, signedUsd, usd } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { avgHoldMinutes, byDay, bySide, bySymbol, byWeekday, holdLabel, streaks } from "@/lib/stats";
import { accountSearch } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/stats")({
  validateSearch: accountSearch,
  head: () => pageHead("My Stats", "Win rate, profit factor, best symbols, best days and a daily profit and loss calendar for each account."),
  component: Stats,
});

function Stats() {
  const { config } = useAppState();
  const accounts = useMyAccounts();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [card, setCard] = useState<PnlSubject | null>(null);
  const account = accounts.find((a) => a.id === search.account) ?? accounts[0];
  const trades = useMemo(() => (account ? tradesForAccount(account) : []), [account]);

  if (!account) {
    return (
      <>
        <PageHeader title="My Stats" description="Your trading numbers, account by account." />
        <Panel>
          <EmptyState icon={BarChart3} title="No accounts yet" description="Statistics appear once you have a trading account." action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
        </Panel>
      </>
    );
  }

  const s = tradeStats(trades);
  const run = streaks(trades);
  const symbols = bySymbol(trades);
  const sides = bySide(trades);
  const days = byDay(trades);
  const top = Math.max(1, ...symbols.map((b) => Math.abs(b.pnl)));
  const dayTop = Math.max(1, ...days.map((d) => Math.abs(d.pnl)));
  const best = [...trades].sort((a, b) => b.pnl - a.pnl)[0];

  return (
    <>
      <PageHeader
        title="My Stats"
        description="Your trading numbers, account by account."
        actions={
          <>
            <AccountPicker accounts={accounts} value={account.id} config={config} onChange={(id) => navigate({ to: ".", search: { account: id }, replace: true, resetScroll: false })} />
            <Button disabled={trades.length === 0} onClick={() => setCard(accountSubject(config, account))}>
              <Share2 /> Share result
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net profit / loss" value={signedUsd(s.net)} hint={pct((s.net / account.size) * 100)} tone={s.net >= 0 ? "green" : "red"} />
        <StatCard label="Win rate" value={pct(s.winRate, 0)} hint={`${s.wins} won · ${s.losses} lost`} />
        <StatCard label="Profit factor" value={s.profitFactor === null ? "—" : s.profitFactor.toFixed(2)} hint="Gross profit ÷ gross loss" />
        <StatCard label="Average hold time" value={holdLabel(avgHoldMinutes(trades))} hint={`${s.total} closed trades`} />
        <StatCard label="Average win" value={usd(s.avgWin)} tone="green" />
        <StatCard label="Average loss" value={usd(Math.abs(s.avgLoss))} tone="red" />
        <StatCard label="Best trade" value={signedUsd(s.best)} hint={best ? `${best.symbol} · ${fmtDateTime(best.closedAt)}` : undefined} tone="green" />
        <StatCard label="Longest streaks" value={`${run.win}W / ${run.loss}L`} hint="Wins and losses in a row" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Balance curve" description="Balance after each closed trade">
          <EquityChart account={account} />
        </Panel>
        <Panel title="Profit and loss by weekday">
          <PnlBars data={byWeekday(trades)} label="Profit and loss by weekday" />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="By symbol">
          {symbols.length === 0 ? (
            <p className="text-sm text-muted-foreground">No closed trades yet.</p>
          ) : (
            <ul className="space-y-4">
              {symbols.map((b) => (
                <li key={b.key}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium">{b.key}</span>
                    <span className="text-muted-foreground">
                      {b.trades} trades · {Math.round((b.wins / b.trades) * 100)}% won · <Pnl value={b.pnl} className="font-semibold">{signedUsd(b.pnl)}</Pnl>
                    </span>
                  </div>
                  <Meter className="mt-2" value={(Math.abs(b.pnl) / top) * 100} tone={b.pnl >= 0 ? "green" : "red"} label={`${b.key} profit and loss`} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="space-y-6">
          <Panel title="Buy against sell">
            <div className="grid grid-cols-2 gap-3">
              {(["buy", "sell"] as const).map((side) => {
                const b = sides.find((x) => x.key === side);
                return (
                  <div key={side} className="rounded-lg border border-border bg-background/50 p-4">
                    <p className={cn("text-xs font-semibold uppercase tracking-wider", side === "buy" ? "text-success" : "text-danger")}>{side}</p>
                    <p className="tabular mt-2 font-display text-xl font-semibold">{b ? signedUsd(b.pnl) : usd(0)}</p>
                    <p className="text-xs text-muted-foreground">{b ? `${b.trades} trades · ${Math.round((b.wins / b.trades) * 100)}% won` : "No trades"}</p>
                  </div>
                );
              })}
            </div>
          </Panel>
          <Panel title="Daily results" description="Each day with a closed trade">
            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-4 2xl:grid-cols-6">
              {days.map((d) => (
                <li key={d.key} title={`${d.trades} trades`} className={cn("rounded-md border p-2 text-center", d.pnl >= 0 ? "border-success/40" : "border-danger/40")} style={{ backgroundColor: `color-mix(in oklab, var(${d.pnl >= 0 ? "--success" : "--danger"}) ${Math.round(8 + (Math.abs(d.pnl) / dayTop) * 30)}%, transparent)` }}>
                  <p className="text-[11px] text-muted-foreground">{d.key.slice(8)}/{d.key.slice(5, 7)}</p>
                  <p className="tabular text-xs font-semibold">{d.pnl >= 0 ? "+" : "−"}${Math.abs(Math.round(d.pnl))}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      {best && (
        <Panel className="mt-6" title="Share your best trade" bodyClassName="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {best.symbol} {best.direction}, closed {fmtDateTime(best.closedAt)}: <Pnl value={best.pnl} className="font-semibold">{signedUsd(best.pnl)}</Pnl>
          </p>
          <Button variant="outline" onClick={() => setCard(tradeSubject(config, best, account))}>
            <Share2 /> Make a card
          </Button>
        </Panel>
      )}
      <PnlCardDialog subject={card} onClose={() => setCard(null)} />
    </>
  );
}
