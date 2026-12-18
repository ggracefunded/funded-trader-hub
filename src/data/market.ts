import { instruments, MOCK_NOW } from "@/config/brand";
import { hashSeed, seeded } from "@/lib/seed";
import type { Candle, Instrument } from "@/types";

/** SAMPLE DATA: candles are generated from a seed. They are not market prices. */
export const timeframes = [
  { id: "M5", label: "5m", minutes: 5 },
  { id: "M15", label: "15m", minutes: 15 },
  { id: "H1", label: "1H", minutes: 60 },
  { id: "H4", label: "4H", minutes: 240 },
  { id: "D1", label: "1D", minutes: 1440 },
] as const;

export type TimeframeId = (typeof timeframes)[number]["id"];

export function getInstrument(symbol: string): Instrument {
  const found = instruments.find((i) => i.symbol === symbol) ?? instruments[0];
  if (!found) throw new Error("No instruments configured");
  return found;
}

export function generateCandles(symbol: string, timeframe: TimeframeId, count = 140): Candle[] {
  const inst = getInstrument(symbol);
  const tf = timeframes.find((t) => t.id === timeframe) ?? timeframes[2];
  const rand = seeded(hashSeed(`${symbol}-${timeframe}`));
  const step = tf.minutes * 60000;
  const end = Math.floor(Date.parse(MOCK_NOW) / step) * step;
  const vol = inst.price * 0.0009 * Math.sqrt(tf.minutes / 15);

  // Walk backwards from the configured sample price so the last close matches it.
  const closes: number[] = [inst.price];
  let trend = 0;
  for (let i = 1; i <= count; i++) {
    trend = trend * 0.92 + (rand() - 0.5) * 0.5;
    const prev = closes[i - 1] ?? inst.price;
    closes.push(prev - (rand() - 0.5 + trend * 0.35) * vol * 2);
  }
  closes.reverse();

  const candles: Candle[] = [];
  for (let i = 1; i <= count; i++) {
    const o = closes[i - 1] ?? inst.price;
    const c = closes[i] ?? inst.price;
    const h = Math.max(o, c) + rand() * vol * 0.9;
    const l = Math.min(o, c) - rand() * vol * 0.9;
    candles.push({ t: end - (count - i) * step, o, h, l, c });
  }
  return candles;
}
