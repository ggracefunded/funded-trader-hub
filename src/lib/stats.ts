import { getInstrument } from "@/data/market";
import { round2 } from "@/lib/seed";
import type { Trade } from "@/types";

/** Trade breakdowns used by Recaps, My Stats and the season points. */
export interface Bucket {
  key: string;
  trades: number;
  wins: number;
  pnl: number;
}

function bucket(trades: Trade[], keyOf: (t: Trade) => string): Bucket[] {
  const map = new Map<string, Bucket>();
  for (const t of trades) {
    const key = keyOf(t);
    const b = map.get(key) ?? { key, trades: 0, wins: 0, pnl: 0 };
    b.trades += 1;
    if (t.pnl > 0) b.wins += 1;
    b.pnl = round2(b.pnl + t.pnl);
    map.set(key, b);
  }
  return [...map.values()];
}

export const bySymbol = (trades: Trade[]) => bucket(trades, (t) => t.symbol).sort((a, b) => b.pnl - a.pnl);
export const bySide = (trades: Trade[]) => bucket(trades, (t) => t.direction);

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function byWeekday(trades: Trade[]): Bucket[] {
  const found = bucket(trades, (t) => WEEKDAYS[new Date(t.closedAt).getUTCDay()] ?? "");
  return ["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => found.find((b) => b.key === d) ?? { key: d, trades: 0, wins: 0, pnl: 0 });
}

/** One entry per UTC day with at least one closed trade, oldest first. */
export const byDay = (trades: Trade[]) => bucket(trades, (t) => t.closedAt.slice(0, 10)).sort((a, b) => a.key.localeCompare(b.key));

/** Longest run of winning and of losing trades, in closing order. */
export function streaks(trades: Trade[]): { win: number; loss: number } {
  const ordered = [...trades].sort((a, b) => a.closedAt.localeCompare(b.closedAt));
  let win = 0;
  let loss = 0;
  let run = 0;
  let last: boolean | null = null;
  for (const t of ordered) {
    const won = t.pnl > 0;
    run = won === last ? run + 1 : 1;
    last = won;
    if (won) win = Math.max(win, run);
    else loss = Math.max(loss, run);
  }
  return { win, loss };
}

/** Average time a trade stayed open, in minutes. */
export function avgHoldMinutes(trades: Trade[]): number {
  if (!trades.length) return 0;
  const total = trades.reduce((s, t) => s + (Date.parse(t.closedAt) - Date.parse(t.openedAt)), 0);
  return Math.round(total / trades.length / 60000);
}

/** Dollar value traded. Forex lots count as 100,000 units of the base currency. */
export function notionalUsd(t: Trade): number {
  const inst = getInstrument(t.symbol);
  return inst.group === "Forex" ? t.volume * 100000 : t.volume * inst.contractSize * t.entryPrice;
}

export const holdLabel = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`);
