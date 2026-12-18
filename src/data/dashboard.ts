import { season } from "@/lib/season";
import { promoPct } from "@/lib/rules";
import type { ChallengeConfig, SocialId } from "@/types";

/** Content for the trader dashboard. Everything that states a rule or a price reads it from the config. */

export function announcements(config: ChallengeConfig): string[] {
  const r = config.rules;
  return [
    `${config.promo.code}: ${promoPct(config, "two-step")}% off Two-Step, ${promoPct(config, "one-step")}% off One-Step and Instant Funding. Already applied at checkout.`,
    `${season.name} is live. Earn points on every trade, challenge and reward until 31 Jan.`,
    `Start any challenge for $${config.payLater.activationFeeUsd} with Pay Later and pay the rest only after you pass.`,
    `${r.profitSplitTraderPct}% profit split. Rewards every ${r.rewardCycleDays} days.`,
    ...(r.newsTrading && r.weekendHolding && r.expertAdvisors ? ["News trading, weekend holding and expert advisors are allowed on every account."] : []),
    ...(r.maxTradingPeriodDays === null ? ["No time limit on any challenge. Pass on your own clock."] : []),
  ];
}

export interface DashNotification {
  id: string;
  title: string;
  body: string;
  at: string;
  to: string;
}

export const notifications: DashNotification[] = [
  { id: "n-promo", title: "NEWYEAR27 is applied for you", body: "35% off Two-Step, 40% off One-Step and Instant Funding on your next order.", at: "2026-12-17T09:00:00Z", to: "/dashboard/offers" },
  { id: "n-season", title: "Eagle Season 01 has started", body: "Your trades, orders and rewards now earn season points.", at: "2026-12-01T00:05:00Z", to: "/dashboard/rewards" },
];

/** PROPOSED by the builder: the owner edits names, dates, rules and prizes here. */
export interface Competition {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  summary: string;
  rules: string[];
  prizes: [string, string][];
}

export const competitions: Competition[] = [
  {
    id: "december-sprint",
    name: "December Sprint",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2026-12-31T23:59:59Z",
    summary: "Highest percentage gain on a single account during December.",
    rules: ["Open to every active challenge and funded account.", "Ranked by closed profit as a percentage of the account size.", "An account that breaches a drawdown limit is removed from the ranking.", "One entry per trader: your best account counts."],
    prizes: [
      ["1st place", "Free $100K Two-Step challenge"],
      ["2nd and 3rd", "Free $25K Two-Step challenge"],
      ["4th to 10th", "Free $5K Two-Step challenge"],
    ],
  },
  {
    id: "new-year-kickoff",
    name: "New Year Kickoff",
    startsAt: "2027-01-04T00:00:00Z",
    endsAt: "2027-01-29T23:59:59Z",
    summary: "Four trading weeks. Most consistent trader wins: highest gain with the smallest drawdown used.",
    rules: ["Register before the first trading day.", "Score is percentage gain minus the share of maximum drawdown used.", "At least 10 trading days are needed to place.", "Breached accounts are removed from the ranking."],
    prizes: [
      ["1st place", "Free $200K Two-Step challenge"],
      ["2nd and 3rd", "Free $50K Two-Step challenge"],
      ["4th to 10th", "Free $10K Two-Step challenge"],
    ],
  },
  {
    id: "november-classic",
    name: "November Classic",
    startsAt: "2026-11-02T00:00:00Z",
    endsAt: "2026-11-27T23:59:59Z",
    summary: "Highest percentage gain on a single account during November.",
    rules: ["Open to every active challenge and funded account.", "Ranked by closed profit as a percentage of the account size."],
    prizes: [
      ["1st place", "Free $100K Two-Step challenge"],
      ["2nd and 3rd", "Free $25K Two-Step challenge"],
    ],
  },
];

/** PROPOSED by the builder: commission by number of paid referrals. */
export const affiliateTiers = [
  { name: "Starter", from: 0, commissionPct: 10 },
  { name: "Partner", from: 10, commissionPct: 12.5 },
  { name: "Elite", from: 50, commissionPct: 15 },
] as const;

/** Community channels. A channel shows a Join button once its link is set here. */
export const communities: { id: string; name: string; about: string; href: string | null }[] = [
  { id: "discord", name: "Discord", about: "Live chat with other traders, trade ideas and platform help.", href: null },
  { id: "telegram", name: "Telegram", about: "Announcements, rule updates and reward news as they happen.", href: null },
  { id: "x", name: "X", about: "Daily market notes and competition results.", href: null },
  { id: "youtube", name: "YouTube", about: "Walkthroughs, lessons and trader interviews.", href: null },
  { id: "instagram", name: "Instagram", about: "Certificates, results and community highlights.", href: null },
];

export const communityGuidelines = [
  "Be respectful. No insults, harassment or discrimination.",
  "No signal selling, account management offers or paid groups.",
  "Never share passwords, account credentials or personal documents.",
  "Share results honestly. Edited screenshots lead to removal.",
  "Support staff never ask for payment in a private message.",
];

