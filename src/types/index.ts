export type PlanId = "alpha" | "delta" | "omega";

export interface ChallengePlan {
  id: PlanId;
  name: string;
  tagline: string;
  dailyDrawdownPct: number;
  maxDrawdownPct: number;
  /** Fee in USD for the $5,000 account. Owner-approved pricing. */
  feeUsd5k: number;
}

export interface AccountSize {
  size: number;
  /** false = hidden from sale. */
  priced: boolean;
  /** Fee in USD per plan for this size. The $5,000 size uses each plan's feeUsd5k instead. */
  fees?: Record<PlanId, number>;
}

export type ModelId = "one-step" | "two-step" | "instant";

/** A way to get funded: one-step challenge, two-step challenge or instant funding. */
export interface ChallengeModel {
  id: ModelId;
  name: string;
  tagline: string;
  /** Profit target per phase. null = the two-step targets in rules; [] = no challenge, funded from day one. */
  targetsPct: number[] | null;
  /** Fee = the two-step fee for the plan and size, times this, rounded to the dollar. */
  feeMultiplier: number;
  /** Pay Later needs a challenge to pass, so instant funding has none. */
  payLater: boolean;
}

export interface ChallengeRules {
  challengeType: string;
  phase1TargetPct: number;
  phase2TargetPct: number;
  minTradingDays: number;
  /** null = no time limit. */
  maxTradingPeriodDays: number | null;
  leverage: string;
  newsTrading: boolean;
  weekendHolding: boolean;
  expertAdvisors: boolean;
  consistencyRule: string;
  rewardCycleDays: number;
  rewardMethods: string;
  platform: string;
  profitSplitTraderPct: number;
  dailyReset: string;
  drawdownBasis: string;
}

export interface PayLaterConfig {
  activationFeeUsd: number;
}

export interface ChallengeConfig {
  models: ChallengeModel[];
  plans: ChallengePlan[];
  sizes: AccountSize[];
  rules: ChallengeRules;
  payLater: PayLaterConfig;
  /** Most accounts one order can hold. */
  maxAccountsPerOrder: number;
  promo: PromoConfig;
}

export type AccountStatus =
  | "active"
  | "review"
  | "payment_required"
  | "funded"
  | "breached"
  | "suspended"
  | "closed";

export type AccountStage = "phase1" | "phase2" | "funded";

export interface Trade {
  id: string;
  accountId: string;
  symbol: string;
  direction: "buy" | "sell";
  volume: number;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  pnl: number;
  openedAt: string;
  closedAt: string;
}

export interface Position {
  id: string;
  symbol: string;
  direction: "buy" | "sell";
  volume: number;
  entryPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  openedAt: string;
}

export interface TradingAccount {
  id: string;
  number: string;
  traderId: string;
  planId: PlanId;
  /** Missing = two-step. */
  modelId?: ModelId;
  size: number;
  stage: AccountStage;
  status: AccountStatus;
  balance: number;
  equity: number;
  /** Closed P/L booked today (UTC). */
  todayPnl: number;
  tradingDays: number;
  createdAt: string;
  payLater: boolean;
}

export interface Trader {
  id: string;
  name: string;
  email: string;
  country: string;
  joinedAt: string;
  status: "active" | "inactive" | "suspended";
}

export type PayoutStatus = "pending" | "approved" | "completed" | "rejected";

export interface Payout {
  id: string;
  accountId: string;
  traderId: string;
  amount: number;
  status: PayoutStatus;
  requestedAt: string;
  processedAt: string | null;
  method: string;
}

export interface Certificate {
  /** Missing = a phase certificate. */
  kind?: "phase" | "passed" | "funded" | "reward";
  /** Up to three figures shown along the bottom of the certificate. */
  facts?: [string, string][];
  id: string;
  accountId: string;
  title: string;
  issuedAt: string;
  traderName: string;
  detail: string;
}

export type TicketStatus = "open" | "pending" | "resolved";
export type TicketPriority = "low" | "medium" | "high";

export interface TicketMessage {
  from: "trader" | "support";
  body: string;
  at: string;
}

export interface Ticket {
  id: string;
  traderId: string;
  subject: string;
  category: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  messages: TicketMessage[];
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface Instrument {
  symbol: string;
  name: string;
  group: "Forex" | "Metals" | "Indices" | "Crypto";
  price: number;
  digits: number;
  /** Units per 1.00 lot, used for sample P/L only. */
  contractSize: number;
  spread: number;
}

export interface Candle {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
}

export type Role = "trader" | "admin";

export interface Session {
  role: Role;
  name: string;
  email: string;
}

/** A coupon that is applied automatically and can be removed by the buyer. */
export interface PromoConfig {
  code: string;
  /** Percent off per challenge type. Configured fees are the prices after this discount. */
  discountPct: Record<ModelId, number>;
}

/** One checkout order. Stored in the browser until a backend is linked. */
export interface Order {
  id: string;
  placedAt: string;
  planId: PlanId;
  modelId: ModelId;
  size: number;
  quantity: number;
  payLater: boolean;
  /** Price before any coupon, for the whole order. */
  listTotal: number;
  discount: number;
  promoCode: string | null;
  total: number;
  paidNow: number;
  dueLater: number;
  accountNumbers: string[];
}

export type SocialId = "youtube" | "facebook" | "linkedin" | "x" | "instagram";

export interface Profile {
  username: string;
  publicNameMode: "username" | "real";
  /** When the username was last changed; it can change again 30 days later. */
  usernameChangedAt: string | null;
  /** Small image stored as a data URL. */
  avatar: string | null;
  country: string;
  phone: string;
  address1: string;
  address2: string;
  socials: Partial<Record<SocialId, string>>;
}
