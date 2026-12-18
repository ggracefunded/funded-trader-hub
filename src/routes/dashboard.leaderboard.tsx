import { createFileRoute } from "@tanstack/react-router";
import { Medal, Trophy } from "lucide-react";
import { z } from "zod";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { EmptyState, Note, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { pct, signedUsd, sizeLabel } from "@/lib/format";
import { publicName } from "@/lib/public-name";
import { pageHead } from "@/lib/seo";
import { leaderboard, type LeaderRow } from "@/lib/trader";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/leaderboard")({
  validateSearch: z.object({ view: z.string().optional().catch(undefined) }),
  head: () => pageHead("Leaderboard", "Traders ranked by percentage gain on their best standing account."),
  component: Leaderboard,
});

const views = [
  { id: "all", label: "All accounts" },
  { id: "challenge", label: "Challenges" },
  { id: "funded", label: "Funded" },
] as const;

function Leaderboard() {
  const { accounts, session } = useAppState();
  const { data } = useTrader();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const view = views.find((v) => v.id === search.view)?.id ?? "all";
  const me = publicName(data.profile, session?.name ?? "Trader");
  const pool = accounts.filter((a) => (view === "all" ? true : view === "funded" ? a.status === "funded" : a.status !== "funded"));
  const rows = leaderboard(pool, me);
  const rankOf = (r: LeaderRow) => rows.indexOf(r) + 1;
  const mine = rows.find((r) => r.me);

  const columns: Column<LeaderRow>[] = [
    { key: "rank", header: "Rank", cell: (r) => <span className="tabular font-display font-bold text-muted-foreground">#{rankOf(r)}</span>, sortValue: (r) => rankOf(r) },
    {
      key: "trader",
      header: "Trader",
      cell: (r) => (
        <span className="font-medium">
          {r.name} {r.me && <Pill tone="orange" className="ml-1">You</Pill>}
        </span>
      ),
    },
    { key: "country", header: "Country", cell: (r) => <span className="text-muted-foreground">{r.me ? data.profile.country || r.country : r.country}</span> },
    { key: "account", header: "Account", cell: (r) => <span className="text-muted-foreground">{sizeLabel(r.size)} · {r.funded ? "Funded" : "Challenge"}</span> },
    { key: "profit", header: "Profit", align: "right", cell: (r) => <span className="tabular text-success">{signedUsd(r.profit)}</span>, sortValue: (r) => r.profit },
    { key: "gain", header: "Gain", align: "right", cell: (r) => <span className="tabular font-semibold">{pct(r.gainPct)}</span>, sortValue: (r) => r.gainPct },
  ];

  return (
    <>
      <PageHeader title="Leaderboard" description="Traders ranked by percentage gain on their best standing account. Breached and closed accounts do not rank." />
      <div role="tablist" aria-label="Account type" className="mb-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-surface p-1">
        {views.map((v) => (
          <button key={v.id} type="button" role="tab" aria-selected={v.id === view} onClick={() => navigate({ to: ".", search: v.id === "all" ? {} : { view: v.id }, replace: true, resetScroll: false })} className={cn("whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors", v.id === view ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {v.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <Panel>
          <EmptyState icon={Trophy} title="No ranked accounts" description="Accounts in profit appear here." />
        </Panel>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {rows.slice(0, 3).map((r, i) => (
              <div key={r.traderId} className={cn("rounded-xl border bg-surface p-5 shadow-card", i === 0 ? "border-orange/60" : "border-border", r.me && "bg-orange/10")}>
                <div className="flex items-center justify-between">
                  <Medal className={cn("size-7", i === 0 ? "text-orange" : i === 1 ? "text-foreground" : "text-warning")} />
                  <span className="tabular font-display text-2xl font-extrabold text-muted-foreground">#{i + 1}</span>
                </div>
                <p className="mt-3 truncate font-display text-lg font-semibold">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.country} · {sizeLabel(r.size)} {r.funded ? "funded" : "challenge"}</p>
                <p className="tabular mt-3 font-display text-3xl font-extrabold text-success">+{pct(r.gainPct)}</p>
              </div>
            ))}
          </div>
          {mine && (
            <p className="mt-4 rounded-lg border border-orange/40 bg-orange/10 px-4 py-3 text-sm">
              You are <strong>#{rankOf(mine)}</strong> of {rows.length} as <strong>{mine.name}</strong>, with {pct(mine.gainPct)} on {mine.accountNumber}. Change how your name appears from your profile.
            </p>
          )}
          <Panel className="mt-6" bodyClassName="p-0">
            <DataTable caption="Leaderboard" columns={columns} rows={rows} rowKey={(r) => r.traderId} pageSize={10} emptyTitle="No ranked accounts" />
          </Panel>
        </>
      )}
      <Note className="mt-6">Other traders on this board are sample entries. Names are shown as each trader's public name.</Note>
    </>
  );
}
