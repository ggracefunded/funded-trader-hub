import type { Instrument } from "@/types";

/** Calculators behind the All Tools page. */

/** Size of one "pip" for an instrument: 0.0001 or 0.01 for forex, one whole point otherwise. */
export const pipSize = (inst: Instrument): number => (inst.group === "Forex" ? Math.pow(10, -(inst.digits - 1)) : 1);

/** Dollars gained or lost per pip for a position of `lots`. */
export const pipValue = (inst: Instrument, lots: number): number => pipSize(inst) * inst.contractSize * lots;

/** Lots to trade so that hitting the stop loses `riskPct` of the balance. Rounded down to 0.01. */
export function positionSize(input: { balance: number; riskPct: number; stopPips: number; inst: Instrument }): { lots: number; riskUsd: number } {
  const riskUsd = (input.balance * input.riskPct) / 100;
  const perLot = pipValue(input.inst, 1) * input.stopPips;
  if (!(perLot > 0) || !(riskUsd > 0)) return { lots: 0, riskUsd: Math.max(0, riskUsd) };
  return { lots: Math.floor((riskUsd / perLot) * 100) / 100, riskUsd };
}

/** Reward-to-risk ratio and the win rate needed to break even. */
export function riskReward(input: { entry: number; stop: number; target: number }): { ratio: number; breakEvenWinRate: number } | null {
  const risk = Math.abs(input.entry - input.stop);
  const reward = Math.abs(input.target - input.entry);
  if (!(risk > 0) || !(reward > 0)) return null;
  const ratio = reward / risk;
  return { ratio, breakEvenWinRate: 100 / (1 + ratio) };
}

/** Lowest equity an account may reach today and overall. Drawdown is measured from the starting balance. */
export function drawdownFloors(input: { size: number; dailyPct: number; maxPct: number; todayPnl: number }) {
  const dailyLimit = (input.size * input.dailyPct) / 100;
  const maxLimit = (input.size * input.maxPct) / 100;
  return { dailyLimit, maxLimit, dailyLeft: Math.max(0, dailyLimit + Math.min(0, input.todayPnl)), maxFloor: input.size - maxLimit };
}

/** How a funded profit is shared. */
export function profitSplit(profit: number, traderPct: number) {
  const trader = Math.max(0, Math.round(profit * traderPct) / 100);
  return { trader, firm: Math.max(0, Math.round((profit - trader) * 100) / 100) };
}

/** Lots a following account takes in the trade copier: scaled by account size and the chosen multiplier, rounded down to 0.01, never below 0.01. */
export const copiedLots = (lots: number, masterSize: number, followerSize: number, multiplier: number) => Math.max(0.01, Math.floor(lots * (followerSize / masterSize) * multiplier * 100 + 1e-9) / 100);
