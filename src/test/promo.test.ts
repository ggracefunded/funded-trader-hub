import { describe, expect, it } from "vitest";

import { defaultChallengeConfig as config } from "@/config/challenges";
import { challengeFee, listFee, matchesPromo, orderTotals, promoPct } from "@/lib/rules";
import { publicName, shortName, usernameUnlocksAt, validateUsername } from "@/lib/public-name";
import { seasonStanding } from "@/lib/season";
import { copiedLots, positionSize, riskReward } from "@/lib/tools";
import { getInstrument } from "@/data/market";

describe("NEWYEAR27 coupon", () => {
  it("is NEWYEAR27: 35% off Two-Step, 40% off One-Step and Instant Funding", () => {
    expect(config.promo.code).toBe("NEWYEAR27");
    expect(promoPct(config, "two-step")).toBe(35);
    expect(promoPct(config, "one-step")).toBe(40);
    expect(promoPct(config, "instant")).toBe(40);
    expect(matchesPromo(config, " newyear27 ")).toBe(true);
    expect(matchesPromo(config, "NEWYEAR26")).toBe(false);
  });

  it("keeps today's prices as the price after the coupon", () => {
    const applied = orderTotals(config, { planId: "alpha", size: 5000, modelId: "two-step", quantity: 1, payLater: false, promoApplied: true });
    expect(applied?.total).toBe(15);
    expect(applied?.promoCode).toBe("NEWYEAR27");
    expect(orderTotals(config, { planId: "delta", size: 5000, modelId: "one-step", quantity: 1, payLater: false, promoApplied: true })?.total).toBe(22);
    expect(orderTotals(config, { planId: "delta", size: 5000, modelId: "instant", quantity: 1, payLater: false, promoApplied: true })?.total).toBe(72);
  });

  it("marks the before price up so the discount lands on today's price, for every plan, size and type", () => {
    for (const m of config.models)
      for (const p of config.plans)
        for (const s of config.sizes) {
          const fee = challengeFee(config, p.id, s.size, m.id) ?? 0;
          const list = listFee(config, p.id, s.size, m.id) ?? 0;
          expect(list).toBeGreaterThan(fee);
          expect(Math.round(list * (1 - promoPct(config, m.id) / 100) * 100) / 100).toBeCloseTo(fee, 1);
        }
    expect(listFee(config, "alpha", 5000, "two-step")).toBe(23.08);
    expect(listFee(config, "delta", 5000, "instant")).toBe(120);
  });

  it("charges the before price once the coupon is removed", () => {
    const removed = orderTotals(config, { planId: "delta", size: 5000, modelId: "instant", quantity: 2, payLater: false, promoApplied: false });
    expect(removed).toMatchObject({ total: 240, discount: 0, promoCode: null, discountPct: 0 });
    const applied = orderTotals(config, { planId: "delta", size: 5000, modelId: "instant", quantity: 2, payLater: false, promoApplied: true });
    expect(applied).toMatchObject({ listTotal: 240, total: 144, discount: 96, discountPct: 40 });
  });

  it("keeps Pay Later at $5 today with the discounted balance after passing", () => {
    expect(orderTotals(config, { planId: "delta", size: 5000, modelId: "two-step", quantity: 1, payLater: true, promoApplied: true })).toMatchObject({ dueNow: 5, dueAfterPassing: 13, total: 18 });
  });
});

describe("public name", () => {
  it("accepts letters, numbers, periods and underscores, 2 to 30 characters, with a letter", () => {
    expect(validateUsername("zoefx")).toBeNull();
    expect(validateUsername("zoe_fx.27")).toBeNull();
    expect(validateUsername("z")).not.toBeNull();
    expect(validateUsername("a".repeat(31))).not.toBeNull();
    expect(validateUsername("12345")).not.toBeNull();
    expect(validateUsername("zoe fx")).not.toBeNull();
    expect(validateUsername("zoé")).not.toBeNull();
  });

  it("shows the username or the shortened real name", () => {
    expect(shortName("Olaolu Hephzibah Samuel")).toBe("Olaolu S.");
    expect(publicName({ username: "zoefx", publicNameMode: "username" }, "Alex Morgan")).toBe("zoefx");
    expect(publicName({ username: "zoefx", publicNameMode: "real" }, "Alex Morgan")).toBe("Alex M.");
    expect(publicName({ username: "", publicNameMode: "username" }, "Alex Morgan")).toBe("Alex M.");
  });

  it("locks a changed username for 30 days", () => {
    const changed = "2026-12-18T00:00:00Z";
    expect(usernameUnlocksAt(changed, Date.parse("2027-01-10T00:00:00Z"))?.toISOString()).toBe("2027-01-17T00:00:00.000Z");
    expect(usernameUnlocksAt(changed, Date.parse("2027-01-18T00:00:00Z"))).toBeNull();
    expect(usernameUnlocksAt(null, 0)).toBeNull();
  });
});

describe("season points", () => {
  it("adds up the ways to earn and applies the tier bonus only to points after the tier", () => {
    const none = seasonStanding({ volumeUsd: 0, spentUsd: 0, rewardedUsd: 0, referralPoints: 0 });
    expect(none).toMatchObject({ raw: 0, total: 0, tierIndex: -1, multiplier: 1, toNext: 250 });
    const s = seasonStanding({ volumeUsd: 500000, spentUsd: 20, rewardedUsd: 150, referralPoints: 0 });
    expect(s.parts).toEqual({ volume: 50, spent: 100, rewarded: 150, referrals: 0 });
    expect(s.raw).toBe(300);
    expect(s.tierIndex).toBe(0);
    expect(s.total).toBe(305);
    expect(s.toNext).toBe(450);
  });
});

describe("trading tools", () => {
  it("sizes a position so the stop loses the chosen share of the balance", () => {
    expect(positionSize({ balance: 5000, riskPct: 1, stopPips: 20, inst: getInstrument("EURUSD") })).toEqual({ lots: 0.25, riskUsd: 50 });
    expect(positionSize({ balance: 5000, riskPct: 1, stopPips: 0, inst: getInstrument("EURUSD") }).lots).toBe(0);
  });

  it("works out reward to risk and the break-even win rate", () => {
    const r = riskReward({ entry: 1.08, stop: 1.078, target: 1.084 });
    expect(r?.ratio).toBeCloseTo(2, 5);
    expect(r?.breakEvenWinRate).toBeCloseTo(33.33, 1);
    expect(riskReward({ entry: 1, stop: 1, target: 2 })).toBeNull();
  });

  it("scales copied trades by account size and multiplier", () => {
    expect(copiedLots(0.2, 5000, 5000, 1)).toBe(0.2);
    expect(copiedLots(0.2, 5000, 10000, 1)).toBe(0.4);
    expect(copiedLots(0.2, 5000, 5000, 0.5)).toBe(0.1);
    expect(copiedLots(0.05, 100000, 5000, 0.25)).toBe(0.01);
  });
});
