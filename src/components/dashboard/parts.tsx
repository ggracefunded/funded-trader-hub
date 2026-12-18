import { Link } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { Column } from "@/components/shared/DataTable";
import { Meter, Pill, Pnl, riskTone } from "@/components/shared/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getInstrument } from "@/data/market";
import { equityCurve } from "@/data/trades";
import { fmtDateTime, fmtPrice, signedUsd, sizeLabel, usd } from "@/lib/format";
import { accountObjectives, getPlan, stageLabels } from "@/lib/rules";
import type { ChallengeConfig, Trade, TradingAccount } from "@/types";

export const accountTitle = (config: ChallengeConfig, a: TradingAccount) => `${getPlan(config, a.planId).name} ${sizeLabel(a.size)} · ${stageLabels[a.stage]}`;

export function AccountPicker({ accounts, value, onChange, config }: { accounts: TradingAccount[]; value: string; onChange: (id: string) => void; config: ChallengeConfig }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Account" className="w-full sm:w-72">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {accounts.map((a) => (
          <SelectItem key={a.id} value={a.id}>
            {a.number} · {accountTitle(config, a)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Row({ label, right, value, tone, hint }: { label: string; right: string; value: number; tone: Parameters<typeof Meter>[0]["tone"]; hint: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular text-muted-foreground">{right}</span>
      </div>
      <Meter value={value} label={label} className="mt-2" {...(tone ? { tone } : {})} />
      <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function ObjectiveMeters({ config, account }: { config: ChallengeConfig; account: TradingAccount }) {
  const o = accountObjectives(config, account);
  return (
    <div className="space-y-5">
      {o.profit ? (
        <Row label={`Profit target (${o.profit.targetPct}%)`} right={`${usd(o.profit.used)} / ${usd(o.profit.limit)}`} value={o.profit.progress} tone="blue" hint={o.profit.remaining > 0 ? `${usd(o.profit.remaining)} to go` : "Target reached"} />
      ) : (
        <div className="rounded-md border border-border bg-background/50 px-3 py-2 text-sm text-muted-foreground">No profit target in the funded stage.</div>
      )}
      <Row label={`Daily drawdown (${o.dailyLoss.limitPct}%)`} right={`${usd(o.dailyLoss.used)} / ${usd(o.dailyLoss.limit)}`} value={o.dailyLoss.progress} tone={riskTone(o.dailyLoss.progress)} hint={`${usd(o.dailyLoss.remaining)} of today's limit left · resets ${config.rules.dailyReset}`} />
      <Row label={`Maximum drawdown (${o.maxLoss.limitPct}%)`} right={`${usd(o.maxLoss.used)} / ${usd(o.maxLoss.limit)}`} value={o.maxLoss.progress} tone={riskTone(o.maxLoss.progress)} hint={`Equity must stay above ${usd(account.size - o.maxLoss.limit)}`} />
      <Row label="Trading days" right={`${o.tradingDays.done} / ${o.tradingDays.required}`} value={o.tradingDays.progress} tone={o.tradingDays.progress >= 100 ? "green" : "blue"} hint={o.tradingDays.done >= o.tradingDays.required ? "Minimum reached" : `${o.tradingDays.required - o.tradingDays.done} more to reach the minimum`} />
    </div>
  );
}

export function EquityChart({ account }: { account: TradingAccount }) {
  const data = equityCurve(account);
  return (
    <div className="h-64 w-full" role="img" aria-label={`Equity curve for ${account.number} over ${data.length - 1} closed trades (sample data)`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis domain={["auto", "auto"]} width={56} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${Math.round(v).toLocaleString("en-US")}`} />
          <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "var(--muted-foreground)" }} formatter={(v) => [usd(Number(v)), "Balance"]} />
          <ReferenceLine y={account.size} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
          <Area type="monotone" dataKey="equity" stroke="var(--primary)" strokeWidth={2} fill="var(--primary)" fillOpacity={0.12} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export const DirectionPill = ({ direction }: { direction: "buy" | "sell" }) => (
  <Pill tone={direction === "buy" ? "green" : "red"} className="uppercase">
    {direction}
  </Pill>
);

export function tradeColumns(opts: { accountNumber?: (id: string) => string } = {}): Column<Trade>[] {
  const price = (t: Trade, n: number | null) => (n === null ? "—" : fmtPrice(n, getInstrument(t.symbol).digits));
  return [
    { key: "closed", header: "Closed", cell: (t) => <span className="tabular text-muted-foreground">{fmtDateTime(t.closedAt)}</span>, sortValue: (t) => Date.parse(t.closedAt) },
    ...(opts.accountNumber
      ? [
          {
            key: "account",
            header: "Account",
            cell: (t: Trade) => (
              <Link to="/dashboard/accounts/$accountId" params={{ accountId: t.accountId }} className="text-primary-soft underline-offset-4 hover:underline">
                {opts.accountNumber?.(t.accountId)}
              </Link>
            ),
            sortValue: (t: Trade) => t.accountId,
          },
        ]
      : []),
    { key: "symbol", header: "Symbol", cell: (t) => <span className="font-medium">{t.symbol}</span>, sortValue: (t) => t.symbol },
    { key: "side", header: "Side", cell: (t) => <DirectionPill direction={t.direction} /> },
    { key: "volume", header: "Lots", align: "right", cell: (t) => <span className="tabular">{t.volume.toFixed(2)}</span>, sortValue: (t) => t.volume },
    { key: "entry", header: "Entry", align: "right", cell: (t) => <span className="tabular">{price(t, t.entryPrice)}</span> },
    { key: "exit", header: "Exit", align: "right", cell: (t) => <span className="tabular">{price(t, t.exitPrice)}</span> },
    { key: "sl", header: "SL", align: "right", cell: (t) => <span className="tabular text-muted-foreground">{price(t, t.stopLoss)}</span> },
    { key: "tp", header: "TP", align: "right", cell: (t) => <span className="tabular text-muted-foreground">{price(t, t.takeProfit)}</span> },
    { key: "pnl", header: "P/L", align: "right", cell: (t) => <Pnl value={t.pnl}>{signedUsd(t.pnl)}</Pnl>, sortValue: (t) => t.pnl },
  ];
}

/** Profit and loss per bucket (day, weekday, symbol): green above zero, red below. */
export function PnlBars({ data, label }: { data: { key: string; pnl: number }[]; label: string }) {
  return (
    <div className="h-56 w-full" role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="key" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={12} />
          <YAxis width={52} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${Math.round(v)}`} />
          <Tooltip cursor={{ fill: "var(--surface-2)", opacity: 0.5 }} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "var(--muted-foreground)" }} formatter={(v) => [signedUsd(Number(v)), "Profit / loss"]} />
          <ReferenceLine y={0} stroke="var(--muted-foreground)" />
          <Bar dataKey="pnl" radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.pnl >= 0 ? "var(--success)" : "var(--danger)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