export const socialNetworks: { id: SocialId; name: string; prefix: string }[] = [
  { id: "youtube", name: "YouTube", prefix: "youtube.com/@" },
  { id: "facebook", name: "Facebook", prefix: "facebook.com/" },
  { id: "linkedin", name: "LinkedIn", prefix: "linkedin.com/in/" },
  { id: "x", name: "X", prefix: "x.com/" },
  { id: "instagram", name: "Instagram", prefix: "instagram.com/" },
];

/** SAMPLE SCHEDULE: typical releases with sample figures, not a live feed. Times are UTC. */
export interface CalendarEvent {
  id: string;
  at: string;
  currency: "USD" | "EUR" | "GBP" | "JPY" | "AUD";
  impact: "high" | "medium" | "low";
  title: string;
  forecast: string;
  previous: string;
}

const ev = (day: string, time: string, currency: CalendarEvent["currency"], impact: CalendarEvent["impact"], title: string, forecast: string, previous: string): CalendarEvent => ({ id: `${day}-${time}-${currency}-${title}`, at: `2026-12-${day}T${time}:00Z`, currency, impact, title, forecast, previous });

export const calendarEvents: CalendarEvent[] = [
  ev("14", "09:30", "EUR", "medium", "Industrial Production m/m", "0.2%", "-0.1%"),
  ev("14", "23:50", "JPY", "medium", "Tankan Manufacturing Index", "13", "12"),
  ev("15", "07:00", "GBP", "high", "Claimant Count Change", "14.5K", "17.1K"),
  ev("15", "13:30", "USD", "high", "Retail Sales m/m", "0.3%", "0.4%"),
  ev("15", "13:30", "USD", "medium", "Empire State Manufacturing Index", "5.2", "3.9"),
  ev("16", "07:00", "GBP", "high", "CPI y/y", "2.6%", "2.7%"),
  ev("16", "10:00", "EUR", "high", "Final CPI y/y", "2.1%", "2.1%"),
  ev("16", "19:00", "USD", "high", "Federal Funds Rate", "3.50%", "3.75%"),
  ev("16", "19:30", "USD", "high", "FOMC Press Conference", "—", "—"),
  ev("17", "00:30", "AUD", "high", "Employment Change", "22.0K", "18.4K"),
  ev("17", "12:00", "GBP", "high", "Official Bank Rate", "3.75%", "3.75%"),
  ev("17", "13:15", "EUR", "high", "Main Refinancing Rate", "2.15%", "2.15%"),
  ev("17", "13:30", "USD", "high", "Unemployment Claims", "221K", "224K"),
  ev("18", "03:00", "JPY", "high", "BOJ Policy Rate", "0.75%", "0.75%"),
  ev("18", "07:00", "GBP", "medium", "Retail Sales m/m", "0.3%", "-0.2%"),
  ev("18", "13:30", "USD", "high", "Core PCE Price Index m/m", "0.2%", "0.2%"),
  ev("18", "15:00", "USD", "medium", "Revised UoM Consumer Sentiment", "53.6", "53.3"),
  ev("21", "09:00", "EUR", "low", "Current Account", "24.1B", "23.6B"),
  ev("22", "07:00", "GBP", "medium", "Final GDP q/q", "0.1%", "0.1%"),
  ev("22", "13:30", "USD", "high", "Prelim GDP q/q", "2.9%", "3.1%"),
  ev("22", "15:00", "USD", "medium", "CB Consumer Confidence", "92.4", "91.0"),
  ev("23", "13:30", "USD", "medium", "Durable Goods Orders m/m", "0.5%", "-0.3%"),
  ev("23", "15:00", "USD", "medium", "New Home Sales", "712K", "704K"),
  ev("24", "13:30", "USD", "high", "Unemployment Claims", "223K", "221K"),
  ev("24", "23:30", "JPY", "medium", "Tokyo Core CPI y/y", "2.7%", "2.8%"),
];

export const tutorialSteps: { id: string; title: string; body: string; to: string; cta: string }[] = [
  { id: "profile", title: "Set up your profile", body: "Pick your public name, add a picture and connect your social handles. Open it from your name at the bottom of the menu.", to: "/dashboard", cta: "Go to Home" },
  { id: "challenge", title: "Choose your challenge", body: "Pick a type, a plan and a size. Your discount code is already applied, and you can start for $5 with Pay Later.", to: "/checkout", cta: "Open checkout" },
  { id: "rules", title: "Read the rules once", body: "Profit targets, daily and maximum drawdown, minimum trading days. Five minutes here saves an account later.", to: "/dashboard/rules", cta: "Rules & FAQ" },
  { id: "tools", title: "Size your first trade", body: "Use the position size calculator so one stop loss never costs more than you planned.", to: "/dashboard/tools", cta: "All Tools" },
  { id: "terminal", title: "Place a trade", body: "Open the web terminal, pick an instrument and send an order with a stop loss.", to: "/trading", cta: "Open terminal" },
  { id: "objectives", title: "Track your objectives", body: "See how close you are to the target and how much drawdown room is left, per account.", to: "/dashboard/objectives", cta: "Objectives" },
  { id: "stats", title: "Review your numbers", body: "Win rate, profit factor, best symbols and best days, plus a weekly recap you can share.", to: "/dashboard/stats", cta: "My Stats" },
  { id: "withdrawal", title: "Request your reward", body: "Once funded, request your share of the profit and follow it from pending to completed.", to: "/dashboard/payouts", cta: "Withdrawal" },
];
