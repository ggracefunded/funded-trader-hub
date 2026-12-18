import type { AccountStage, AccountStatus, ChallengeConfig, ModelId, PlanId, TradingAccount } from "@/types";

/** Pure rule calculations. Everything the UI shows about fees and objectives is derived here. */

export function getPlan(config: ChallengeConfig, planId: PlanId) {
  const plan = config.plans.find((p) => p.id === planId);
  if (!plan) throw new Error(`Unknown plan: ${planId}`);
  return plan;
}

export function getModel(config: ChallengeConfig, modelId: ModelId = "two-step") {
  const model = config.models.find((m) => m.id === modelId);
  if (!model) throw new Error(`Unknown model: ${modelId}`);
  return model;
}

/** Profit target of each phase for a model. Empty for instant funding. */
export function modelTargets(config: ChallengeConfig, modelId: ModelId = "two-step"): number[] {
  return getModel(config, modelId).targetsPct ?? [config.rules.phase1TargetPct, config.rules.phase2TargetPct];
}

/** Fee for a plan at a size and model, or null when that size is not on sale. */
export function challengeFee(config: ChallengeConfig, planId: PlanId, size: number, modelId: ModelId = "two-step"): number | null {
  const entry = config.sizes.find((s) => s.size === size);
  if (!entry || !entry.priced) return null;
  const base = size === 5000 ? getPlan(config, planId).feeUsd5k : (entry.fees?.[planId] ?? null);
  return base === null ? null : Math.round(base * getModel(config, modelId).feeMultiplier);
}

/** Percent the coupon takes off a challenge type. */
export const promoPct = (config: ChallengeConfig, modelId: ModelId = "two-step"): number => config.promo.discountPct[modelId] ?? 0;

export const matchesPromo = (config: ChallengeConfig, input: string): boolean => input.trim().toUpperCase() === config.promo.code.toUpperCase();

const cents = (n: number) => Math.round(n * 100) / 100;

/**
 * Price before the coupon. The configured fee is the price after it, so the list price is
 * marked up until the coupon's discount lands back on the configured fee.
 */
export function listFee(config: ChallengeConfig, planId: PlanId, size: number, modelId: ModelId = "two-step"): number | null {
  const fee = challengeFee(config, planId, size, modelId);
  if (fee === null) return null;
  const off = promoPct(config, modelId);
  return off <= 0 || off >= 100 ? fee : cents(fee / (1 - off / 100));
}

export interface OrderTotals {
  /** Per account, before the coupon. */
  unitList: number;
  /** Per account, as charged. */
  unitFee: number;
  discountPct: number;
  promoCode: string | null;
  listTotal: number;
  discount: number;
  total: number;
  dueNow: number;
  dueAfterPassing: number;
}

/** Everything an order costs. With the coupon removed the buyer pays the list price. */
export function orderTotals(config: ChallengeConfig, order: { planId: PlanId; size: number; modelId: ModelId; quantity: number; payLater: boolean; promoApplied: boolean }): OrderTotals | null {
  const fee = challengeFee(config, order.planId, order.size, order.modelId);
  const unitList = listFee(config, order.planId, order.size, order.modelId);
  if (fee === null || unitList === null) return null;
  const unitFee = order.promoApplied ? fee : unitList;
  const pay = paymentBreakdown(config, unitFee, order.payLater, order.quantity);
  const listTotal = cents(unitList * order.quantity);
  return {
    unitList,
    unitFee,
    discountPct: order.promoApplied ? promoPct(config, order.modelId) : 0,
    promoCode: order.promoApplied ? config.promo.code : null,
    listTotal,
    discount: cents(listTotal - pay.total),
    total: cents(pay.total),
    dueNow: cents(pay.dueNow),
    dueAfterPassing: cents(pay.dueAfterPassing),
  };
}

/** Lowest fee for a model across plans and sizes on sale. */
export function modelFromFee(config: ChallengeConfig, modelId: ModelId): number {
  const fees = config.sizes.flatMap((s) => config.plans.map((p) => challengeFee(config, p.id, s.size, modelId))).filter((f): f is number => f !== null);
  return fees.length ? Math.min(...fees) : 0;
}

/** How many accounts an order may hold: a whole number from 1 to the configured maximum. */
export function clampQuantity(config: ChallengeConfig, quantity: number | undefined): number {
  if (quantity === undefined || !Number.isFinite(quantity)) return 1;
  return Math.max(1, Math.min(config.maxAccountsPerOrder, Math.floor(quantity)));
}

