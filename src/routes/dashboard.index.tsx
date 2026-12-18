import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight, BadgeCheck, CalendarDays, Coins, DollarSign, LineChart, Rocket, Users, WalletCards } from "lucide-react";

import { AccountPicker, accountTitle, EquityChart, ObjectiveMeters, tradeColumns } from "@/components/dashboard/parts";
import { PromoCarousel } from "@/components/dashboard/PromoCarousel";
import { DataTable } from "@/components/shared/DataTable";
import { AccountStatusBadge, EmptyState, Note, PageHeader, Panel, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { tradesForAccount } from "@/data/trades";
import { pct, signedUsd, sizeLabel, usd } from "@/lib/format";
import { accountObjectives, getPlan, stageLabels } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { hasPassed, totalRewarded, useMyPayouts } from "@/lib/trader";
import { accountSearch } from "@/lib/validation";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/")({
  validateSearch: accountSearch,
  head: () => pageHead("Home", "Your rewards, accounts, offers and progress at a glance."),
  component: Overview,
});

function Overview() {
  const { config, session } = useAppState();
  const accounts = useMyAccounts();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const account = accounts.find((a) => a.id === search.account) ?? accounts[0];
  const payouts = useMyPayouts();

  const top = (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 text-2xl font-bold sm:text-4xl">Welcome Back, {session?.name ?? "trader"}</h1>
        <Button asChild variant="cta" size="lg">
          <Link to="/checkout">
            New Challenge <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label="Total Payouts" value={usd(totalRewarded(payouts))} hint="Rewards completed" icon={Coins} />
          <StatCard label="Number of Accounts" value={accounts.length} hint={`${accounts.filter((a) => a.status === "active").length} in a challenge`} icon={Users} />
          <StatCard label="Accounts Passed" value={accounts.filter(hasPassed).length} hint="Evaluation completed" icon={BadgeCheck} />
          <StatCard label="Funded Accounts" value={accounts.filter((a) => a.status === "funded").length} hint="Earning rewards" icon={Rocket} />
        </div>
        <PromoCarousel />
      </div>
    </>
  );

  if (!account) {
    return (
      <>
        {top}
        <Panel className="mt-6">
          <EmptyState icon={WalletCards} title="No accounts available" description="Start a challenge to see your accounts here." action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
        </Panel>
      </>
    );
  }

  const o = accountObjectives(config, account);
  const trades = tradesForAccount(account);
  const plan = getPlan(config, account.planId);

  return (
    <>
      {top}

      <Panel className="mt-6" title="Your accounts" action={<Button asChild variant="outline" size="sm"><Link to="/dashboard/accounts">View all</Link></Button>} bodyClassName="grid gap-3 p-4 sm:grid-cols-2 2xl:grid-cols-3">
        {accounts.slice(0, 6).map((a) => (
          <Link key={a.id} to="/dashboard/accounts/$accountId" params={{ accountId: a.id }} className="rounded-lg border border-border bg-background/50 p-4 transition-colors hover:border-primary/50">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display font-semibold">{a.number}</p>
              <AccountStatusBadge status={a.status} />
            </div>
            <p className="mt-1 truncate text-xs text-muted-foreground">{accountTitle(config, a)}</p>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <span className="tabular font-display text-lg font-semibold">{usd(a.balance)}</span>
              <span className={a.balance >= a.size ? "tabular text-sm text-success" : "tabular text-sm text-danger"}>{signedUsd(a.balance - a.size)}</span>
            </div>
          </Link>
        ))}
      </Panel>

      <div className="mt-8" />
      <PageHeader
        title="Account overview"
        description={`${account.number} · ${plan.name} ${sizeLabel(account.size)} · ${stageLabels[account.stage]}`}
        actions={
          <>
            <AccountStatusBadge status={account.status} />
            <AccountPicker accounts={accounts} value={account.id} config={config} onChange={(id) => navigate({ to: ".", search: { account: id }, replace: true, resetScroll: false })} />
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Balance" value={usd(account.balance)} hint={`Started at ${usd(account.size, 0)}`} icon={DollarSign} />
        <StatCard label="Equity" value={usd(account.equity)} hint={`Floating ${signedUsd(account.equity - account.balance)}`} icon={LineChart} />
        <StatCard label="Total profit / loss" value={signedUsd(o.totalPnl)} hint={pct(o.totalPnlPct)} icon={Activity} tone={o.totalPnl >= 0 ? "green" : "red"} />
        <StatCard label="Today's profit / loss" value={signedUsd(account.todayPnl)} hint={`Trading days ${o.tradingDays.done} of ${o.tradingDays.required}`} icon={CalendarDays} tone={account.todayPnl > 0 ? "green" : account.todayPnl < 0 ? "red" : "neutral"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Account balance" description="Balance after each closed trade">
          <EquityChart account={account} />
        </Panel>
        <Panel
          title="Objectives"
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/objectives" search={{ account: account.id }}>Details</Link>
            </Button>
          }
        >
          <ObjectiveMeters config={config} account={account} />
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Recent trades"
        bodyClassName="p-0"
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/history">View all</Link>
          </Button>
        }
      >
        <DataTable caption="Recent closed trades" columns={tradeColumns()} rows={trades.slice(0, 6)} rowKey={(t) => t.id} emptyTitle="No closed trades yet" emptyDescription="Closed trades on this account will appear here." />
      </Panel>
      <Note className="mt-6">All figures on this dashboard are sample data for a trading account.</Note>
    </>
  );
}
