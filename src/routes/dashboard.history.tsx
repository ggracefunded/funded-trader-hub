import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";

import { tradeColumns } from "@/components/dashboard/parts";
import { DataTable } from "@/components/shared/DataTable";
import { PageHeader, Panel, Pnl } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tradesForAccount } from "@/data/trades";
import { signedUsd } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/history")({
  validateSearch: z.object({
    q: z.string().optional().catch(undefined),
    account: z.string().optional().catch(undefined),
    side: z.string().optional().catch(undefined),
    result: z.string().optional().catch(undefined),
  }),
  head: () => pageHead("Trading history", "Search, sort and filter every closed trade on your accounts."),
  component: HistoryPage,
});

function HistoryPage() {
  const accounts = useMyAccounts();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });

  const all = useMemo(() => accounts.flatMap((a) => tradesForAccount(a)), [accounts]);
  const rows = useMemo(() => {
    const term = (search.q ?? "").trim().toLowerCase();
    return all.filter(
      (t) =>
        (!search.account || t.accountId === search.account) &&
        (!search.side || t.direction === search.side) &&
        (!search.result || (search.result === "win" ? t.pnl > 0 : t.pnl <= 0)) &&
        (!term || t.symbol.toLowerCase().includes(term) || t.id.toLowerCase().includes(term)),
    );
  }, [all, search]);

  const net = rows.reduce((s, t) => s + t.pnl, 0);
  const number = (id: string) => accounts.find((a) => a.id === id)?.number ?? id;
  const filtered = Boolean(search.q || search.account || search.side || search.result);
  const any = "all";

  return (
    <>
      <PageHeader title="Trading history" description="Every closed trade across your accounts." />
      <Panel
        bodyClassName="p-0"
        title={
          <span>
            {rows.length} trades · net <Pnl value={net}>{signedUsd(net)}</Pnl>
          </span>
        }
      >
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_200px_150px_150px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search by symbol" placeholder="Search by symbol" className="pl-9" value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} />
          </div>
          <Select value={search.account ?? any} onValueChange={(v) => set({ account: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Account"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All accounts</SelectItem>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.number}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={search.side ?? any} onValueChange={(v) => set({ side: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Side"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>Buy and sell</SelectItem>
              <SelectItem value="buy">Buy only</SelectItem>
              <SelectItem value="sell">Sell only</SelectItem>
            </SelectContent>
          </Select>
          <Select value={search.result ?? any} onValueChange={(v) => set({ result: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Result"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All results</SelectItem>
              <SelectItem value="win">Winning</SelectItem>
              <SelectItem value="loss">Losing</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" disabled={!filtered} onClick={() => navigate({ to: ".", search: {}, replace: true, resetScroll: false })}>
            Clear
          </Button>
        </div>
        <DataTable
          key={JSON.stringify(search)}
          caption="Closed trades"
          columns={tradeColumns({ accountNumber: number })}
          rows={rows}
          rowKey={(t) => t.id}
          pageSize={12}
          initialSort={{ key: "closed", dir: "desc" }}
          emptyTitle="No trades match these filters"
          emptyDescription="Change or clear the filters to see more trades."
        />
      </Panel>
    </>
  );
}
