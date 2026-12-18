import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Calculator, CalendarDays, Coins, Percent, Scale, ShieldAlert } from "lucide-react";

import { Field } from "@/components/shared/form";
import { PageHeader } from "@/components/shared/ui";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { instruments } from "@/config/brand";
import { getInstrument } from "@/data/market";
import { pct, usd } from "@/lib/format";
import { getPlan } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { drawdownFloors, pipSize, pipValue, positionSize, profitSplit, riskReward } from "@/lib/tools";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/tools")({
  head: () => pageHead("All Tools", "Position size, pip value, reward to risk, drawdown and profit split calculators."),
  component: Tools,
});

const n = (s: string) => {
  const v = Number(s);
  return Number.isFinite(v) ? v : 0;
};

function Tool({ icon: Icon, title, about, children, result }: { icon: typeof Calculator; title: string; about: string; children: ReactNode; result: ReactNode }) {
  return (
    <section className="flex flex-col rounded-xl border border-border bg-surface shadow-card">
      <header className="flex items-start gap-3 border-b border-border p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary-soft">
          <Icon className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{about}</p>
        </div>
      </header>
      <div className="grid flex-1 gap-4 p-5 sm:grid-cols-2">{children}</div>
      <div className="rounded-b-xl border-t border-border bg-background/50 p-5" aria-live="polite">{result}</div>
    </section>
  );
}

const Out = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className={strong ? "tabular font-display text-2xl font-bold" : "tabular font-semibold"}>{value}</span>
  </div>
);

