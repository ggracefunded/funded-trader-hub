import { describe, expect, it } from "vitest";

import { validateOrder } from "@/components/trading/useDemoTrading";

// EURUSD sample price is 1.0842.
const base = { symbol: "EURUSD", direction: "buy" as const, type: "market" as const, volume: 0.1, price: null, stopLoss: null, takeProfit: null };

describe("demo order checks", () => {
  it("accepts a plain market order", () => {
    expect(validateOrder(base)).toEqual({});
  });

  it("rejects volume outside 0.01 to 50 lots", () => {
    expect(validateOrder({ ...base, volume: 0 })).toHaveProperty("volume");
    expect(validateOrder({ ...base, volume: 51 })).toHaveProperty("volume");
  });

  it("needs a buy's stop loss below and take profit above the entry, and the reverse for a sell", () => {
    expect(validateOrder({ ...base, stopLoss: 1.09 })).toHaveProperty("stopLoss");
    expect(validateOrder({ ...base, takeProfit: 1.08 })).toHaveProperty("takeProfit");
    expect(validateOrder({ ...base, stopLoss: 1.08, takeProfit: 1.09 })).toEqual({});
    expect(validateOrder({ ...base, direction: "sell", stopLoss: 1.08 })).toHaveProperty("stopLoss");
    expect(validateOrder({ ...base, direction: "sell", stopLoss: 1.09, takeProfit: 1.08 })).toEqual({});
  });

  it("needs a buy limit below the price and a buy stop above it", () => {
    expect(validateOrder({ ...base, type: "limit", price: 1.09 })).toHaveProperty("price");
    expect(validateOrder({ ...base, type: "limit", price: 1.08 })).toEqual({});
    expect(validateOrder({ ...base, type: "stop", price: 1.08 })).toHaveProperty("price");
    expect(validateOrder({ ...base, type: "stop", price: null })).toHaveProperty("price");
  });
});
