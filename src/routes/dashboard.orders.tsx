import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, ReceiptText } from "lucide-react";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { EmptyState, PageHeader, Panel, Pill, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fmtDateTime, sizeLabel, usd } from "@/lib/format";
import { downloadText } from "@/lib/image";
import { getModel, getPlan } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { ChallengeConfig, Order } from "@/types";

export const Route = createFileRoute("/dashboard/orders")({
  head: () => pageHead("Order History", "Every challenge you have ordered, with the discount applied and a receipt for each."),
  component: Orders,
});

const item = (config: ChallengeConfig, o: Order) => `${o.quantity > 1 ? `${o.quantity} × ` : ""}${getPlan(config, o.planId).name} ${sizeLabel(o.size)} ${getModel(config, o.modelId).name}`;

function lines(config: ChallengeConfig, o: Order): [string, string][] {
  return [
    ["Order", o.id],
    ["Placed", `${fmtDateTime(o.placedAt)} UTC`],
    ["Item", item(config, o)],
    ["Trading accounts", o.accountNumbers.join(", ")],
    ["Subtotal", usd(o.listTotal)],
    ...(o.discount > 0 ? ([[`Discount (${o.promoCode ?? "code"})`, `−${usd(o.discount)}`]] as [string, string][]) : []),
    ["Order total", usd(o.total)],
    ["Payment option", o.payLater ? "Pay Later" : "Paid in full"],
    ["Paid at checkout", usd(o.paidNow)],
    ...(o.payLater ? ([["Due after passing", usd(o.dueLater)]] as [string, string][]) : []),
  ];
}

function Orders() {
  const { config } = useAppState();
  const { data } = useTrader();
  const [open, setOpen] = useState<Order | null>(null);
  const orders = data.orders;

  const receipt = (o: Order) => downloadText(`ggfunded-receipt-${o.id.toLowerCase()}.txt`, ["GGFUNDED — ORDER RECEIPT", "", ...lines(config, o).map(([k, v]) => `${k.padEnd(22)}${v}`), "", "Demo order. No payment was taken."].join("\r\n"));

  const columns: Column<Order>[] = [
    { key: "id", header: "Order", cell: (o) => <span className="font-medium">{o.id}</span> },
    { key: "placed", header: "Placed", cell: (o) => <span className="tabular text-muted-foreground">{fmtDateTime(o.placedAt)}</span>, sortValue: (o) => Date.parse(o.placedAt) },
    { key: "item", header: "Item", cell: (o) => item(config, o) },
    { key: "code", header: "Discount", cell: (o) => (o.promoCode ? <Pill tone="green">{o.promoCode} · −{usd(o.discount)}</Pill> : <span className="text-muted-foreground">—</span>) },
    { key: "pay", header: "Payment", cell: (o) => <Pill tone={o.payLater ? "amber" : "blue"}>{o.payLater ? "Pay Later" : "Paid in full"}</Pill> },
    { key: "total", header: "Total", align: "right", cell: (o) => <span className="tabular font-semibold">{usd(o.total)}</span>, sortValue: (o) => o.total },
    { key: "open", header: "", align: "right", cell: (o) => <Button variant="outline" size="sm" onClick={() => setOpen(o)}>Receipt</Button> },
  ];

  return (
    <>
      <PageHeader title="Order History" description="Every challenge you have ordered, with a receipt for each." actions={<Button asChild variant="cta"><Link to="/checkout">New Challenge</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Orders" value={orders.length} hint={`${orders.reduce((s, o) => s + o.quantity, 0)} accounts`} icon={ReceiptText} />
        <StatCard label="Order value" value={usd(orders.reduce((s, o) => s + o.total, 0))} />
        <StatCard label="Saved with discount codes" value={usd(orders.reduce((s, o) => s + o.discount, 0))} tone="green" />
      </div>
      <Panel className="mt-6" bodyClassName="p-0">
        {orders.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No orders yet" description="Your first challenge order will appear here." action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
        ) : (
          <DataTable caption="Orders" columns={columns} rows={orders} rowKey={(o) => o.id} pageSize={10} initialSort={{ key: "placed", dir: "desc" }} emptyTitle="No orders" />
        )}
      </Panel>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="border-border bg-surface">
          <DialogHeader>
            <DialogTitle>Receipt {open?.id}</DialogTitle>
            <DialogDescription>Demo order. No payment was taken.</DialogDescription>
          </DialogHeader>
          {open && (
            <>
              <dl className="divide-y divide-border/60 text-sm">
                {lines(config, open).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="tabular text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <Button className="justify-self-end" onClick={() => receipt(open)}>
                <Download /> Download receipt
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
