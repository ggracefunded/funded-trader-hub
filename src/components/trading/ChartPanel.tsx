import { useEffect, useMemo, useRef, useState } from "react";
import { CandlestickChart, Crosshair, LineChart, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getInstrument, type TimeframeId } from "@/data/market";
import { fmtPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Candle } from "@/types";

/**
 * The only chart in the app. To use a charting provider (for example GoCharting),
 * replace the body of this component; the props are the whole contract.
 */
export interface ChartPanelProps {
  symbol: string;
  timeframe: TimeframeId;
  candles: Candle[];
}

const PAD = { top: 16, right: 68, bottom: 26, left: 8 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad2 = (n: number) => String(n).padStart(2, "0");

function timeLabel(t: number, timeframe: TimeframeId) {
  const d = new Date(t);
  const day = `${pad2(d.getUTCDate())} ${MONTHS[d.getUTCMonth()] ?? ""}`;
  return timeframe === "D1" ? day : timeframe === "H4" || timeframe === "H1" ? `${day} ${pad2(d.getUTCHours())}:00` : `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
}

export function ChartPanel({ symbol, timeframe, candles }: ChartPanelProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 900, height: 420 });
  const { width, height: H } = size;
  const [visible, setVisible] = useState(80);
  const [mode, setMode] = useState<"candles" | "line">("candles");
  const [crosshair, setCrosshair] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const digits = getInstrument(symbol).digits;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => entry && setSize({ width: Math.max(280, Math.round(entry.contentRect.width)), height: Math.max(220, Math.round(entry.contentRect.height)) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const view = useMemo(() => candles.slice(-Math.min(visible, candles.length)), [candles, visible]);
  const lo = Math.min(...view.map((c) => c.l));
  const hi = Math.max(...view.map((c) => c.h));
  const span = hi - lo || 1;
  const min = lo - span * 0.06;
  const max = hi + span * 0.06;
  const plotW = width - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const step = plotW / Math.max(1, view.length);
  const x = (i: number) => PAD.left + step * (i + 0.5);
  const y = (p: number) => PAD.top + ((max - p) / (max - min)) * plotH;
  const body = Math.max(1, Math.min(14, step * 0.64));
  const last = view.at(-1);
  const shown = hover !== null ? view[hover] : last;
  const ticks = Array.from({ length: 6 }, (_, i) => min + ((max - min) * i) / 5);
  const labelEvery = Math.max(1, Math.ceil(view.length / Math.max(2, Math.floor(plotW / 110))));

  const tool = "h-8 px-2.5 text-xs";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="tabular flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground" aria-live="off">
          <span className="font-display text-sm font-semibold text-foreground">{symbol}</span>
          {shown && (
            <>
              <span>O {fmtPrice(shown.o, digits)}</span>
              <span>H {fmtPrice(shown.h, digits)}</span>
              <span>L {fmtPrice(shown.l, digits)}</span>
              <span className={shown.c >= shown.o ? "text-success" : "text-danger"}>C {fmtPrice(shown.c, digits)}</span>
            </>
          )}
        </div>
        <div role="toolbar" aria-label="Chart tools" className="flex items-center gap-1">
          <Button type="button" variant={mode === "candles" ? "secondary" : "ghost"} className={tool} aria-pressed={mode === "candles"} aria-label="Candlesticks" onClick={() => setMode("candles")}>
            <CandlestickChart />
          </Button>
          <Button type="button" variant={mode === "line" ? "secondary" : "ghost"} className={tool} aria-pressed={mode === "line"} aria-label="Line" onClick={() => setMode("line")}>
            <LineChart />
          </Button>
          <Button type="button" variant={crosshair ? "secondary" : "ghost"} className={tool} aria-pressed={crosshair} aria-label="Crosshair" onClick={() => setCrosshair((v) => !v)}>
            <Crosshair />
          </Button>
          <Button type="button" variant="ghost" className={tool} aria-label="Zoom in" disabled={visible <= 30} onClick={() => setVisible((v) => Math.max(30, v - 20))}>
            <ZoomIn />
          </Button>
          <Button type="button" variant="ghost" className={tool} aria-label="Zoom out" disabled={visible >= candles.length} onClick={() => setVisible((v) => Math.min(candles.length, v + 20))}>
            <ZoomOut />
          </Button>
          <Button type="button" variant="ghost" className={tool} aria-label="Reset view" onClick={() => setVisible(80)}>
            <RotateCcw />
          </Button>
        </div>
      </div>

      <div ref={wrap} className="relative min-h-0 flex-1 overflow-hidden">
        <svg
          width={width}
          height={H}
          viewBox={`0 0 ${width} ${H}`}
          className="absolute inset-0 block select-none"
          role="img"
          aria-label={`${symbol} ${timeframe} sample ${mode === "candles" ? "candlestick" : "line"} chart. Not market data.`}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - rect.left) / rect.width) * width;
            const i = Math.floor((px - PAD.left) / step);
            setHover(i >= 0 && i < view.length ? i : null);
          }}
          onMouseLeave={() => setHover(null)}
        >
          <text x={PAD.left + plotW / 2} y={PAD.top + plotH / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-display text-[44px] font-semibold opacity-[0.05]">
            SAMPLE DATA
          </text>
          {ticks.map((p, i) => (
            <g key={i}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(p)} y2={y(p)} className="stroke-border" strokeDasharray="2 4" />
              <text x={width - PAD.right + 8} y={y(p)} dominantBaseline="middle" className="tabular fill-muted-foreground text-[10px]">
                {fmtPrice(p, digits)}
              </text>
            </g>
          ))}
          {view.map((c, i) =>
            i % labelEvery === 0 ? (
              <text key={c.t} x={x(i)} y={H - 8} textAnchor="middle" className="tabular fill-muted-foreground text-[10px]">
                {timeLabel(c.t, timeframe)}
              </text>
            ) : null,
          )}

          {mode === "candles" ? (
            view.map((c, i) => {
              const up = c.c >= c.o;
              const top = y(Math.max(c.o, c.c));
              return (
                <g key={c.t} className={up ? "fill-success stroke-success" : "fill-danger stroke-danger"}>
                  <line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} strokeWidth={1} />
                  <rect x={x(i) - body / 2} y={top} width={body} height={Math.max(1, y(Math.min(c.o, c.c)) - top)} stroke="none" />
                </g>
              );
            })
          ) : (
            <polyline points={view.map((c, i) => `${x(i)},${y(c.c)}`).join(" ")} fill="none" className="stroke-primary" strokeWidth={1.8} />
          )}

          {last && (
            <g>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(last.c)} y2={y(last.c)} className="stroke-orange" strokeDasharray="4 3" />
              <rect x={width - PAD.right + 2} y={y(last.c) - 9} width={PAD.right - 4} height={18} rx={3} className="fill-orange" />
              <text x={width - PAD.right + 8} y={y(last.c)} dominantBaseline="middle" className="tabular fill-orange-foreground text-[10px] font-semibold">
                {fmtPrice(last.c, digits)}
              </text>
            </g>
          )}

          {crosshair && hover !== null && view[hover] && (
            <g className="pointer-events-none stroke-muted-foreground" strokeDasharray="3 3">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + plotH} />
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(view[hover].c)} y2={y(view[hover].c)} />
            </g>
          )}
        </svg>
        <p className={cn("pointer-events-none absolute left-3 top-2 rounded border border-warning/40 bg-background/80 px-2 py-0.5 text-[11px] font-medium text-warning")}>Sample data — not connected</p>
      </div>
    </div>
  );
}
