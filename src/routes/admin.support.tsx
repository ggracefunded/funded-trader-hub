import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader, Panel, Pill, PriorityBadge, TicketStatusBadge } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { supportCategories } from "@/data/tickets";
import { traderById } from "@/data/traders";
import { fmtDateTime } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import type { Ticket, TicketStatus } from "@/types";

export const Route = createFileRoute("/admin/support")({
  validateSearch: z.object({ ticket: z.string().optional().catch(undefined), status: z.string().optional().catch(undefined), category: z.string().optional().catch(undefined) }),
  head: () => pageHead("Support tickets", "Support ticket queue with replies and status (sample data)."),
  component: Support,
});

const statuses: TicketStatus[] = ["open", "pending", "resolved"];
const rank = { high: 3, medium: 2, low: 1 } as const;

function Support() {
  const { tickets, setTicketStatus, replyToTicket } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const any = "all";

  const rows = tickets.filter((t) => (!search.status || t.status === search.status) && (!search.category || t.category === search.category));
  const current = tickets.find((t) => t.id === search.ticket) ?? null;
  const open = (id: string | undefined) => {
    setReply("");
    setError(null);
    set({ ticket: id });
  };

  const columns: Column<Ticket>[] = [
    { key: "id", header: "Ticket", cell: (t) => <span className="font-medium">{t.id}</span> },
    { key: "subject", header: "Subject", cell: (t) => <span className="block max-w-72 truncate">{t.subject}</span> },
    { key: "trader", header: "Trader", cell: (t) => traderById(t.traderId)?.name ?? t.traderId },
    { key: "category", header: "Category", cell: (t) => <Pill>{t.category}</Pill> },
    { key: "priority", header: "Priority", cell: (t) => <PriorityBadge priority={t.priority} />, sortValue: (t) => rank[t.priority] },
    { key: "status", header: "Status", cell: (t) => <TicketStatusBadge status={t.status} /> },
    { key: "created", header: "Opened", cell: (t) => <span className="tabular text-muted-foreground">{fmtDateTime(t.createdAt)}</span>, sortValue: (t) => Date.parse(t.createdAt) },
  ];

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!current) return;
    const text = reply.trim();
    if (text.length < 2) return setError("Write a reply before sending");
    if (text.length > 2000) return setError("Reply is too long (2,000 characters maximum)");
    replyToTicket(current.id, text);
    setReply("");
    setError(null);
    toast.success("Reply added (demo — nothing was emailed)");
  };

  return (
    <>
      <PageHeader title="Support tickets" description={`${tickets.filter((t) => t.status === "open").length} open · ${tickets.length} total. Select a ticket to read and reply.`} />
      <Panel bodyClassName="p-0">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-[200px_240px]">
          <Select value={search.status ?? any} onValueChange={(v) => set({ status: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All statuses</SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={search.category ?? any} onValueChange={(v) => set({ category: v === any ? undefined : v })}>
            <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={any}>All categories</SelectItem>
              {supportCategories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DataTable key={`${search.status}-${search.category}`} caption="Support tickets" columns={columns} rows={rows} rowKey={(t) => t.id} onRowClick={(t) => open(t.id)} initialSort={{ key: "created", dir: "desc" }} emptyTitle="No tickets match these filters" />
      </Panel>

      <Sheet open={current !== null} onOpenChange={(o) => !o && open(undefined)}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 border-border bg-surface p-0 sm:max-w-lg">
          {current && (
            <>
              <SheetHeader className="border-b border-border p-5 text-left">
                <SheetTitle>{current.subject}</SheetTitle>
                <SheetDescription>
                  {current.id} · {traderById(current.traderId)?.name ?? current.traderId} · {current.category}
                </SheetDescription>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <PriorityBadge priority={current.priority} />
                  <Select value={current.status} onValueChange={(v) => { setTicketStatus(current.id, v as TicketStatus); toast.success(`${current.id} marked as ${v}`); }}>
                    <SelectTrigger aria-label="Ticket status" className="h-8 w-36 capitalize"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </SheetHeader>
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {current.messages.map((m, i) => (
                  <div key={i} className={cn("max-w-[88%] rounded-lg border px-4 py-3 text-sm", m.from === "support" ? "ml-auto border-orange/30 bg-orange/10" : "border-border bg-background/60")}>
                    <p className="text-xs font-medium text-muted-foreground">
                      {m.from === "support" ? "Support" : (traderById(current.traderId)?.name ?? "Trader")} · {fmtDateTime(m.at)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={send} noValidate className="space-y-2 border-t border-border p-5">
                <label htmlFor="reply" className="text-sm font-medium">Reply</label>
                <Textarea id="reply" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} aria-invalid={Boolean(error)} placeholder="Write a reply to the trader" />
                {error && <p role="alert" className="text-xs text-danger">{error}</p>}
                <div className="flex justify-end">
                  <Button type="submit">Send reply</Button>
                </div>
              </form>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
