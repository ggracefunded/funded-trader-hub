import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, BadgeCheck, Copy, Rocket, Share2, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Avatar } from "@/components/dashboard/ProfileDialog";
import { accountTitle } from "@/components/dashboard/parts";
import { accountSubject, PnlCardDialog, type PnlSubject } from "@/components/dashboard/ShareCards";
import { AccountStatusBadge, EmptyState, PageHeader, Panel, Pnl, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { socialNetworks } from "@/data/dashboard";
import { tradeStats } from "@/data/trades";
import { fmtDate, pct, signedUsd, usd } from "@/lib/format";
import { publicName } from "@/lib/public-name";
import { pageHead } from "@/lib/seo";
import { certificatesFor, hasPassed, totalRewarded, useMyPayouts, useMyTrades } from "@/lib/trader";
import { useAppState, useMyAccounts } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/track-record")({
  head: () => pageHead("Track Record", "Your public record: accounts passed, funded accounts, rewards and milestones."),
  component: TrackRecord,
});

function TrackRecord() {
  const { config, session } = useAppState();
  const { data } = useTrader();
  const accounts = useMyAccounts();
  const payouts = useMyPayouts();
  const trades = useMyTrades();
  const [card, setCard] = useState<PnlSubject | null>(null);
  const name = publicName(data.profile, session?.name ?? "Trader");
  const stats = tradeStats(trades);
  const best = [...accounts].filter((a) => a.status !== "breached").sort((a, b) => (b.balance - b.size) / b.size - (a.balance - a.size) / a.size)[0];

  const timeline = [
    ...certificatesFor(config, accounts, payouts).map((c) => ({ at: c.issuedAt, icon: c.kind === "reward" ? Wallet : c.kind === "funded" ? Rocket : Award, title: c.title, detail: c.detail })),
    ...accounts.map((a) => ({ at: a.createdAt, icon: ShoppingBag, title: `Started ${a.number}`, detail: accountTitle(config, a).split(" · ")[0] ?? "" })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const summary = [`${name} at GGFUNDED`, `Accounts passed: ${accounts.filter(hasPassed).length}`, `Funded accounts: ${accounts.filter((a) => a.status === "funded").length}`, `Rewards received: ${usd(totalRewarded(payouts))}`, `Win rate: ${pct(stats.winRate, 0)} over ${stats.total} trades`].join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("Track record copied");
    } catch {
      toast.error("Copying is blocked in this browser");
    }
  };

  return (
    <>
      <PageHeader title="Track Record" description="What other traders see about you: results only, under your public name." />

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-border bg-linear-to-br from-surface to-primary/15 p-5 shadow-card sm:p-7">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="size-20 text-2xl" />
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate font-display text-2xl font-bold">
              {name} {accounts.some((a) => a.status === "funded") && <BadgeCheck className="size-5 shrink-0 text-primary-soft" aria-label="Funded trader" />}
            </p>
            <p className="text-sm text-muted-foreground">{[data.profile.country, accounts.length ? `Trading since ${fmtDate([...accounts].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]?.createdAt ?? "")}` : null].filter(Boolean).join(" · ")}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {socialNetworks.filter((n) => data.profile.socials[n.id]).map((n) => (
                <li key={n.id}>
                  {n.name}: <span className="text-foreground">{data.profile.socials[n.id]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={copy}>
            <Copy /> Copy summary
          </Button>
          <Button disabled={!best} onClick={() => best && setCard(accountSubject(config, best))}>
            <Share2 /> Share best account
          </Button>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Accounts passed" value={accounts.filter(hasPassed).length} hint={`of ${accounts.length} started`} icon={BadgeCheck} />
        <StatCard label="Funded accounts" value={accounts.filter((a) => a.status === "funded").length} icon={Rocket} />
        <StatCard label="Rewards received" value={usd(totalRewarded(payouts))} hint={`${payouts.filter((p) => p.status === "completed").length} completed`} icon={Wallet} tone="green" />
        <StatCard label="Win rate" value={pct(stats.winRate, 0)} hint={`${stats.total} closed trades`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Accounts" bodyClassName="p-0">
          {accounts.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No accounts yet" action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
          ) : (
            <ul className="divide-y divide-border">
              {accounts.map((a) => (
                <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <Link to="/dashboard/accounts/$accountId" params={{ accountId: a.id }} className="font-medium underline-offset-4 hover:underline">{a.number}</Link>
                    <p className="truncate text-xs text-muted-foreground">{accountTitle(config, a)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Pnl value={a.balance - a.size} className="text-sm font-semibold">{signedUsd(a.balance - a.size)}</Pnl>
                    <AccountStatusBadge status={a.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Milestones">
          {timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">Milestones appear as you start accounts, pass phases and receive rewards.</p>
          ) : (
            <ol className="relative space-y-5 border-l border-border pl-6">
              {timeline.slice(0, 12).map((t, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[2.05rem] grid size-7 place-items-center rounded-full border border-border bg-surface-2 text-primary-soft">
                    <t.icon className="size-3.5" />
                  </span>
                  <p className="text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-muted-foreground">{t.detail}</p>
                  <p className="text-[11px] text-muted-foreground/80">{fmtDate(t.at)}</p>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
      <PnlCardDialog subject={card} onClose={() => setCard(null)} />
    </>
  );
}
