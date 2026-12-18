/**
 * Rewards season. PROPOSED by the builder (owner edits here): dates, tier thresholds,
 * multipliers and how points are earned.
 */
export const season = {
  name: "Eagle Season 01",
  startsAt: "2026-12-01T00:00:00Z",
  endsAt: "2027-01-31T23:59:59Z",
  tiers: [
    { name: "Tier 1", at: 250, multiplier: 1.1 },
    { name: "Tier 2", at: 750, multiplier: 1.25 },
    { name: "Tier 3 Max", at: 1500, multiplier: 1.5 },
  ],
  earn: {
    /** Points per $10,000 of volume traded. */
    per10kVolume: 1,
    /** Points per $1 spent on challenges. */
    perDollarSpent: 5,
    /** Points per $1 of rewards paid out. */
    perDollarRewarded: 1,
    /** Share of the points your referrals earn. */
    referralSharePct: 20,
  },
} as const;

export interface SeasonActivity {
  volumeUsd: number;
  spentUsd: number;
  rewardedUsd: number;
  referralPoints: number;
}

export interface SeasonStanding {
  parts: { volume: number; spent: number; rewarded: number; referrals: number };
  /** Points before tier bonuses. */
  raw: number;
  /** Points after tier bonuses. */
  total: number;
  /** Index of the highest tier reached, or -1 before Tier 1. */
  tierIndex: number;
  multiplier: number;
  /** Raw points still needed for the next tier, or null at the top tier. */
  toNext: number | null;
}

/** Points earned after reaching a tier count at that tier's multiplier; earlier points keep their old rate. */
export function seasonStanding(a: SeasonActivity): SeasonStanding {
  const e = season.earn;
  const parts = {
    volume: Math.floor((a.volumeUsd / 10000) * e.per10kVolume),
    spent: Math.floor(a.spentUsd * e.perDollarSpent),
    rewarded: Math.floor(a.rewardedUsd * e.perDollarRewarded),
    referrals: Math.floor(a.referralPoints),
  };
  const raw = parts.volume + parts.spent + parts.rewarded + parts.referrals;
  let total = 0;
  let from = 0;
  let rate = 1;
  let tierIndex = -1;
  season.tiers.forEach((t, i) => {
    if (raw >= t.at) {
      total += (t.at - from) * rate;
      from = t.at;
      rate = t.multiplier;
      tierIndex = i;
    }
  });
  total += (raw - from) * rate;
  const next = season.tiers[tierIndex + 1];
  return { parts, raw, total: Math.round(total), tierIndex, multiplier: rate, toNext: next ? next.at - raw : null };
}

export const inSeason = (iso: string) => iso >= season.startsAt && iso <= season.endsAt;
