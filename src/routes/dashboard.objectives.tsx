import { createFileRoute } from "@tanstack/react-router";
import { Target } from "lucide-react";

import { AccountPicker, ObjectiveMeters } from "@/components/dashboard/parts";
import { AccountStatusBadge, EmptyState, PageHeader, Panel } from "@/components/shared/ui";
import { pct, usd } from "@/lib/format";
import { accountObjectives, getPlan, modelTargets, stageLabels, timeLimitLabel } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { accountSearch } from "@/lib/validation";
import { useAppState, useMyAccounts } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/objectives")({
  validateSearch: accountSearch,
  head: () => pageHead("Objectives", "Profit target, drawdown limits and trading-day progress for your accounts."),
  component: Objectives,
});

function Objectives() {
  const { config } = useAppState();
  const accounts = useMyAccounts();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const account = accounts.find((a) => a.id === search.account) ?? accounts[0];

  if (!account) {
    return (
      <Panel>
        <EmptyState icon={Target} title="No objectives to show" description="Objectives appear once you have a trading account." />
      </Panel>
    );
  }
  const plan = getPlan(config, account.planId);
  const o = accountObjectives(config, account);
  const r = config.rules;

  const checks = [
    { label: "Profit target reached", ok: o.profit ? o.profit.progress >= 100 : null },
    { label: "Minimum trading days completed", ok: o.tradingDays.done >= o.tradingDays.required },
    { label: "Daily drawdown limit respected", ok: o.dailyLoss.progress < 100 },
    { label: "Maximum drawdown limit respected", ok: o.maxLoss.progress < 100 && account.status !== "breached" },
  ];

  return (
    <>
      <PageHeader
        title="Objectives"
        description={`${account.number} · ${plan.name} · ${stageLabels[account.stage]}`}
        actions={
          <>
            <AccountStatusBadge status={account.status} />
            <AccountPicker accounts={accounts} value={account.id} config={config} onChange={(id) => navigate({ to: ".", search: { account: id }, replace: true, resetScroll: false })} />
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Progress">
          <ObjectiveMeters config={config} account={account} />
        </Panel>
        <div className="space-y-6">
          <Panel title="Checklist">
            <ul className="space-y-3 text-sm">
              {checks.map((c) => (
                <li key={c.label} className="flex items-center justify-between gap-3">
                  <span>{c.label}</span>
                  <span className={c.ok === null ? "text-muted-foreground" : c.ok ? "font-medium text-success" : "font-medium text-warning"}>{c.ok === null ? "Not applicable" : c.ok ? "Met" : "Not yet"}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Rules for this account">
            <dl className="space-y-3 text-sm">
              {[
                ...modelTargets(config, account.modelId).map((t, i) => [`Phase ${i + 1} target`, `${pct(t, 0)} (${usd((account.size * t) / 100, 0)})`]),
                ["Daily drawdown", `${pct(plan.dailyDrawdownPct, 0)} (${usd(o.dailyLoss.limit, 0)})`],
                ["Maximum drawdown", `${pct(plan.maxDrawdownPct, 0)} (${usd(o.maxLoss.limit, 0)})`],
                ["Minimum trading days", `${r.minTradingDays} per phase`],
                ["Maximum trading period", timeLimitLabel(config)],
                ["Daily reset", r.dailyReset],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="tabular text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