function SymbolSelect({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id}><SelectValue /></SelectTrigger>
      <SelectContent>
        {instruments.map((i) => (
          <SelectItem key={i.symbol} value={i.symbol}>{i.symbol}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const num = (id: string, value: string, set: (v: string) => void) => ({ id, value, inputMode: "decimal" as const, onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(e.target.value) });

function Tools() {
  const { config } = useAppState();
  const accounts = useMyAccounts();
  const first = accounts.find((a) => a.status === "active" || a.status === "funded") ?? accounts[0];

  const [ps, setPs] = useState({ balance: String(first?.size ?? 5000), risk: "1", stop: "20", symbol: "EURUSD" });
  const [pv, setPv] = useState({ symbol: "XAUUSD", lots: "0.10" });
  const [rr, setRr] = useState({ entry: "1.0842", stop: "1.0822", target: "1.0892" });
  const [dd, setDd] = useState({ account: first?.id ?? "" });
  const [sp, setSp] = useState({ profit: "500" });

  const psInst = getInstrument(ps.symbol);
  const size = positionSize({ balance: n(ps.balance), riskPct: n(ps.risk), stopPips: n(ps.stop), inst: psInst });
  const pvInst = getInstrument(pv.symbol);
  const ratio = riskReward({ entry: n(rr.entry), stop: n(rr.stop), target: n(rr.target) });
  const ddAccount = accounts.find((a) => a.id === dd.account) ?? first;
  const floors = ddAccount ? drawdownFloors({ size: ddAccount.size, dailyPct: getPlan(config, ddAccount.planId).dailyDrawdownPct, maxPct: getPlan(config, ddAccount.planId).maxDrawdownPct, todayPnl: ddAccount.todayPnl }) : null;
  const split = profitSplit(n(sp.profit), config.rules.profitSplitTraderPct);
  const unit = (inst: typeof psInst) => (inst.group === "Forex" ? "pips" : "points");

  return (
    <>
      <PageHeader title="All Tools" description="Calculators for sizing, risk and rewards. They use the same instruments and rules as your accounts." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Tool
          icon={Calculator}
          title="Position size"
          about="How many lots to trade so that your stop loses exactly what you planned."
          result={
            <>
              <Out label="Position size" value={`${size.lots.toFixed(2)} lots`} strong />
              <Out label="Money at risk" value={usd(size.riskUsd)} />
              <Out label={`Value of one ${unit(psInst).slice(0, -1)} at this size`} value={usd(pipValue(psInst, size.lots))} />
            </>
          }
        >
          <Field id="ps-balance" label="Account balance (USD)"><Input {...num("ps-balance", ps.balance, (v) => setPs({ ...ps, balance: v }))} /></Field>
          <Field id="ps-risk" label="Risk per trade (%)"><Input {...num("ps-risk", ps.risk, (v) => setPs({ ...ps, risk: v }))} /></Field>
          <Field id="ps-symbol" label="Instrument"><SymbolSelect id="ps-symbol" value={ps.symbol} onChange={(v) => setPs({ ...ps, symbol: v })} /></Field>
          <Field id="ps-stop" label={`Stop distance (${unit(psInst)})`}><Input {...num("ps-stop", ps.stop, (v) => setPs({ ...ps, stop: v }))} /></Field>
        </Tool>

        <Tool
          icon={Coins}
          title="Pip value"
          about="What one pip or point is worth for a position."
          result={
            <>
              <Out label={`One ${unit(pvInst).slice(0, -1)} is worth`} value={usd(pipValue(pvInst, n(pv.lots)))} strong />
              <Out label={`One ${unit(pvInst).slice(0, -1)} is a price move of`} value={String(pipSize(pvInst))} />
              <Out label="10 in your favour" value={usd(pipValue(pvInst, n(pv.lots)) * 10)} />
            </>
          }
        >
          <Field id="pv-symbol" label="Instrument"><SymbolSelect id="pv-symbol" value={pv.symbol} onChange={(v) => setPv({ ...pv, symbol: v })} /></Field>
          <Field id="pv-lots" label="Position size (lots)"><Input {...num("pv-lots", pv.lots, (v) => setPv({ ...pv, lots: v }))} /></Field>
        </Tool>

        <Tool
          icon={Scale}
          title="Reward to risk"
          about="How much a trade can make for what it risks, and the win rate it needs."
          result={
            ratio ? (
              <>
                <Out label="Reward to risk" value={`${ratio.ratio.toFixed(2)} : 1`} strong />
                <Out label="Win rate needed to break even" value={pct(ratio.breakEvenWinRate, 1)} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Enter an entry, a stop and a target at different prices.</p>
            )
          }
        >
          <Field id="rr-entry" label="Entry price" className="sm:col-span-2"><Input {...num("rr-entry", rr.entry, (v) => setRr({ ...rr, entry: v }))} /></Field>
          <Field id="rr-stop" label="Stop loss"><Input {...num("rr-stop", rr.stop, (v) => setRr({ ...rr, stop: v }))} /></Field>
          <Field id="rr-target" label="Take profit"><Input {...num("rr-target", rr.target, (v) => setRr({ ...rr, target: v }))} /></Field>
        </Tool>

        <Tool
          icon={ShieldAlert}
          title="Drawdown room"
          about="How much you can still lose today and overall on one of your accounts."
          result={
            floors && ddAccount ? (
              <>
                <Out label="Left to lose today" value={usd(floors.dailyLeft)} strong />
                <Out label="Daily limit" value={usd(floors.dailyLimit)} />
                <Out label="Equity must stay above" value={usd(floors.maxFloor)} />
                <Out label="Room above that floor now" value={usd(Math.max(0, ddAccount.equity - floors.maxFloor))} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                You have no account yet. <Link to="/checkout" className="font-medium text-primary-soft underline-offset-4 hover:underline">Start a challenge</Link> to use this tool.
              </p>
            )
          }
        >
          <Field id="dd-account" label="Account" className="sm:col-span-2">
            <Select value={ddAccount?.id ?? ""} onValueChange={(v) => setDd({ account: v })} disabled={accounts.length === 0}>
              <SelectTrigger id="dd-account"><SelectValue placeholder="No accounts" /></SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.number} · {getPlan(config, a.planId).name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </Tool>

        <Tool
          icon={Percent}
          title="Profit split"
          about={`Your share of a funded profit at the ${config.rules.profitSplitTraderPct}/${100 - config.rules.profitSplitTraderPct} split.`}
          result={
            <>
              <Out label="You receive" value={usd(split.trader)} strong />
              <Out label="GGFUNDED keeps" value={usd(split.firm)} />
            </>
          }
        >
          <Field id="sp-profit" label="Profit above the starting balance (USD)" className="sm:col-span-2"><Input {...num("sp-profit", sp.profit, (v) => setSp({ profit: v }))} /></Field>
        </Tool>

        <Link to="/dashboard/calendar" className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-card transition-colors hover:border-primary/50">
          <span className="grid size-10 place-items-center rounded-lg bg-orange/15 text-orange">
            <CalendarDays className="size-5" />
          </span>
          <div className="mt-6">
            <h2 className="font-semibold">Economic Calendar</h2>
            <p className="mt-1 text-sm text-muted-foreground">Rate decisions, inflation and jobs releases for the week, by currency and impact.</p>
            <p className="mt-4 text-sm font-medium text-primary-soft group-hover:underline">Open the calendar</p>
          </div>
        </Link>
      </div>
    </>
  );
}
