import { useMemo } from "react";

import { MOCK_NOW } from "@/config/brand";
import { certificates as issued } from "@/data/payouts";
import { DEMO_TRADER_ID, traders } from "@/data/traders";
import { tradesForAccount } from "@/data/trades";
import { sizeLabel, usd } from "@/lib/format";
import { shortName } from "@/lib/public-name";
import { getModel, getPlan } from "@/lib/rules";
import { inSeason, seasonStanding, type SeasonStanding } from "@/lib/season";
import { hashSeed, seeded } from "@/lib/seed";
import { notionalUsd } from "@/lib/stats";
import { useAppState, useMyAccounts } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { Certificate, ChallengeConfig, Order, Payout, Trade, TradingAccount } from "@/types";

/** Shared read models for the trader dashboard pages. */

export function useMyTrades(): Trade[] {
  const accounts = useMyAccounts();
  return useMemo(() => accounts.flatMap((a) => tradesForAccount(a)), [accounts]);
}

export function useMyPayouts(): Payout[] {
  const { payouts } = useAppState();
  return useMemo(() => payouts.filter((p) => p.traderId === DEMO_TRADER_ID), [payouts]);
}

/** An account counts as passed once its evaluation is complete. */
export const hasPassed = (a: TradingAccount) => a.status === "funded" || a.status === "review" || a.status === "payment_required";

export const totalRewarded = (payouts: Payout[]) => payouts.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);

/** Phase certificates on record plus one per funded account and one per completed reward. */
export function certificatesFor(config: ChallengeConfig, accounts: TradingAccount[], payouts: Payout[]): Certificate[] {
  const mine = new Set(accounts.map((a) => a.id));
  const line = (a: TradingAccount) => `${getPlan(config, a.planId).name} ${usd(a.size, 0)} ${getModel(config, a.modelId).name}`;
  const funded = accounts
    .filter((a) => a.status === "funded")
    .map((a): Certificate => {
      const passed = issued.filter((c) => c.accountId === a.id).sort((x, y) => y.issuedAt.localeCompare(x.issuedAt))[0];
      return {
        id: `CERT-${a.number.slice(-4)}-FD`,
        kind: "funded",
        accountId: a.id,
        title: "Funded Trader",
        issuedAt: passed?.issuedAt ?? a.createdAt,
        traderName: "",
        detail: `${line(a)} · trading a funded account`,
        facts: [["Account size", usd(a.size, 0)], ["Plan", getPlan(config, a.planId).name], ["Profit split", `${config.rules.profitSplitTraderPct}%`]],
      };
    });
  const rewards = payouts
    .filter((p) => p.status === "completed" && mine.has(p.accountId))
    .map((p): Certificate => {
      const a = accounts.find((x) => x.id === p.accountId);
      return {
        id: `CERT-${p.id}`,
        kind: "reward",
        accountId: p.accountId,
        title: "Reward Certificate",
        issuedAt: p.processedAt ?? p.requestedAt,
        traderName: "",
        detail: a ? `Performance reward on ${line(a)}` : "Performance reward",
        facts: [["Reward", usd(p.amount)], ["Account", a ? sizeLabel(a.size) : "—"], ["Method", p.method.replace(/ \(.*\)/, "")]],
      };
    });
  return [...funded, ...rewards, ...issued.filter((c) => mine.has(c.accountId))].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
}

export interface LeaderRow {
  traderId: string;
  name: string;
  country: string;
  accountNumber: string;
  size: number;
  funded: boolean;
  gainPct: number;
  profit: number;
  me: boolean;
}

/** Best standing account per trader, ranked by percentage gain. Breached and closed accounts do not rank. */
export function leaderboard(accounts: TradingAccount[], myName: string): LeaderRow[] {
  const best = new Map<string, LeaderRow>();
  for (const a of accounts) {
    if (a.status === "breached" || a.status === "closed" || a.status === "suspended") continue;
    const trader = traders.find((t) => t.id === a.traderId);
    if (!trader) continue;
    const me = a.traderId === DEMO_TRADER_ID;
    const row: LeaderRow = { traderId: a.traderId, name: me ? myName : shortName(trader.name), country: trader.country, accountNumber: a.number, size: a.size, funded: a.status === "funded", gainPct: ((a.balance - a.size) / a.size) * 100, profit: a.balance - a.size, me };
    const cur = best.get(a.traderId);
    if (!cur || row.gainPct > cur.gainPct) best.set(a.traderId, row);
  }
  return [...best.values()].filter((r) => r.gainPct > 0).sort((a, b) => b.gainPct - a.gainPct);
}

/** The trader's season points from their own trades, orders and completed rewards. */
export function mySeasonStanding(trades: Trade[], orders: Order[], payouts: Payout[]): SeasonStanding {
  return seasonStanding({
    volumeUsd: trades.filter((t) => inSeason(t.closedAt)).reduce((s, t) => s + notionalUsd(t), 0),
    spentUsd: orders.filter((o) => inSeason(o.placedAt)).reduce((s, o) => s + o.paidNow, 0),
    rewardedUsd: payouts.filter((p) => p.status === "completed" && p.processedAt && inSeason(p.processedAt)).reduce((s, p) => s + p.amount, 0),
    referralPoints: 0,
  });
}

/** SAMPLE DATA: season points for the other fictional traders, so the season has a ranking. */
export function seasonRivals(): { name: string; points: number }[] {
  const rand = seeded(hashSeed("ggfunded-season-01"));
  return traders
    .filter((t) => t.id !== DEMO_TRADER_ID && t.status === "active")
    .map((t) => ({ name: shortName(t.name), points: Math.round(40 + rand() * rand() * 2400) }));
}

export function useSeason() {
  const trades = useMyTrades();
  const payouts = useMyPayouts();
  const { data } = useTrader();
  return useMemo(() => {
    const standing = mySeasonStanding(trades, data.orders, payouts);
    const rivals = seasonRivals();
    return { standing, rivals, rank: rivals.filter((r) => r.points > standing.total).length + 1, of: rivals.length + 1 };
  }, [trades, data.orders, payouts]);
}

const DAY = 86400000;
export const NOW = Date.parse(MOCK_NOW);
export const daysUntil = (iso: string) => Math.max(0, Math.ceil((Date.parse(iso) - NOW) / DAY));

export type PeriodId = "week" | "last-week" | "month" | "all";
export const periods: { id: PeriodId; label: string }[] = [
  { id: "week", label: "This week" },
  { id: "last-week", label: "Last week" },
  { id: "month", label: "This month" },
  { id: "all", label: "All time" },
];

/** Start (inclusive) and end (exclusive) of a period in UTC milliseconds. Weeks start on Monday. */
export function periodRange(id: PeriodId): [number, number] {
  const today = Math.floor(NOW / DAY) * DAY;
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
  if (id === "week") return [monday, NOW + 1];
  if (id === "last-week") return [monday - 7 * DAY, monday];
  if (id === "month") {
    const d = new Date(NOW);
    return [Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1), NOW + 1];
  }
  return [0, NOW + 1];
}

export const inPeriod = (trades: Trade[], id: PeriodId) => {
  const [from, to] = periodRange(id);
  return trades.filter((t) => {
    const at = Date.parse(t.closedAt);
    return at >= from && at < to;
  });
};
