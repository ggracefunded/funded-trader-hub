import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { AccountStatusBadge, PageHeader, Panel, Pnl } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { traderById } from "@/data/traders";
import { signedUsd, sizeLabel, usd } from "@/lib/format";
import { getPlan, stageLabels, statusLabels } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import type { AccountStatus, TradingAccount } from "@/types";

export const Route = createFileRoute("/admin/accounts")({
  validateSearch: z.object({ q: z.string().optional().catch(undefined), status: z.string().optional().catch(undefined) }),
  head: () => pageHead("Accounts", "All accounts with status controls (sample data)."),
  component: AdminAccounts,
});

const statuses = Object.keys(statusLabels) as AccountStatus[];

function AdminAccounts() {
  const { config, accounts, setAccountStatus } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const any = "all";
  const name = (a: TradingAccount) => traderById(a.traderId)?.name ?? a.traderId;

  const rows = useMemo(() => {
    const term = (search.q ?? "").trim().toLowerCase();
    return accounts.filter((a) => (!search.status || a.status === search.status) && (!term || `${a.number} ${traderById(a.traderId)?.name ?? ""}`.toLowerCase().includes(term)));
  }, [accounts, search]);

  const columns: Column<TradingAccount>[] = [
    { key: "number", header: "Account", cell: (a) => <span className="font-medium">{a.number}</span>, sortValue: (a) => a.number },
    { key: "trader", header: "Trader", cell: (a) => <Link to="/admin/traders/$traderId" params={{ traderId: a.traderId }} className="underline-offset-4 hover:underline">{name(a)}</Link>, sortValue: name },
    { key: "plan", header: "Plan", cell: (a) => `${getPlan(config, a.planId).name} ${sizeLabel(a.size)}` },
    { key: "stage", header: "Stage", cell: (a) => stageLabels[a.stage] },
    { key: "balance", header: "Balance", align: "right", cell: (a) => <span className="tabular">{usd(a.balance)}</span>, sortValue: (a) => a.balance },
    { key: "pnl", header: "P/L", align: "right", cell: (a) => <Pnl value={a.equity - a.size}>{signedUsd(a.equity - a.size)}</Pnl>, sortValue: (a) => a.equity - a.size },
    { key: "status", header: "Status", cell: (a) => <AccountStatusBadge status={a.status} /> },
    {
      key: "change",
      header: "Change status",
      cell: (a) => (
        <Select
          value={a.status}
          onValueChange={(v) => {
            setAccountStatus(a.id, v as AccountStatus);
            toast.success(`${a.number} set to ${statusLabels[v as AccountStatus]}`);
          }}
        >
          <SelectTrigger aria-label={`Change status of ${a.number}`} className="h-8 w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Accounts" description={`${rows.length} of ${accounts.length} accounts. Status changes apply to this demo session only.`} />
      <Panel bodyClassName="p-0">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-[minmax(0,1fr)_200px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search accounts" placeholder="Search account number or trader" className="pl-9" value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} />
          </div>
          <Select value={search.status ?? any} onValueChange={(v) => set({ status: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Status filter"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All statuses</SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" disabled={!search.q && !search.status} onClick={() => navigate({ to: ".", search: {}, replace: true, resetScroll: false })}>
            Clear
          </Button>
        </div>
        <DataTable key={JSON.stringify(search)} caption="Accounts" columns={columns} rows={rows} rowKey={(a) => a.id} pageSize={12} emptyTitle="No accounts match these filters" emptyDescription="Change or clear the filters." />
      </Panel>
    </>
  );
}
