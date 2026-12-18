import { createFileRoute, Link } from "@tanstack/react-router";
import { Banknote, LifeBuoy, Users, WalletCards } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Note, PageHeader, Panel, PayoutStatusBadge, StatCard, TicketStatusBadge } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { revenueSeries } from "@/data/admin";
import { traderById, traders } from "@/data/traders";
import { fmtDate, fmtDateTime, usd } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Admin overview", "Key figures, revenue and recent activity (sample data)."),
  component: AdminOverview,
});

function AdminOverview() {
  const { accounts, payouts, tickets } = useAppState();
  const count = (s: string) => accounts.filter((a) => a.status === s).length;
  const pending = payouts.filter((p) => p.status === "pending");
  const open = tickets.filter((t) => t.status === "open");
  const recent = [...traders].sort((a, b) => Date.parse(b.joinedAt) - Date.parse(a.joinedAt)).slice(0, 6);
  const activity = [
    ...payouts.map((p) => ({ at: p.processedAt ?? p.requestedAt, node: <>Payout {p.id} · {usd(p.amount)} <PayoutStatusBadge status={p.status} /></> })),
    ...tickets.map((t) => ({ at: t.messages.at(-1)?.at ?? t.createdAt, node: <>Ticket {t.id} · {t.subject} <TicketStatusBadge status={t.status} /></> })),
  ]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 7);

  return (
    <>
      <PageHeader title="Operations overview" description="Sample figures for the demo console." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Traders" value={traders.length} hint={`${traders.filter((t) => t.status === "active").length} active`} icon={Users} />
        <StatCard label="Accounts" value={accounts.length} hint={`${count("active")} active · ${count("funded")} funded · ${count("breached")} breached`} icon={WalletCards} />
        <StatCard label="Payouts awaiting review" value={pending.length} hint={usd(pending.reduce((s, p) => s + p.amount, 0))} icon={Banknote} />
        <StatCard label="Open tickets" value={open.length} hint={`${open.filter((t) => t.priority === "high").length} high priority`} icon={LifeBuoy} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Challenge fee revenue" description="Monthly, USD — sample figures">
          <div className="h-64 w-full" role="img" aria-label="Bar chart of sample monthly revenue, July to December">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSeries} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis width={48} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `$${v / 1000}k`} />
                <Tooltip cursor={{ fill: "var(--surface-2)" }} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v) => [usd(Number(v), 0), "Revenue"]} />
                <Bar dataKey="revenue" fill="var(--orange)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Recent registrations" action={<Button asChild variant="outline" size="sm"><Link to="/admin/traders">All traders</Link></Button>}>
          <ul className="divide-y divide-border text-sm">
            {recent.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <Link to="/admin/traders/$traderId" params={{ traderId: t.id }} className="min-w-0 truncate font-medium underline-offset-4 hover:underline">
                  {t.name}
                </Link>
                <span className="shrink-0 text-xs text-muted-foreground">{t.country} · {fmtDate(t.joinedAt)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="mt-5" title="Recent activity">
        <ul className="divide-y divide-border text-sm">
          {activity.map((a, i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
              <span className="flex flex-wrap items-center gap-2">{a.node}</span>
              <span className="tabular text-xs text-muted-foreground">{fmtDateTime(a.at)}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Note className="mt-5">Everything in this console is fictional sample data. {traderById("trd-1001")?.name} is the demo trader.</Note>
    </>
  );
}
