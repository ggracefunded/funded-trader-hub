import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Inbox, Search } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { DirectionPill } from "@/components/dashboard/parts";
import { EagleMark } from "@/components/layout/Logo";
import { Field } from "@/components/shared/form";
import { EmptyState, Pill, Pnl } from "@/components/shared/ui";
import { ChartPanel } from "@/components/trading/ChartPanel";
import { MAX_LOT, MIN_LOT, useDemoTrading, validateOrder, type DemoPosition } from "@/components/trading/useDemoTrading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { brand, instruments } from "@/config/brand";
import { getInstrument, timeframes, type TimeframeId } from "@/data/market";
import { fmtPrice, signedUsd, usd } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { executionService, marketDataService, type OrderRequest } from "@/services";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/trading")({
  validateSearch: z.object({ symbol: z.string().optional().catch(undefined), tf: z.string().optional().catch(undefined) }),
  head: () => pageHead("Trading terminal preview", "A visual preview of the GGFUNDED trading terminal using sample data. Not connected to any market or broker."),
  component: Terminal,
});

const groups = ["Forex", "Metals", "Indices", "Crypto"] as const;
const parse = (s: string) => (s.trim() === "" ? null : Number(s));

function Terminal() {
  const { session } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const symbol = getInstrument(search.symbol ?? "EURUSD").symbol;
  const inst = getInstrument(symbol);
  const timeframe: TimeframeId = timeframes.find((t) => t.id === search.tf)?.id ?? "H1";
  const candles = useMemo(() => marketDataService.getCandles(symbol, timeframe), [symbol, timeframe]);
  const demo = useDemoTrading();

  const [filter, setFilter] = useState("");
  const [type, setType] = useState<OrderRequest["type"]>("market");
  const [form, setForm] = useState({ volume: "0.10", price: "", stopLoss: "", takeProfit: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setSymbol = (s: string) => {
    setErrors({});
    setForm((f) => ({ ...f, price: "", stopLoss: "", takeProfit: "" }));
    void navigate({ to: ".", search: (prev) => ({ ...prev, symbol: s }), replace: true, resetScroll: false });
  };

  const submit = (direction: "buy" | "sell") => () => {
    const order: OrderRequest = { symbol, direction, type, volume: Number(form.volume), price: type === "market" ? null : parse(form.price), stopLoss: parse(form.stopLoss), takeProfit: parse(form.takeProfit) };
    const err = validateOrder(order);
    setErrors(err);
    if (Object.keys(err).length > 0) return;
    const id = demo.place(order);
    toast.success(`Demo ${type} ${direction} ${order.volume.toFixed(2)} ${symbol} · ${id}`, { description: "Stays in this browser. Not sent to any market." });
  };

  const list = instruments.filter((i) => `${i.symbol} ${i.name}`.toLowerCase().includes(filter.trim().toLowerCase()));
  const price = (s: string, n: number | null) => (n === null ? "—" : fmtPrice(n, getInstrument(s).digits));
  const th = "px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground";
  const td = "tabular whitespace-nowrap px-3 py-2";

  const rows = <T extends DemoPosition>(items: T[], extraHead: string[], extra: (p: T) => ReactNode, caption: string, emptyTitle: string, emptyText: string) =>
    items.length === 0 ? (
      <EmptyState icon={Inbox} title={emptyTitle} description={emptyText} />
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border">
              {["Order", "Symbol", "Side", "Lots", "Entry", "SL", "TP", ...extraHead].map((h) => (
                <th key={h} scope="col" className={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b border-border/60 last:border-0">
                <td className={td}>{p.id}</td>
                <td className={cn(td, "font-medium")}>{p.symbol}</td>
                <td className={td}><DirectionPill direction={p.direction} /></td>
                <td className={td}>{p.volume.toFixed(2)}</td>
                <td className={td}>{price(p.symbol, p.entryPrice)}</td>
                <td className={cn(td, "text-muted-foreground")}>{price(p.symbol, p.stopLoss)}</td>
                <td className={cn(td, "text-muted-foreground")}>{price(p.symbol, p.takeProfit)}</td>
                {extra(p)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  const field = (id: "volume" | "price" | "stopLoss" | "takeProfit", label: string, hint?: string) => (
    <Field id={id} label={label} error={errors[id]} {...(hint ? { hint } : {})}>
      <Input id={id} inputMode="decimal" value={form[id]} onChange={(e) => setForm({ ...form, [id]: e.target.value })} aria-invalid={Boolean(errors[id])} className="tabular h-9" />
    </Field>
  );

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-surface px-4 py-2">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="GGFUNDED home" className="flex items-center gap-2">
            <EagleMark className="size-7" />
            <span className="hidden font-display text-sm font-semibold tracking-wide sm:inline">GGFUNDED Terminal</span>
          </Link>
          <Pill tone="amber">Sample data — not connected</Pill>
        </div>
        <dl className="tabular flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          {[
            ["Demo balance", usd(demo.totals.balance), 0],
            ["Equity", usd(demo.totals.equity), 0],
            ["Open P/L", signedUsd(demo.totals.open), demo.totals.open],
            ["Closed P/L", signedUsd(demo.totals.realised), demo.totals.realised],
          ].map(([k, v, n]) => (
            <div key={String(k)} className="flex items-baseline gap-2">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-medium"><Pnl value={Number(n)} className={Number(n) === 0 ? "text-foreground" : ""}>{v}</Pnl></dd>
            </div>
          ))}
        </dl>
        <Button asChild variant="outline" size="sm">
          <Link to={session ? (session.role === "admin" ? "/admin" : "/dashboard") : "/"}>{session ? "Back to dashboard" : "Exit preview"}</Link>
        </Button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)_300px]">
        <aside aria-label="Instruments" className="flex min-h-0 min-w-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
          <div className="relative border-b border-border p-2">
            <Search className="pointer-events-none absolute left-4.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search instruments" placeholder="Search" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-8 pl-8 text-sm" />
          </div>
          <div className="flex gap-2 overflow-x-auto p-2 lg:block lg:flex-1 lg:space-y-3 lg:overflow-y-auto">
            {groups.map((g) => {
              const items = list.filter((i) => i.group === g);
              if (items.length === 0) return null;
              return (
                <div key={g} className="flex gap-2 lg:block">
                  <p className="hidden px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground lg:block">{g}</p>
                  {items.map((i) => (
                    <button key={i.symbol} type="button" aria-pressed={i.symbol === symbol} onClick={() => setSymbol(i.symbol)} className={cn("flex shrink-0 items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors lg:w-full", i.symbol === symbol ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-surface-2 hover:text-foreground")}>
                      <span className="font-medium">{i.symbol}</span>
                      <span className="tabular text-xs">{fmtPrice(i.price, i.digits)}</span>
                    </button>
                  ))}
                </div>
              );
            })}
            {list.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">No instrument matches.</p>}
          </div>
          <p className="hidden border-t border-border p-3 text-[11px] leading-relaxed text-muted-foreground lg:block">Sample prices. They do not move.</p>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col">
          <div role="group" aria-label="Timeframe" className="flex items-center gap-1 border-b border-border px-3 py-1.5">
            {timeframes.map((t) => (
              <button key={t.id} type="button" aria-pressed={t.id === timeframe} onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, tf: t.id }), replace: true, resetScroll: false })} className={cn("rounded px-2.5 py-1 text-xs font-medium transition-colors", t.id === timeframe ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                {t.label}
              </button>
            ))}
            <span className="ml-auto truncate text-xs text-muted-foreground">{inst.name}</span>
          </div>
          <div className="h-[380px] min-h-0 lg:h-auto lg:flex-1">
            <ChartPanel symbol={symbol} timeframe={timeframe} candles={candles} />
          </div>

          <Tabs defaultValue="positions" className="flex min-h-0 flex-col border-t border-border lg:h-[38%]">
            <div className="flex items-center justify-between gap-3 overflow-x-auto border-b border-border px-3 py-1.5">
              <TabsList className="h-8">
                <TabsTrigger value="positions">Positions ({demo.positions.length})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({demo.pending.length})</TabsTrigger>
                <TabsTrigger value="history">History ({demo.history.length})</TabsTrigger>
              </TabsList>
              <span className="tabular shrink-0 text-xs text-muted-foreground">
                Open <Pnl value={demo.totals.open}>{signedUsd(demo.totals.open)}</Pnl> · Closed <Pnl value={demo.totals.realised}>{signedUsd(demo.totals.realised)}</Pnl>
              </span>
            </div>
            <TabsContent value="positions" className="mt-0 min-h-0 flex-1 overflow-y-auto">
              {rows(demo.positions, ["P/L", ""], (p) => (
                <>
                  <td className={td}><Pnl value={demo.floating(p)}>{signedUsd(demo.floating(p))}</Pnl></td>
                  <td className={cn(td, "text-right")}>
                    <Button size="sm" variant="outline" onClick={() => { demo.close(p.id); toast.success(`Closed ${p.id} (demo)`); }}>Close</Button>
                  </td>
                </>
              ), "Open demo positions", "No open positions", "Place a demo order from the ticket to see it here.")}
            </TabsContent>
            <TabsContent value="pending" className="mt-0 min-h-0 flex-1 overflow-y-auto">
              {rows(demo.pending, ["Type", ""], (p) => (
                <>
                  <td className={cn(td, "capitalize")}>{p.type}</td>
                  <td className={cn(td, "text-right")}>
                    <Button size="sm" variant="outline" onClick={() => { demo.cancel(p.id); toast.success(`Cancelled ${p.id} (demo)`); }}>Cancel</Button>
                  </td>
                </>
              ), "Pending demo orders", "No pending orders", "Limit and stop orders wait here. Sample prices do not move, so they will not fill.")}
            </TabsContent>
            <TabsContent value="history" className="mt-0 min-h-0 flex-1 overflow-y-auto">
              {rows(demo.history, ["Exit", "P/L"], (p) => (
                <>
                  <td className={td}>{price(p.symbol, p.exitPrice)}</td>
                  <td className={td}><Pnl value={p.pnl}>{signedUsd(p.pnl)}</Pnl></td>
                </>
              ), "Closed demo trades", "No closed trades", "Positions you close in this session appear here.")}
            </TabsContent>
          </Tabs>
        </div>

        <aside aria-label="Order ticket" className="min-h-0 overflow-y-auto border-t border-border p-4 lg:border-l lg:border-t-0">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">{symbol}</h2>
            <span className="text-xs text-muted-foreground">Order ticket</span>
          </div>
          <div className="tabular mt-3 grid grid-cols-2 gap-2 text-center text-sm">
            <div className="rounded-md border border-danger/40 bg-danger/10 py-2">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Sell</p>
              <p className="font-semibold text-danger">{fmtPrice(executionService.quote(symbol, "sell"), inst.digits)}</p>
            </div>
            <div className="rounded-md border border-success/40 bg-success/10 py-2">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Buy</p>
              <p className="font-semibold text-success">{fmtPrice(executionService.quote(symbol, "buy"), inst.digits)}</p>
            </div>
          </div>

          <form noValidate className="mt-4 space-y-3" onSubmit={(e) => e.preventDefault()}>
            <div role="radiogroup" aria-label="Order type" className="grid grid-cols-3 gap-1 rounded-md border border-border bg-background/60 p-1">
              {(["market", "limit", "stop"] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={type === t} onClick={() => { setType(t); setErrors({}); }} className={cn("rounded py-1.5 text-xs font-medium capitalize transition-colors", type === t ? "bg-surface-2 text-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {t}
                </button>
              ))}
            </div>
            {field("volume", "Volume (lots)", `${MIN_LOT} to ${MAX_LOT}`)}
            {type !== "market" && field("price", "Entry price")}
            <div className="grid grid-cols-2 gap-3">
              {field("stopLoss", "Stop loss")}
              {field("takeProfit", "Take profit")}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button type="button" variant="danger" size="lg" className="px-2" onClick={submit("sell")}>Sell</Button>
              <Button type="button" variant="success" size="lg" className="px-2" onClick={submit("buy")}>Buy</Button>
            </div>
          </form>
          <p className="mt-4 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs leading-relaxed text-warning">Demo orders stay in this browser. Nothing is sent to a market or broker, and prices are static samples.</p>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{brand.riskDisclosure}</p>
        </aside>
      </div>
    </div>
  );
}
