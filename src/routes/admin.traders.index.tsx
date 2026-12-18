import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader, Panel, Pill, traderTone } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { traders } from "@/data/traders";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import type { Trader } from "@/types";

export const Route = createFileRoute("/admin/traders/")({
  validateSearch: z.object({ q: z.string().optional().catch(undefined), status: z.string().optional().catch(undefined), country: z.string().optional().catch(undefined) }),
  head: () => pageHead("Traders", "Search and filter registered traders (sample data)."),
  component: Traders,
});

const countries = [...new Set(traders.map((t) => t.country))].sort();

function Traders() {
  const { accounts } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const any = "all";

  const rows = useMemo(() => {
    const term = (search.q ?? "").trim().toLowerCase();
    return traders.filter((t) => (!search.status || t.status === search.status) && (!search.country || t.country === search.country) && (!term || `${t.name} ${t.email} ${t.id}`.toLowerCase().includes(term)));
  }, [search]);

  const columns: Column<Trader>[] = [
    { key: "name", header: "Trader", cell: (t) => <Link to="/admin/traders/$traderId" params={{ traderId: t.id }} className="font-medium underline-offset-4 hover:underline">{t.name}</Link>, sortValue: (t) => t.name },
    { key: "email", header: "Email", cell: (t) => <span className="text-muted-foreground">{t.email}</span> },
    { key: "country", header: "Country", cell: (t) => t.country, sortValue: (t) => t.country },
    { key: "accounts", header: "Accounts", align: "right", cell: (t) => <span className="tabular">{accounts.filter((a) => a.traderId === t.id).length}</span>, sortValue: (t) => accounts.filter((a) => a.traderId === t.id).length },
    { key: "joined", header: "Joined", cell: (t) => <span className="tabular text-muted-foreground">{fmtDate(t.joinedAt)}</span>, sortValue: (t) => Date.parse(t.joinedAt) },
    { key: "status", header: "Status", cell: (t) => <Pill tone={traderTone[t.status]} className="capitalize">{t.status}</Pill> },
  ];

  return (
    <>
      <PageHeader title="Traders" description={`${rows.length} of ${traders.length} traders`} />
      <Panel bodyClassName="p-0">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_170px_190px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search traders" placeholder="Search name, email or ID" className="pl-9" value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} />
          </div>
          <Select value={search.status ?? any} onValueChange={(v) => set({ status: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
          <Select value={search.country ?? any} onValueChange={(v) => set({ country: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Country"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All countries</SelectItem>
              {countries.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" disabled={!search.q && !search.status && !search.country} onClick={() => navigate({ to: ".", search: {}, replace: true, resetScroll: false })}>
            Clear
          </Button>
        </div>
        <DataTable key={JSON.stringify(search)} caption="Traders" columns={columns} rows={rows} rowKey={(t) => t.id} pageSize={12} initialSort={{ key: "joined", dir: "desc" }} emptyTitle="No traders match these filters" emptyDescription="Change or clear the filters." />
      </Panel>
    </>
  );
}
