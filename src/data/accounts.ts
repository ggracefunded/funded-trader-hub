import { MOCK_NOW } from "@/config/brand";
import { hashSeed, pick, round2, seeded } from "@/lib/seed";
import type { AccountStage, AccountStatus, PlanId, TradingAccount } from "@/types";

import { DEMO_TRADER_ID, traders } from "./traders";

/** MOCK DATA: fictional accounts. */
const DAY = 86400000;
const now = Date.parse(MOCK_NOW);
const daysAgo = (d: number) => new Date(now - d * DAY).toISOString();

const demo: TradingAccount[] = [
  { id: "acc-500142", number: "GG-500142", traderId: DEMO_TRADER_ID, planId: "alpha", size: 5000, stage: "phase1", status: "active", balance: 5212.1, equity: 5236.4, todayPnl: -42.3, tradingDays: 4, createdAt: daysAgo(9), payLater: false },
  { id: "acc-500118", number: "GG-500118", traderId: DEMO_TRADER_ID, planId: "delta", size: 5000, stage: "phase2", status: "active", balance: 5148.6, equity: 5164.2, todayPnl: 38.5, tradingDays: 3, createdAt: daysAgo(21), payLater: false },
  { id: "acc-500097", number: "GG-500097", traderId: DEMO_TRADER_ID, planId: "omega", size: 5000, stage: "phase2", status: "review", balance: 5262, equity: 5262, todayPnl: 0, tradingDays: 7, createdAt: daysAgo(30), payLater: false },
  { id: "acc-500071", number: "GG-500071", traderId: DEMO_TRADER_ID, planId: "alpha", size: 5000, stage: "phase2", status: "payment_required", balance: 5255.4, equity: 5255.4, todayPnl: 0, tradingDays: 6, createdAt: daysAgo(38), payLater: true },
  { id: "acc-500033", number: "GG-500033", traderId: DEMO_TRADER_ID, planId: "delta", size: 5000, stage: "funded", status: "funded", balance: 5318.7, equity: 5301.2, todayPnl: 24.1, tradingDays: 12, createdAt: daysAgo(52), payLater: false },
  { id: "acc-500012", number: "GG-500012", traderId: DEMO_TRADER_ID, planId: "alpha", size: 5000, stage: "phase1", status: "breached", balance: 4688.2, equity: 4688.2, todayPnl: 0, tradingDays: 5, createdAt: daysAgo(60), payLater: false },
];

const PLANS: PlanId[] = ["alpha", "delta", "omega"];
const MAX_DD: Record<PlanId, number> = { alpha: 6, delta: 8, omega: 10 };

function buildOthers(): TradingAccount[] {
  const rand = seeded(hashSeed("ggfunded-accounts"));
  const out: TradingAccount[] = [];
  let n = 500200;
  for (const trader of traders) {
    if (trader.id === DEMO_TRADER_ID) continue;
    const count = rand() > 0.6 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const planId = pick(rand, PLANS);
      const roll = rand();
      let status: AccountStatus = "active";
      let stage: AccountStage = rand() > 0.55 ? "phase2" : "phase1";
      let pnlPct = rand() * 9 - 3;
      if (roll > 0.9) status = "closed";
      else if (roll > 0.84) status = "suspended";
      else if (roll > 0.66) {
        status = "breached";
        pnlPct = -(MAX_DD[planId] + rand() * 0.4);
      } else if (roll > 0.56) {
        status = "funded";
        stage = "funded";
        pnlPct = rand() * 6;
      } else if (roll > 0.5) {
        status = "review";
        stage = "phase2";
        pnlPct = 5 + rand() * 1.2;
      } else if (roll > 0.44) {
        status = "payment_required";
        stage = "phase2";
        pnlPct = 5 + rand();
      }
      const balance = round2(5000 * (1 + pnlPct / 100));
      const floating = status === "active" || status === "funded" ? round2((rand() - 0.5) * 60) : 0;
      n += Math.floor(rand() * 9) + 1;
      out.push({
        id: `acc-${n}`,
        number: `GG-${n}`,
        traderId: trader.id,
        planId,
        size: 5000,
        stage,
        status,
        balance,
        equity: round2(balance + floating),
        todayPnl: status === "active" || status === "funded" ? round2((rand() - 0.55) * 90) : 0,
        tradingDays: Math.floor(rand() * 9) + 1,
        createdAt: daysAgo(Math.floor(rand() * 70) + 2),
        payLater: status === "payment_required" || rand() > 0.7,
      });
    }
  }
  return out;
}

export const initialAccounts: TradingAccount[] = [...demo, ...buildOthers()];
