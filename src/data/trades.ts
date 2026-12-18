import { instruments, MOCK_NOW } from "@/config/brand";
import { hashSeed, pick, round2, seeded } from "@/lib/seed";
import type { Position, Trade, TradingAccount } from "@/types";

/**
 * MOCK DATA: sample trades are generated from the account so the totals always
 * agree with the account's balance, today's P/L and trading days.
 */
const DAY = 86400000;
const now = Date.parse(MOCK_NOW);
const todayStart = Math.floor(now / DAY) * DAY;
const SYMBOLS = instruments.filter((i) => i.group !== "Crypto");

function makeTrade(rand: () => number, account: TradingAccount, index: number, pnl: number, dayStart: number, maxMs: number): Trade {
  const inst = pick(rand, SYMBOLS);
  const direction = rand() > 0.5 ? "buy" : "sell";
  const volume = pick(rand, [0.05, 0.1, 0.1, 0.2, 0.25, 0.5]);
  const entry = inst.price * (1 + (rand() - 0.5) * 0.012);
  const move = pnl / (volume * inst.contractSize);
  const exit = direction === "buy" ? entry + move : entry - move;
  const risk = Math.abs(move) * (0.8 + rand() * 0.8) + inst.spread * 4;
  const sl = direction === "buy" ? entry - risk : entry + risk;
  const tp = direction === "buy" ? entry + risk * 1.8 : entry - risk * 1.8;
  const opened = dayStart + Math.floor((0.05 + rand() * 0.8) * maxMs);
  const closed = Math.min(opened + Math.floor((0.2 + rand() * 4) * 3600000), dayStart + maxMs);
  const f = (n: number) => Number(n.toFixed(inst.digits));
  return {
    id: `${account.id}-t${index + 1}`,
    accountId: account.id,
    symbol: inst.symbol,
    direction,
    volume,
    entryPrice: f(entry),
    exitPrice: f(exit),
    stopLoss: rand() > 0.12 ? f(sl) : null,
    takeProfit: rand() > 0.3 ? f(tp) : null,
    pnl: round2(pnl),
    openedAt: new Date(opened).toISOString(),
    closedAt: new Date(closed).toISOString(),
  };
}

/** Split `total` into `n` realistic wins and losses that add up exactly. */
function split(rand: () => number, total: number, n: number): number[] {
  if (n <= 0) return [];
  const raw = Array.from({ length: n }, () => (rand() > 0.42 ? 1 : -1) * (12 + rand() * 70));
  const shift = (total - raw.reduce((a, b) => a + b, 0)) / n;
  const out = raw.map((v) => round2(v + shift));
  const drift = round2(total - out.reduce((a, b) => a + b, 0));
  out[0] = round2((out[0] ?? 0) + drift);
  return out;
}

const cache = new Map<string, Trade[]>();

export function tradesForAccount(account: TradingAccount): Trade[] {
  const key = `${account.id}:${account.balance}:${account.todayPnl}:${account.tradingDays}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const rand = seeded(hashSeed(account.id));
  const tradedToday = account.todayPnl !== 0;
  const pastDays = Math.max(1, account.tradingDays - (tradedToday ? 1 : 0));
  const perDay = Array.from({ length: pastDays }, () => 2 + Math.floor(rand() * 3));
  const pastCount = perDay.reduce((a, b) => a + b, 0);
  const pastPnls = split(rand, account.balance - account.size - account.todayPnl, pastCount);

  const trades: Trade[] = [];
  let i = 0;
  perDay.forEach((count, d) => {
    const dayStart = todayStart - (pastDays - d) * DAY - (d < pastDays - 2 ? DAY : 0);
    for (let k = 0; k < count; k++) {
      trades.push(makeTrade(rand, account, i, pastPnls[i] ?? 0, dayStart, DAY - 3600000));
      i++;
    }
  });
  if (tradedToday) {
    for (const pnl of split(rand, account.todayPnl, 2)) {
      trades.push(makeTrade(rand, account, i, pnl, todayStart, now - todayStart));
      i++;
    }
  }
  trades.sort((a, b) => Date.parse(b.closedAt) - Date.parse(a.closedAt));
  cache.set(key, trades);
  return trades;
}

export interface OpenPosition extends Position {
  pnl: number;
}

/** Open positions whose floating P/L equals equity − balance. */
export function positionsForAccount(account: TradingAccount): OpenPosition[] {
  const floating = round2(account.equity - account.balance);
  if (floating === 0) return [];
  const rand = seeded(hashSeed(account.id + "-pos"));
  const parts = Math.abs(floating) > 20 ? [round2(floating * 0.65), round2(floating - round2(floating * 0.65))] : [floating];
  return parts.map((pnl, idx) => {
    const inst = pick(rand, SYMBOLS);
    const direction = rand() > 0.5 ? "buy" : "sell";
    const volume = pick(rand, [0.1, 0.2, 0.25]);
    const entry = inst.price * (1 + (rand() - 0.5) * 0.004);
    const risk = inst.price * 0.003;
    const f = (n: number) => Number(n.toFixed(inst.digits));
    return {
      id: `${account.id}-p${idx + 1}`,
      symbol: inst.symbol,
      direction,
      volume,
      entryPrice: f(entry),
      stopLoss: f(direction === "buy" ? entry - risk : entry + risk),
      takeProfit: f(direction === "buy" ? entry + risk * 2 : entry - risk * 2),
      openedAt: new Date(now - (idx + 1) * 5400000).toISOString(),
      pnl,
    };
  });
}

export interface EquityPoint {
  label: string;
  equity: number;
}

export function equityCurve(account: TradingAccount): EquityPoint[] {
  const ordered = [...tradesForAccount(account)].reverse();
  let running = account.size;
  const points: EquityPoint[] = [{ label: "Start", equity: account.size }];
  ordered.forEach((t, idx) => {
    running = round2(running + t.pnl);
    points.push({ label: `#${idx + 1}`, equity: running });
  });
  return points;
}

export interface TradeStats {
  total: number;
  wins: number;
  losses: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number | null;
  best: number;
  worst: number;
  net: number;
}

export function tradeStats(trades: Trade[]): TradeStats {
  const wins = trades.filter((t) => t.pnl > 0);
  const losses = trades.filter((t) => t.pnl <= 0);
  const sum = (list: Trade[]) => list.reduce((a, t) => a + t.pnl, 0);
  const grossWin = sum(wins);
  const grossLoss = Math.abs(sum(losses));
  return {
    total: trades.length,
    wins: wins.length,
    losses: losses.length,
    winRate: trades.length ? (wins.length / trades.length) * 100 : 0,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? -grossLoss / losses.length : 0,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : null,
    best: trades.reduce((m, t) => Math.max(m, t.pnl), 0),
    worst: trades.reduce((m, t) => Math.min(m, t.pnl), 0),
    net: round2(grossWin - grossLoss),
  };
}
