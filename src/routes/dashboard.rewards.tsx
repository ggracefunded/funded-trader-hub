import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Lock, ShoppingCart, TrendingUp, Trophy, Users, Wallet } from "lucide-react";

import { Note, PageHeader, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/format";
import { publicName } from "@/lib/public-name";
import { season } from "@/lib/season";
import { pageHead } from "@/lib/seo";
import { daysUntil, useSeason } from "@/lib/trader";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/rewards")({
  head: () => pageHead("Rewards", `${season.name}: earn points on every trade, challenge and reward, and climb the tiers.`),
  component: Rewards,
});

const num = (n: number) => n.toLocaleString("en-US");

function Rewards() {
  const { session } = useAppState();
  const { data } = useTrader();
  const { standing, rivals, rank, of } = useSeason();
  const e = season.earn;
  const last = season.tiers[season.tiers.length - 1]?.at ?? 1;
  const nodes = [{ name: "Start", at: 0, multiplier: 1 }, ...season.tiers];
  const fill = Math.min(100, (standing.raw / last) * 100);
  const next = season.tiers[standing.tierIndex + 1];
  const me = publicName(data.profile, session?.name ?? "Trader");
  const board = [...rivals.map((r) => ({ ...r, me: false })), { name: me, points: standing.total, me: true }].sort((a, b) => b.points - a.points);
  const shown = board.slice(0, 8);
  if (!shown.some((r) => r.me)) shown.push({ name: me, points: standing.total, me: true });

  const ways = [
    { icon: TrendingUp, title: "Volume traded", rate: `${e.per10kVolume} pt per $10K traded`, yours: standing.parts.volume, to: "/trading", cta: "Open terminal" },
    { icon: ShoppingCart, title: "Challenges bought", rate: `${e.perDollarSpent} pts per $1 spent`, yours: standing.parts.spent, to: "/checkout", cta: "New challenge" },
    { icon: Wallet, title: "Rewards paid", rate: `${e.perDollarRewarded} pt per $1 paid to you`, yours: standing.parts.rewarded, to: "/dashboard/payouts", cta: "Withdrawal" },
    { icon: Users, title: "Referrals", rate: `${e.referralSharePct}% of your referrals' points`, yours: standing.parts.referrals, to: "/dashboard/affiliate", cta: "Invite traders" },
  ] as const;

  return (
    <>
      <PageHeader title="Rewards" description="Every trade, challenge and reward earns season points. Reach a tier and everything after it earns more." />

      <section className="relative overflow-hidden rounded-2xl border border-orange/40 bg-linear-to-br from-surface via-surface to-orange/15 p-5 shadow-card sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange">Season pass</p>
            <h2 className="mt-2 text-3xl font-extrabold uppercase sm:text-5xl">{season.name}</h2>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4" />
              {fmtDate(season.startsAt)} – {fmtDate(season.endsAt)}
              <span className="rounded-full bg-orange/20 px-2.5 py-0.5 text-xs font-bold text-orange">{daysUntil(season.endsAt)}d left</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-background/60 p-4 sm:min-w-44">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Total points</p>
              <p className="tabular mt-1 font-display text-3xl font-extrabold">{num(standing.total)}</p>
              <p className="mt-1 text-xs text-orange">{standing.tierIndex < 0 ? "No tier bonus yet" : `${standing.multiplier}x on new points`}</p>
            </div>
            <div className="rounded-xl border border-border bg-background/60 p-4 sm:min-w-44">
              <p className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Leaderboard <Trophy className="size-4 text-orange" />
              </p>
              <p className="tabular mt-1 font-display text-3xl font-extrabold">{standing.total > 0 ? `#${rank}` : "—"}</p>
              <p className="mt-1 text-xs text-muted-foreground">{standing.total > 0 ? `of ${of} traders` : "Not ranked yet"}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-10">
          <div className="relative mx-auto max-w-4xl px-6 sm:px-10">
            <div className="absolute inset-x-6 top-7 h-1 -translate-y-1/2 rounded-full bg-surface-2 sm:inset-x-10" />
            <div className="absolute inset-x-6 top-7 h-1 -translate-y-1/2 sm:inset-x-10">
              <div className="h-full rounded-full bg-orange transition-[width] duration-700" style={{ width: `${fill}%` }} />
              <span className="absolute -top-9 -translate-x-1/2 whitespace-nowrap rounded-full bg-orange px-2.5 py-0.5 text-[11px] font-bold text-orange-foreground" style={{ left: `${fill}%` }}>
                You · {num(standing.raw)}
              </span>
            </div>
            <ol className="relative flex justify-between">
              {nodes.map((n, i) => {
                const reached = standing.raw >= n.at;
                return (
                  <li key={n.name} className={cn("flex w-0 flex-col items-center text-center", i === 0 && "items-start text-left", i === nodes.length - 1 && "items-end text-right")}>
                    <span className={cn("grid size-14 place-items-center rounded-full border-2 font-display text-sm font-bold", reached ? "border-orange bg-orange text-orange-foreground shadow-cta" : "border-border bg-surface text-muted-foreground")}>
                      {reached ? `${n.multiplier}x` : <Lock className="size-5" />}
                    </span>
                    <span className="mt-2 whitespace-nowrap text-sm font-semibold">{n.name}</span>
                    <span className="whitespace-nowrap text-[11px] text-muted-foreground">{n.at === 0 ? "1x" : `${num(n.at)} pts · ${n.multiplier}x`}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="mt-8 rounded-xl border border-dashed border-orange/50 bg-background/40 px-4 py-3 text-sm text-muted-foreground">
            {next ? (
              <>
                <strong className="text-foreground">{num(standing.toNext ?? 0)} more points</strong> to unlock {next.name} and earn <strong className="text-orange">{next.multiplier}x</strong> on everything after.
              </>
            ) : (
              <>
                You are at the top tier. Every new point counts <strong className="text-orange">{standing.multiplier}x</strong>.
              </>
            )}
          </p>
        </div>
      </section>

      <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-xl font-bold uppercase">Ways to earn</h2>
        <p className="text-sm text-muted-foreground">Your points so far in each</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ways.map((w) => (
          <article key={w.title} className="flex flex-col rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-orange/15 text-orange">
                <w.icon className="size-5" />
              </span>
              <h3 className="font-semibold">{w.title}</h3>
            </div>
            <p className="mt-4 font-display text-lg font-bold text-orange">{w.rate}</p>
            <p className="mt-4 flex-1 text-sm text-muted-foreground">
              Earned: <span className="tabular font-semibold text-foreground">{num(w.yours)} pts</span>
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to={w.to}>{w.cta}</Link>
            </Button>
          </article>
        ))}
      </div>

      <Panel className="mt-8" title="Season leaderboard" description="Points after tier bonuses" bodyClassName="p-0">
        <ol className="divide-y divide-border">
          {shown.map((r) => (
            <li key={r.name + r.points} className={cn("flex items-center gap-4 px-5 py-3 text-sm", r.me && "bg-orange/10")}>
              <span className="tabular w-8 font-display font-bold text-muted-foreground">#{board.indexOf(r) + 1 || rank}</span>
              <span className="min-w-0 flex-1 truncate font-medium">
                {r.name} {r.me && <span className="ml-1 text-xs font-semibold text-orange">You</span>}
              </span>
              <span className="tabular font-semibold">{num(r.points)} pts</span>
            </li>
          ))}
        </ol>
      </Panel>
      <Note className="mt-6">Points are worked out from your own closed trades, orders and completed rewards inside the season dates. Other traders on the season leaderboard are sample entries.</Note>
    </>
  );
}
