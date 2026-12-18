import { useCallback, useMemo, useState } from "react";

import { MOCK_NOW } from "@/config/brand";
import { getInstrument } from "@/data/market";
import { executionService, type OrderRequest } from "@/services";

export interface DemoPosition {
  id: string;
  symbol: string;
  direction: "buy" | "sell";
  volume: number;
  entryPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
}
export interface DemoPending extends DemoPosition {
  type: "limit" | "stop";
}
export interface DemoClosed extends DemoPosition {
  exitPrice: number;
  pnl: number;
}

export const DEMO_START_BALANCE = 5000;
export const MIN_LOT = 0.01;
export const MAX_LOT = 50;

/** Checks an order against the sample price. Returns field → message for anything wrong. */
export function validateOrder(o: { symbol: string; direction: "buy" | "sell"; type: OrderRequest["type"]; volume: number; price: number | null; stopLoss: number | null; takeProfit: number | null }): Record<string, string> {
  const err: Record<string, string> = {};
  const market = getInstrument(o.symbol).price;
  const buy = o.direction === "buy";
  if (!Number.isFinite(o.volume) || o.volume < MIN_LOT || o.volume > MAX_LOT) err["volume"] = `Volume must be between ${MIN_LOT} and ${MAX_LOT} lots`;
  let entry = executionService.quote(o.symbol, o.direction);
  if (o.type !== "market") {
    if (o.price === null || !Number.isFinite(o.price) || o.price <= 0) err["price"] = "Enter an entry price";
    else {
      const below = o.price < market;
      const wantBelow = (o.type === "limit") === buy;
      if (below !== wantBelow || o.price === market) err["price"] = `A ${o.direction} ${o.type} must be ${wantBelow ? "below" : "above"} the current price`;
      entry = o.price;
    }
  }
  if (o.stopLoss !== null && (!Number.isFinite(o.stopLoss) || (buy ? o.stopLoss >= entry : o.stopLoss <= entry))) err["stopLoss"] = `Stop loss must be ${buy ? "below" : "above"} the entry price`;
  if (o.takeProfit !== null && (!Number.isFinite(o.takeProfit) || (buy ? o.takeProfit <= entry : o.takeProfit >= entry))) err["takeProfit"] = `Take profit must be ${buy ? "above" : "below"} the entry price`;
  return err;
}

/** Demo orders live in this hook only: they never leave the browser. */
export function useDemoTrading() {
  const [positions, setPositions] = useState<DemoPosition[]>([]);
  const [pending, setPending] = useState<DemoPending[]>([]);
  const [history, setHistory] = useState<DemoClosed[]>([]);
  const [seq, setSeq] = useState(1);

  const floating = useCallback((p: DemoPosition) => executionService.pnl(p.symbol, p.direction, p.volume, p.entryPrice, executionService.quote(p.symbol, p.direction === "buy" ? "sell" : "buy")), []);

  const place = useCallback(
    (o: OrderRequest) => {
      const base = { id: `D-${1000 + seq}`, symbol: o.symbol, direction: o.direction, volume: o.volume, stopLoss: o.stopLoss, takeProfit: o.takeProfit };
      setSeq((n) => n + 1);
      if (o.type === "market" || o.price === null) setPositions((list) => [{ ...base, entryPrice: executionService.quote(o.symbol, o.direction) }, ...list]);
      else setPending((list) => [{ ...base, entryPrice: o.price as number, type: o.type as "limit" | "stop" }, ...list]);
      return base.id;
    },
    [seq],
  );

  const close = useCallback((id: string) => {
    setPositions((list) => {
      const p = list.find((x) => x.id === id);
      if (p) {
        const exitPrice = executionService.quote(p.symbol, p.direction === "buy" ? "sell" : "buy");
        const pnl = executionService.pnl(p.symbol, p.direction, p.volume, p.entryPrice, exitPrice);
        setHistory((h) => (h.some((x) => x.id === id) ? h : [{ ...p, exitPrice, pnl }, ...h]));
      }
      return list.filter((x) => x.id !== id);
    });
  }, []);

  const cancel = useCallback((id: string) => setPending((list) => list.filter((x) => x.id !== id)), []);

  const totals = useMemo(() => {
    const realised = history.reduce((s, h) => s + h.pnl, 0);
    const open = positions.reduce((s, p) => s + floating(p), 0);
    const balance = Math.round((DEMO_START_BALANCE + realised) * 100) / 100;
    return { realised, open, balance, equity: Math.round((balance + open) * 100) / 100 };
  }, [history, positions, floating]);

  return { positions, pending, history, place, close, cancel, floating, totals, now: MOCK_NOW };
}
