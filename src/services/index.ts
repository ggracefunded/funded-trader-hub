/**
 * Integration boundary.
 *
 * Every action that will one day talk to a real backend goes through one of these
 * services. Today they are frontend-only mocks: nothing leaves the browser.
 * To connect a real API later, replace the function bodies here (or swap the exported
 * objects) — pages and components should not need to change.
 */
import { generateCandles, getInstrument, type TimeframeId } from "@/data/market";
import type { Candle, ModelId, PlanId, Role, Session } from "@/types";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export interface AuthService {
  signIn(input: { email: string; password: string; role: Role }): Promise<Session>;
  register(input: { name: string; email: string; password: string }): Promise<Session>;
  /** Real version: start Google OAuth on the backend and return the session it issues. */
  signInWithGoogle(): Promise<Session>;
}

/** MOCK: accepts any well-formed credentials. No account is created anywhere. */
export const authService: AuthService = {
  async signIn({ email, role }) {
    await wait(500);
    return { role, email, name: role === "admin" ? "Operations Admin" : "Alex Morgan" };
  },
  async register({ name, email }) {
    await wait(600);
    return { role: "trader", name, email };
  },
  async signInWithGoogle() {
    await wait(500);
    return { role: "trader", name: "Alex Morgan", email: "alex.morgan@gmail.com" };
  },
};

export interface CheckoutInput {
  planId: PlanId;
  modelId: ModelId;
  size: number;
  quantity: number;
  payLater: boolean;
  name: string;
  email: string;
  country: string;
}

export interface CheckoutService {
  placeOrder(input: CheckoutInput): Promise<{ orderRef: string }>;
}

/** MOCK: no payment is taken and nothing is charged. */
export const checkoutService: CheckoutService = {
  async placeOrder(input) {
    await wait(900);
    const ref = `${input.planId}-${input.email.length}${input.name.length}`.toUpperCase();
    return { orderRef: `DEMO-${ref}` };
  },
};

export interface MarketDataService {
  getCandles(symbol: string, timeframe: TimeframeId): Candle[];
}

/** SAMPLE DATA: seeded candles. Replace with a real feed (for example GoCharting) later. */
export const marketDataService: MarketDataService = {
  getCandles: (symbol, timeframe) => generateCandles(symbol, timeframe),
};

export interface SupportService {
  sendMessage(input: { name: string; email: string; category: string; message: string }): Promise<void>;
}

/** MOCK: the message is not sent anywhere. */
export const supportService: SupportService = {
  async sendMessage() {
    await wait(700);
  },
};

export interface OrderRequest {
  symbol: string;
  direction: "buy" | "sell";
  volume: number;
  type: "market" | "limit" | "stop";
  /** Requested entry for limit and stop orders; ignored for market orders. */
  price: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
}

export interface ExecutionService {
  /** Price a market order would fill at right now. */
  quote(symbol: string, direction: "buy" | "sell"): number;
  /** Profit or loss in USD for closing `volume` lots opened at `entry`. */
  pnl(symbol: string, direction: "buy" | "sell", volume: number, entry: number, exit: number): number;
}

/**
 * MOCK: fills against the static sample price plus half the sample spread. Nothing is sent
 * to a broker or market. No assumption is made about the future execution provider.
 */
export const executionService: ExecutionService = {
  quote(symbol, direction) {
    const inst = getInstrument(symbol);
    return Number((inst.price + (direction === "buy" ? 1 : -1) * (inst.spread / 2)).toFixed(inst.digits));
  },
  pnl(symbol, direction, volume, entry, exit) {
    const inst = getInstrument(symbol);
    return Math.round((exit - entry) * (direction === "buy" ? 1 : -1) * volume * inst.contractSize * 100) / 100;
  },
};
