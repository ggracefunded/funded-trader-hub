import type { ChallengeConfig } from "@/types";

/**
 * Challenge configuration — the single place to edit plans, prices, sizes and rules.
 * The admin "Challenges" screen edits a copy of this in frontend state only.
 *
 * OWNER-APPROVED: $5,000 Two-Step pricing for ALPHA / DELTA / OMEGA and their drawdown limits.
 * OWNER-REQUESTED Dec 2026: One-Step and Instant Funding next to Two-Step, and several accounts per order;
 * their targets and fee multipliers below were proposed by the builder for the owner to adjust.
 * PROPOSED (set so every page is complete; owner to confirm or change here): fees for $10K–$200K,
 * no time limit, leverage, news / weekend / EA permissions, reward cycle and reward methods.
 */
export const defaultChallengeConfig: ChallengeConfig = {
  models: [
    { id: "one-step", name: "One-Step", tagline: "One phase, one target. The quickest challenge.", targetsPct: [10], feeMultiplier: 1.2, payLater: true },
    { id: "two-step", name: "Two-Step", tagline: "Two phases with lower targets and the lowest fee.", targetsPct: null, feeMultiplier: 1, payLater: true },
    { id: "instant", name: "Instant Funding", tagline: "Skip the challenge. Funded from your first trade.", targetsPct: [], feeMultiplier: 4, payLater: false },
  ],
  plans: [
    {
      id: "alpha",
      name: "ALPHA",
      tagline: "Tightest risk limits, lowest entry fee.",
      dailyDrawdownPct: 3,
      maxDrawdownPct: 6,
      feeUsd5k: 15,
    },
    {
      id: "delta",
      name: "DELTA",
      tagline: "Balanced drawdown room for most strategies.",
      dailyDrawdownPct: 4,
      maxDrawdownPct: 8,
      feeUsd5k: 18,
    },
    {
      id: "omega",
      name: "OMEGA",
      tagline: "The most drawdown room of the three.",
      dailyDrawdownPct: 5,
      maxDrawdownPct: 10,
      feeUsd5k: 20,
    },
  ],
  sizes: [
    { size: 5000, priced: true },
    { size: 10000, priced: true, fees: { alpha: 29, delta: 35, omega: 39 } },
    { size: 25000, priced: true, fees: { alpha: 59, delta: 69, omega: 79 } },
    { size: 50000, priced: true, fees: { alpha: 109, delta: 129, omega: 149 } },
    { size: 100000, priced: true, fees: { alpha: 199, delta: 239, omega: 269 } },
    { size: 200000, priced: true, fees: { alpha: 379, delta: 449, omega: 499 } },
  ],
  rules: {
    challengeType: "Two-Step",
    phase1TargetPct: 8,
    phase2TargetPct: 5,
    minTradingDays: 5,
    maxTradingPeriodDays: null,
    profitSplitTraderPct: 80,
    dailyReset: "00:00 UTC",
    drawdownBasis: "Starting balance",
    leverage: "1:100",
    newsTrading: true,
    weekendHolding: true,
    expertAdvisors: true,
    consistencyRule: "None",
    rewardCycleDays: 14,
    rewardMethods: "Crypto & bank transfer",
    platform: "GGFUNDED web terminal",
  },
  payLater: {
    activationFeeUsd: 5,
  },
  maxAccountsPerOrder: 5,
  /**
   * OWNER-REQUESTED Dec 2026: NEWYEAR27 is applied automatically and the buyer can remove it.
   * The fees above are the prices AFTER this coupon; the "before" price is worked out from them.
   */
  promo: {
    code: "NEWYEAR27",
    discountPct: { "two-step": 35, "one-step": 40, instant: 40 },
  },
};
