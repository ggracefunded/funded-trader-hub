import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader, Panel, PayoutStatusBadge } from "@/components/shared/ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { traderById } from "@/data/traders";
import { fmtDate, usd } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import type { Payout, PayoutStatus } from "@/types";

export const Route = createFileRoute("/admin/payouts")({
  validateSearch: z.object({ status: z.string().optional().catch(undefined) }),
  head: () => pageHead("Payouts", "Review, approve and reject reward requests (sample data)."),
  component: AdminPayouts,
});

const tabs: PayoutStatus[] = ["pending", "approved", "completed", "rejected"];

function AdminPayouts() {
  const { payouts, accounts, setPayoutStatus } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const status = tabs.find((t) => t === search.status) ?? "pending";
  const rows = payouts.filter((p) => p.status === status);
  const act = (p: Payout, next: PayoutStatus) => {
    setPayoutStatus(p.id, next);
    toast.success(`${p.id} marked as ${next} (demo — no money moved)`);
  };

  const columns: Column<Payout>[] = [
    { key: "id", header: "Request", cell: (p) => <span className="font-medium">{p.id}</span> },
    { key: "trader", header: "Trader", cell: (p) => <Link to="/admin/traders/$traderId" params={{ traderId: p.traderId }} className="underline-offset-4 hover:underline">{traderById(p.traderId)?.name ?? p.traderId}</Link> },
    { key: "account", header: "Account", cell: (p) => accounts.find((a) => a.id === p.accountId)?.number ?? p.accountId.replace("acc-", "GG-") },
    { key: "method", header: "Method", cell: (p) => p.method },
    { key: "requested", header: "Requested", cell: (p) => <span className="tabular text-muted-foreground">{fmtDate(p.requestedAt)}</span>, sortValue: (p) => Date.parse(p.requestedAt) },
    { key: "amount", header: "Amount", align: "right", cell: (p) => <span className="tabular font-medium">{usd(p.amount)}</span>, sortValue: (p) => p.amount },
    { key: "status", header: "Status", cell: (p) => <PayoutStatusBadge status={p.status} /> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (p) =>
        p.status === "pending" ? (
          <span className="inline-flex gap-2">
            <Button size="sm" variant="success" onClick={() => act(p, "approved")}>Approve</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline">Reject</Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-border bg-surface">
                <AlertDialogHeader>
                  <AlertDialogTitle>Reject {p.id}?</AlertDialogTitle>
                  <AlertDialogDescription>The {usd(p.amount)} request from {traderById(p.traderId)?.name ?? "this trader"} will be marked as rejected.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep pending</AlertDialogCancel>
                  <AlertDialogAction onClick={() => act(p, "rejected")}>Reject request</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </span>
        ) : p.status === "approved" ? (
          <Button size="sm" onClick={() => act(p, "completed")}>Mark completed</Button>
        ) : (
          <span className="text-xs text-muted-foreground">{p.processedAt ? `Processed ${fmtDate(p.processedAt)}` : "—"}</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Payouts" description="Reward requests from funded accounts. Illustrative records only." />
      <div role="tablist" aria-label="Payout status" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === status} onClick={() => navigate({ to: ".", search: { status: t }, replace: true, resetScroll: false })} className={cn("rounded-md border px-3.5 py-1.5 text-sm capitalize transition-colors", t === status ? "border-orange/60 bg-orange/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground")}>
            {t} <span className="tabular ml-1 text-xs text-muted-foreground">{payouts.filter((p) => p.status === t).length}</span>
          </button>
        ))}
      </div>
      <Panel bodyClassName="p-0">
        <DataTable key={status} caption={`${status} payouts`} columns={columns} rows={rows} rowKey={(p) => p.id} initialSort={{ key: "requested", dir: "desc" }} emptyTitle={`No ${status} requests`} emptyDescription="Requests with this status will appear here." />
      </Panel>
    </>
  );
}
