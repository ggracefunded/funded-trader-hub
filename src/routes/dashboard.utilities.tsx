import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Globe, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Note, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { fmtDateTime, sizeLabel } from "@/lib/format";
import { downloadText, toCsv } from "@/lib/image";
import { clearSavedData } from "@/lib/persist";
import { getModel, getPlan } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useMyPayouts, useMyTrades } from "@/lib/trader";
import { useAppState, useMyAccounts } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/utilities")({
  head: () => pageHead("Utilities", "Market session clock, data exports and saved-data controls."),
  component: Utilities,
});

/** Trading sessions in UTC hours. */
const sessions = [
  { name: "Sydney", open: 21, close: 6 },
  { name: "Tokyo", open: 0, close: 9 },
  { name: "London", open: 7, close: 16 },
  { name: "New York", open: 12, close: 21 },
];
const isOpen = (s: (typeof sessions)[number], hour: number, day: number) => {
  const inHours = s.open < s.close ? hour >= s.open && hour < s.close : hour >= s.open || hour < s.close;
  // Markets close from Friday 21:00 UTC to Sunday 21:00 UTC.
  const weekend = day === 6 || (day === 5 && hour >= 21) || (day === 0 && hour < 21);
  return inHours && !weekend;
};
const pad = (x: number) => String(x).padStart(2, "0");

function Utilities() {
  const { config } = useAppState();
  const { data } = useTrader();
  const accounts = useMyAccounts();
  const trades = useMyTrades();
  const payouts = useMyPayouts();
  // The clock starts after the page loads so the server and browser agree on the first render.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const number = (id: string) => accounts.find((a) => a.id === id)?.number ?? id;
  const exports = [
    {
      title: "Closed trades",
      about: `${trades.length} trades across ${accounts.length} accounts`,
      file: "ggfunded-trades.csv",
      rows: () => [["Account", "Symbol", "Side", "Lots", "Entry", "Exit", "Stop loss", "Take profit", "Profit/loss USD", "Opened (UTC)", "Closed (UTC)"], ...trades.map((t) => [number(t.accountId), t.symbol, t.direction, t.volume, t.entryPrice, t.exitPrice, t.stopLoss ?? "", t.takeProfit ?? "", t.pnl, fmtDateTime(t.openedAt), fmtDateTime(t.closedAt)])],
      count: trades.length,
    },
    {
      title: "Orders",
      about: `${data.orders.length} orders`,
      file: "ggfunded-orders.csv",
      rows: () => [["Order", "Placed (UTC)", "Plan", "Type", "Size", "Accounts", "Subtotal USD", "Discount code", "Discount USD", "Total USD", "Paid at checkout USD", "Due after passing USD"], ...data.orders.map((o) => [o.id, fmtDateTime(o.placedAt), getPlan(config, o.planId).name, getModel(config, o.modelId).name, sizeLabel(o.size), o.quantity, o.listTotal, o.promoCode ?? "", o.discount, o.total, o.paidNow, o.dueLater])],
      count: data.orders.length,
    },
    {
      title: "Reward requests",
      about: `${payouts.length} requests`,
      file: "ggfunded-rewards.csv",
      rows: () => [["Request", "Account", "Amount USD", "Method", "Status", "Requested (UTC)", "Processed (UTC)"], ...payouts.map((p) => [p.id, number(p.accountId), p.amount, p.method, p.status, fmtDateTime(p.requestedAt), p.processedAt ? fmtDateTime(p.processedAt) : ""])],
      count: payouts.length,
    },
  ];

  return (
    <>
      <PageHeader title="Utilities" description="Market session clock, exports of your data and saved-data controls." />

      <Panel
        title={
          <span className="flex items-center gap-2">
            <Globe className="size-4 text-primary-soft" /> Market sessions
          </span>
        }
        action={<span className="tabular font-display text-lg font-semibold" aria-live="off">{now ? `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())} UTC` : "--:--:-- UTC"}</span>}
      >
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {sessions.map((s) => {
            const open = now ? isOpen(s, now.getUTCHours(), now.getUTCDay()) : false;
            return (
              <li key={s.name} className={open ? "rounded-lg border border-success/50 bg-success/10 p-4" : "rounded-lg border border-border bg-background/50 p-4"}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{s.name}</p>
                  {now && <Pill tone={open ? "green" : "neutral"}>{open ? "Open" : "Closed"}</Pill>}
                </div>
                <p className="tabular mt-2 text-sm text-muted-foreground">
                  {pad(s.open)}:00 – {pad(s.close)}:00 UTC
                </p>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">London and New York overlap from 12:00 to 16:00 UTC, usually the busiest hours of the day. Markets are closed from Friday 21:00 to Sunday 21:00 UTC.</p>
      </Panel>

      <Panel className="mt-6" title="Export your data" description="Spreadsheet files you can open in Excel or Google Sheets">
        <ul className="divide-y divide-border/60">
          {exports.map((e) => (
            <li key={e.title} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="font-medium">{e.title}</p>
                <p className="text-xs text-muted-foreground">{e.about}</p>
              </div>
              <Button
                variant="outline"
                disabled={e.count === 0}
                onClick={() => {
                  downloadText(e.file, toCsv(e.rows()), "text/csv");
                  toast.success(`${e.title} exported`);
                }}
              >
                <Download /> Download
              </Button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-6" title="Saved data in this browser" bodyClassName="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-muted-foreground">Your profile, orders, new accounts, reward requests, lesson progress and other choices are saved in this browser. Resetting puts everything back to the starting sample data and signs you out.</p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="text-danger hover:text-danger">
              <RotateCcw /> Reset saved data
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-border bg-surface">
            <AlertDialogHeader>
              <AlertDialogTitle>Reset everything saved in this browser?</AlertDialogTitle>
              <AlertDialogDescription>Your profile, picture, orders, added accounts, reward requests, signed contracts and progress will be removed. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my data</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  clearSavedData();
                  window.location.assign("/login");
                }}
              >
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Panel>
      <Note className="mt-6">Nothing on this page leaves your device: exports are built in the browser.</Note>
    </>
  );
}