/** Lowest fee across every plan and size on sale. */
export function lowestFee(config: ChallengeConfig): number {
  const fees = config.sizes.flatMap((s) => config.plans.map((p) => challengeFee(config, p.id, s.size))).filter((f): f is number => f !== null);
  return fees.length ? Math.min(...fees) : 0;
}

export const timeLimitLabel = (config: ChallengeConfig) => (config.rules.maxTradingPeriodDays === null ? "Unlimited" : `${config.rules.maxTradingPeriodDays} days`);
export const allowed = (on: boolean) => (on ? "Allowed" : "Not allowed");

export interface PaymentBreakdown {
  dueNow: number;
  dueAfterPassing: number;
  total: number;
}

/** Pay Later: activation fee now, the rest of the fee after passing. Charged per account in the order. */
export function paymentBreakdown(config: ChallengeConfig, fee: number, payLater: boolean, quantity = 1): PaymentBreakdown {
  const total = fee * quantity;
  if (!payLater) return { dueNow: total, dueAfterPassing: 0, total };
  const dueNow = Math.min(config.payLater.activationFeeUsd, fee) * quantity;
  return { dueNow, dueAfterPassing: total - dueNow, total };
}

export function targetPctForStage(config: ChallengeConfig, stage: AccountStage, modelId: ModelId = "two-step"): number | null {
  const targets = modelTargets(config, modelId);
  if (stage === "phase1") return targets[0] ?? null;
  if (stage === "phase2") return targets[1] ?? null;
  return null;
}

export interface Objective {
  /** 0–100 */
  progress: number;
  used: number;
  limit: number;
  remaining: number;
}

export interface AccountObjectives {
  profit: (Objective & { targetPct: number }) | null;
  dailyLoss: Objective & { limitPct: number };
  maxLoss: Objective & { limitPct: number };
  tradingDays: { done: number; required: number; progress: number };
  totalPnl: number;
  totalPnlPct: number;
}

const clampPct = (n: number) => Math.max(0, Math.min(100, n));

/** Drawdown is measured from the starting balance. */
export function accountObjectives(config: ChallengeConfig, account: TradingAccount): AccountObjectives {
  const plan = getPlan(config, account.planId);
  const start = account.size;
  const totalPnl = account.equity - start;

  const dailyLimit = (start * plan.dailyDrawdownPct) / 100;
  const dailyUsed = Math.max(0, -account.todayPnl);
  const maxLimit = (start * plan.maxDrawdownPct) / 100;
  const maxUsed = Math.max(0, start - account.equity);

  const targetPct = targetPctForStage(config, account.stage, account.modelId);
  let profit: AccountObjectives["profit"] = null;
  if (targetPct !== null) {
    const limit = (start * targetPct) / 100;
    const used = Math.max(0, totalPnl);
    profit = {
      targetPct,
      limit,
      used,
      remaining: Math.max(0, limit - used),
      progress: clampPct((used / limit) * 100),
    };
  }

  const required = config.rules.minTradingDays;
  return {
    profit,
    dailyLoss: {
      limitPct: plan.dailyDrawdownPct,
      limit: dailyLimit,
      used: dailyUsed,
      remaining: Math.max(0, dailyLimit - dailyUsed),
      progress: clampPct((dailyUsed / dailyLimit) * 100),
    },
    maxLoss: {
      limitPct: plan.maxDrawdownPct,
      limit: maxLimit,
      used: maxUsed,
      remaining: Math.max(0, maxLimit - maxUsed),
      progress: clampPct((maxUsed / maxLimit) * 100),
    },
    tradingDays: {
      done: account.tradingDays,
      required,
      progress: clampPct((account.tradingDays / required) * 100),
    },
    totalPnl,
    totalPnlPct: (totalPnl / start) * 100,
  };
}

export const statusLabels: Record<AccountStatus, string> = {
  active: "Active challenge",
  review: "Pass under review",
  payment_required: "Payment required",
  funded: "Funded",
  breached: "Breached",
  suspended: "Suspended",
  closed: "Closed",
};

export const stageLabels: Record<AccountStage, string> = {
  phase1: "Phase 1",
  phase2: "Phase 2",
  funded: "Funded",
};

/**
 * Reward a funded account can request: the trader's share of profit above the
 * starting balance, less requests still pending or approved.
 */
export function rewardAvailable(config: ChallengeConfig, account: TradingAccount, requested: { accountId: string; amount: number; status: string }[]): number {
  if (account.status !== "funded") return 0;
  const share = (Math.max(0, account.balance - account.size) * config.rules.profitSplitTraderPct) / 100;
  const held = requested.filter((p) => p.accountId === account.id && (p.status === "pending" || p.status === "approved")).reduce((s, p) => s + p.amount, 0);
  return Math.max(0, Math.round((share - held) * 100) / 100);
}
