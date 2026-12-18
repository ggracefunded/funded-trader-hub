import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { z } from "zod";

import { FaqList } from "@/components/marketing/FaqList";
import { EmptyState, PageHeader, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { faqCategories, faqItems } from "@/data/faq";
import { pct } from "@/lib/format";
import { allowed, modelTargets, timeLimitLabel } from "@/lib/rules";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/rules")({
  validateSearch: z.object({ q: z.string().optional().catch(undefined), cat: z.string().optional().catch(undefined) }),
  head: () => pageHead("Rules & FAQ", "Every trading rule for each challenge type and plan, with answers to common questions."),
  component: Rules,
});

function Rules() {
  const { config } = useAppState();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const r = config.rules;
  const set = (patch: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const items = useMemo(() => {
    const term = (search.q ?? "").trim().toLowerCase();
    return faqItems.filter((f) => (!search.cat || f.category === search.cat) && (!term || f.question.toLowerCase().includes(term) || f.answer.toLowerCase().includes(term)));
  }, [search.q, search.cat]);

  const general: [string, string][] = [
    ["Time limit", timeLimitLabel(config)],
    ["Daily reset", r.dailyReset],
    ["Drawdown measured from", r.drawdownBasis],
    ["Leverage", r.leverage],
    ["News trading", allowed(r.newsTrading)],
    ["Weekend holding", allowed(r.weekendHolding)],
    ["Expert advisors", allowed(r.expertAdvisors)],
    ["Consistency rule", r.consistencyRule],
    ["Profit split", `${r.profitSplitTraderPct}% to you`],
    ["Rewards", `Every ${r.rewardCycleDays} days`],
    ["Reward methods", r.rewardMethods],
    ["Platform", r.platform],
  ];

  return (
    <>
      <PageHeader title="Rules & FAQ" description="Every rule your accounts trade under, in one place." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Profit targets by challenge type" bodyClassName="overflow-x-auto p-0">
          <table className="w-full min-w-[420px] text-sm">
            <caption className="sr-only">Profit targets and minimum days for each challenge type</caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-medium">Type</th>
                <th scope="col" className="px-5 py-3 font-medium">Profit target</th>
                <th scope="col" className="px-5 py-3 font-medium">Minimum trading days</th>
              </tr>
            </thead>
            <tbody>
              {config.models.map((m) => {
                const t = modelTargets(config, m.id);
                return (
                  <tr key={m.id} className="border-b border-border/60 last:border-0">
                    <th scope="row" className="px-5 py-3.5 text-left font-semibold">{m.name}</th>
                    <td className="tabular px-5 py-3.5">{t.length === 0 ? "None, funded from day one" : t.map((x, i) => (t.length > 1 ? `Phase ${i + 1}: ${pct(x, 0)}` : pct(x, 0))).join(" · ")}</td>
                    <td className="tabular px-5 py-3.5">{t.length === 0 ? "None" : `${r.minTradingDays}${t.length > 1 ? " per phase" : ""}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <Panel title="Drawdown limits by plan" bodyClassName="overflow-x-auto p-0">
          <table className="w-full min-w-[420px] text-sm">
            <caption className="sr-only">Daily and maximum drawdown for each plan</caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-medium">Plan</th>
                <th scope="col" className="px-5 py-3 font-medium">Daily drawdown</th>
                <th scope="col" className="px-5 py-3 font-medium">Maximum drawdown</th>
              </tr>
            </thead>
            <tbody>
              {config.plans.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="px-5 py-3.5 text-left font-semibold">{p.name}</th>
                  <td className="tabular px-5 py-3.5">{pct(p.dailyDrawdownPct, 0)}</td>
                  <td className="tabular px-5 py-3.5">{pct(p.maxDrawdownPct, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <Panel className="mt-6" title="Rules on every account">
        <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {general.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <h2 className="mb-4 mt-10 text-xl font-bold">Frequently asked questions</h2>
      <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search questions" placeholder="Search questions" className="pl-9" value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} />
        </div>
        <div role="group" aria-label="Category" className="flex gap-1.5 overflow-x-auto">
          {[undefined, ...faqCategories].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={search.cat === c} onClick={() => set({ cat: c })} className={cn("whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", search.cat === c ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:text-foreground")}>
              {c ?? "All"}
            </button>
          ))}
        </div>
      </div>
      {items.length === 0 ? (
        <Panel>
          <EmptyState icon={SearchX} title="No questions match" description="Try another word or category." action={<Button variant="outline" onClick={() => navigate({ to: ".", search: {}, replace: true, resetScroll: false })}>Clear search</Button>} />
        </Panel>
      ) : (
        <FaqList items={items} />
      )}
      <p className="mt-6 text-sm text-muted-foreground">
        Still unsure? <Link to="/contact" className="font-medium text-primary-soft underline-offset-4 hover:underline">Contact support</Link>.
      </p>
    </>
  );
}
