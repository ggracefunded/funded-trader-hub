import { describe, expect, it } from "vitest";

import { defaultChallengeConfig as config } from "@/config/challenges";
import { accountObjectives, challengeFee, clampQuantity, lowestFee, modelTargets, paymentBreakdown, rewardAvailable, timeLimitLabel } from "@/lib/rules";
import type { TradingAccount } from "@/types";

const account = (over: Partial<TradingAccount>): TradingAccount => ({
  id: "a",
  number: "GG-1",
  traderId: "t",
  planId: "alpha",
  size: 5000,
  stage: "phase1",
  status: "active",
  balance: 5000,
  equity: 5000,
  todayPnl: 0,
  tradingDays: 0,
  createdAt: "2026-12-01T00:00:00Z",
  payLater: false,
  ...over,
});

describe("challenge pricing", () => {
  it("charges the approved $5,000 fees: ALPHA $15, DELTA $18, OMEGA $20", () => {
    expect(challengeFee(config, "alpha", 5000)).toBe(15);
    expect(challengeFee(config, "delta", 5000)).toBe(18);
    expect(challengeFee(config, "omega", 5000)).toBe(20);
  });

  it("prices every size from $10K to $200K per plan", () => {
    expect([10000, 25000, 50000, 100000, 200000].map((s) => challengeFee(config, "alpha", s))).toEqual([29, 59, 109, 199, 379]);
    expect([10000, 25000, 50000, 100000, 200000].map((s) => challengeFee(config, "delta", s))).toEqual([35, 69, 129, 239, 449]);
    expect([10000, 25000, 50000, 100000, 200000].map((s) => challengeFee(config, "omega", s))).toEqual([39, 79, 149, 269, 499]);
  });

  it("has no price for a size that is not on sale, and starts from $15", () => {
    expect(challengeFee(config, "alpha", 7500)).toBeNull();
    expect(lowestFee(config)).toBe(15);
  });

  it("has no time limit on a challenge", () => {
    expect(timeLimitLabel(config)).toBe("Unlimited");
  });

  it("Pay Later takes a $5 activation fee now and the balance after passing", () => {
    expect(paymentBreakdown(config, 18, true)).toEqual({ dueNow: 5, dueAfterPassing: 13, total: 18 });
    expect(paymentBreakdown(config, 18, false)).toEqual({ dueNow: 18, dueAfterPassing: 0, total: 18 });
  });
});

describe("challenge models", () => {
  it("One-Step has a single 10% target, Two-Step 8% then 5%, Instant Funding none", () => {
    expect(modelTargets(config, "one-step")).toEqual([10]);
    expect(modelTargets(config, "two-step")).toEqual([8, 5]);
    expect(modelTargets(config, "instant")).toEqual([]);
  });

  it("prices One-Step at 1.2x and Instant Funding at 4x the Two-Step fee, rounded to the dollar", () => {
    expect(challengeFee(config, "delta", 5000, "two-step")).toBe(18);
    expect(challengeFee(config, "delta", 5000, "one-step")).toBe(22);
    expect(challengeFee(config, "delta", 5000, "instant")).toBe(72);
  });

  it("a One-Step account is done after one phase", () => {
    expect(accountObjectives(config, account({ modelId: "one-step", equity: 5250 })).profit).toMatchObject({ limit: 500, progress: 50 });
    expect(accountObjectives(config, account({ modelId: "one-step", stage: "phase2" })).profit).toBeNull();
  });
});

describe("buying several accounts at once", () => {
  it("allows 1 to 5 accounts per order", () => {
    expect([undefined, 0, 1, 3, 5, 9, 2.7].map((q) => clampQuantity(config, q))).toEqual([1, 1, 1, 3, 5, 5, 2]);
  });

  it("charges the fee per account, and the $5 Pay Later activation per account", () => {
    expect(paymentBreakdown(config, 18, false, 3)).toEqual({ dueNow: 54, dueAfterPassing: 0, total: 54 });
    expect(paymentBreakdown(config, 18, true, 3)).toEqual({ dueNow: 15, dueAfterPassing: 39, total: 54 });
  });
});

describe("account objectives", () => {
  it("uses an 8% Phase 1 target and a 5% Phase 2 target", () => {
    expect(accountObjectives(config, account({ equity: 5200 })).profit).toMatchObject({ limit: 400, used: 200, progress: 50 });
    expect(accountObjectives(config, account({ stage: "phase2", equity: 5125 })).profit).toMatchObject({ limit: 250, progress: 50 });
  });

  it("measures drawdown from the starting balance with each plan's limits", () => {
    const alpha = accountObjectives(config, account({ equity: 4850, todayPnl: -75 }));
    expect(alpha.dailyLoss).toMatchObject({ limit: 150, used: 75, remaining: 75 });
    expect(alpha.maxLoss).toMatchObject({ limit: 300, used: 150, remaining: 150 });
    const omega = accountObjectives(config, account({ planId: "omega" }));
    expect(omega.dailyLoss.limit).toBe(250);
    expect(omega.maxLoss.limit).toBe(500);
  });

  it("requires 5 trading days", () => {
    expect(accountObjectives(config, account({ tradingDays: 3 })).tradingDays).toMatchObject({ required: 5, progress: 60 });
  });
});

describe("illustrative reward available", () => {
  it("is the trader's 80% share of profit, less requests already pending", () => {
    const funded = account({ status: "funded", stage: "funded", balance: 5300 });
    expect(rewardAvailable(config, funded, [])).toBe(240);
    expect(rewardAvailable(config, funded, [{ accountId: "a", amount: 100, status: "pending" }])).toBe(140);
    expect(rewardAvailable(config, funded, [{ accountId: "a", amount: 100, status: "completed" }])).toBe(240);
  });

  it("is zero for accounts that are not funded or not in profit", () => {
    expect(rewardAvailable(config, account({ balance: 5300 }), [])).toBe(0);
    expect(rewardAvailable(config, account({ status: "funded", balance: 4900 }), [])).toBe(0);
  });
});
