import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, WalletCards } from "lucide-react";

import { AccountStatusBadge, EmptyState, Meter, PageHeader, Panel, Pill, Pnl } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { fmtDate, pct, signedUsd, sizeLabel, usd } from "@/lib/format";
import { accountObjectives, getPlan, stageLabels } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/accounts/")({
  head: () => pageHead("My accounts", "All of your GGFUNDED trading accounts and their status."),
  component: Accounts,
});

function Accounts() {
  const { config } = useAppState();
  const accounts = useMyAccounts();
  return (
    <>
      <PageHeader title="My accounts" description="Every accounts you hold, with its stage and status." actions={<Button asChild variant="cta"><Link to="/checkout">New challenge</Link></Button>} />
      {accounts.length === 0 ? (
        <Panel>
          <EmptyState icon={WalletCards} title="No accounts yet" description="Start a challenge to open your first account." />
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {accounts.map((a) => {
            const o = accountObjectives(config, a);
            return (
              <article key={a.id} className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold">{a.number}</h2>
                    <p className="text-sm text-muted-foreground">
                      {getPlan(config, a.planId).name} {sizeLabel(a.size)} · {stageLabels[a.stage]}
                    </p>
                  </div>
                  <AccountStatusBadge status={a.status} />
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Balance</dt>
                    <dd className="tabular mt-0.5 font-medium">{usd(a.balance)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Profit / loss</dt>
                    <dd className="mt-0.5 font-medium">
                      <Pnl value={o.totalPnl}>{signedUsd(o.totalPnl)} ({pct(o.totalPnlPct)})</Pnl>
                    </dd>
                  </div>
                </dl>
                <div className="mt-5 flex-1">
                  {o.profit ? (
                    <>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Target {o.profit.targetPct}%</span>
                        <span className="tabular">{Math.round(o.profit.progress)}%</span>
                      </div>
                      <Meter value={o.profit.progress} label="Profit target progress" className="mt-1.5" />
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">Funded stage — no profit target.</p>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    Opened {fmtDate(a.createdAt)}
                    {a.payLater && <Pill tone="orange">Pay Later</Pill>}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/dashboard/accounts/$accountId" params={{ accountId: a.id }}>
                      Details <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
