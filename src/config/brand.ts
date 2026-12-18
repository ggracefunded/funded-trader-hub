import type { Instrument } from "@/types";

/**
 * Brand and company facts. Edit here; pages read from this file.
 * Anything not yet decided is null or flagged as a placeholder — never invent it in a page.
 */
export const brand = {
  name: "GGFUNDED",
  headline: "Trade our capital. Earn real rewards.",
  subheadline:
    "Pass the two-step challenge, get funded and keep 80% of your profits. One-time fee from $15, or start today for $5.",
  riskDisclosure:
    "GGFUNDED is not a broker and does not accept deposits. All accounts are demo accounts with virtual funds in a simulated trading environment, and rewards are based on performance in that environment under our terms. Nothing on this site is investment advice. No result, reward or funded status is guaranteed.",
  /** No public contact email exists yet. Set this when one is confirmed. */
  contactEmail: null as string | null,
  /** No social accounts exist yet. Add { label, href } entries when they do. */
  socials: [] as { label: string; href: string }[],
} as const;

export const legalPages = [
  { slug: "terms", title: "Terms & Conditions" },
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "refunds", title: "Refund Policy" },
  { slug: "risk", title: "Risk Disclosure" },
  { slug: "pay-later", title: "Pay Later Terms" },
  { slug: "complaints", title: "Complaints" },
] as const;

/**
 * Instrument list for the terminal and marketing pages.
 * Prices are static samples, not market data.
 */
export const instruments: Instrument[] = [
  { symbol: "EURUSD", name: "Euro / US Dollar", group: "Forex", price: 1.0842, digits: 5, contractSize: 100000, spread: 0.00012 },
  { symbol: "GBPUSD", name: "British Pound / US Dollar", group: "Forex", price: 1.2715, digits: 5, contractSize: 100000, spread: 0.00015 },
  { symbol: "USDJPY", name: "US Dollar / Japanese Yen", group: "Forex", price: 151.42, digits: 3, contractSize: 660, spread: 0.014 },
  { symbol: "AUDUSD", name: "Australian Dollar / US Dollar", group: "Forex", price: 0.6584, digits: 5, contractSize: 100000, spread: 0.00014 },
  { symbol: "XAUUSD", name: "Gold / US Dollar", group: "Metals", price: 2412.5, digits: 2, contractSize: 100, spread: 0.28 },
  { symbol: "XAGUSD", name: "Silver / US Dollar", group: "Metals", price: 28.64, digits: 3, contractSize: 5000, spread: 0.022 },
  { symbol: "US30", name: "Wall Street 30", group: "Indices", price: 39120, digits: 1, contractSize: 1, spread: 2.4 },
  { symbol: "NAS100", name: "US Tech 100", group: "Indices", price: 18240, digits: 1, contractSize: 1, spread: 1.8 },
  { symbol: "GER40", name: "Germany 40", group: "Indices", price: 18410, digits: 1, contractSize: 1, spread: 1.6 },
  { symbol: "BTCUSD", name: "Bitcoin / US Dollar", group: "Crypto", price: 67250, digits: 1, contractSize: 1, spread: 18 },
  { symbol: "ETHUSD", name: "Ethereum / US Dollar", group: "Crypto", price: 3485, digits: 2, contractSize: 1, spread: 2.1 },
];

/** Fixed "now" for all mock data so server and browser render the same values. */
export const MOCK_NOW = "2026-12-17T15:00:00Z";
