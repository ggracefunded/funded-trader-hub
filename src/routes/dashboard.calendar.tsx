import { createFileRoute } from "@tanstack/react-router";
import { CalendarX } from "lucide-react";
import { z } from "zod";

import { EmptyState, Note, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { MOCK_NOW } from "@/config/brand";
import { calendarEvents } from "@/data/dashboard";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/calendar")({
  validateSearch: z.object({ cur: z.string().optional().catch(undefined), impact: z.string().optional().catch(undefined) }),
  head: () => pageHead("Economic Calendar", "Rate decisions, inflation and jobs releases for the week, filtered by currency and impact."),
  component: Calendar,
});

const currencies = ["USD", "EUR", "GBP", "JPY", "AUD"] as const;
const impacts = [
  ["high", "High", "red"],
  ["medium", "Medium", "amber"],
  ["low", "Low", "neutral"],
] as const;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const chip = (on: boolean) => cn("whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", on ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:text-foreground");

function Calendar() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<typeof search>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const events = calendarEvents.filter((e) => (!search.cur || e.currency === search.cur) && (!search.impact || e.impact === search.impact));
  const days = [...new Set(events.map((e) => e.at.slice(0, 10)))];
  const today = MOCK_NOW.slice(0, 10);

  return (
    <>
      <PageHeader title="Economic Calendar" description="Scheduled releases that move the markets you trade. Times are UTC. News trading is allowed on every account." />
      <div className="mb-5 grid gap-3 lg:grid-cols-2">
        <div role="group" aria-label="Currency" className="flex gap-1.5 overflow-x-auto">
          <button type="button" aria-pressed={!search.cur} onClick={() => set({ cur: undefined })} className={chip(!search.cur)}>All currencies</button>
          {currencies.map((c) => (
            <button key={c} type="button" aria-pressed={search.cur === c} onClick={() => set({ cur: c })} className={chip(search.cur === c)}>{c}</button>
          ))}
        </div>
        <div role="group" aria-label="Impact" className="flex gap-1.5 overflow-x-auto lg:justify-end">
          <button type="button" aria-pressed={!search.impact} onClick={() => set({ impact: undefined })} className={chip(!search.impact)}>Any impact</button>
          {impacts.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={search.impact === id} onClick={() => set({ impact: id })} className={chip(search.impact === id)}>{label}</button>
          ))}
        </div>
      </div>

      {days.length === 0 ? (
        <Panel>
          <EmptyState icon={CalendarX} title="No releases match these filters" action={<Button variant="outline" onClick={() => navigate({ to: ".", search: {}, replace: true, resetScroll: false })}>Clear filters</Button>} />
        </Panel>
      ) : (
        <div className="space-y-5">
          {days.map((day) => (
            <Panel
              key={day}
              bodyClassName="overflow-x-auto p-0"
              title={
                <span className="flex items-center gap-2">
                  {WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()]}, {fmtDate(`${day}T00:00:00Z`)}
                  {day === today && <Pill tone="orange">Today</Pill>}
                </span>
              }
            >
              <table className="w-full min-w-[560px] text-sm">
                <caption className="sr-only">Releases on {fmtDate(`${day}T00:00:00Z`)}</caption>
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th scope="col" className="w-20 px-5 py-2.5 font-medium">Time</th>
                    <th scope="col" className="w-20 px-3 py-2.5 font-medium">Currency</th>
                    <th scope="col" className="w-24 px-3 py-2.5 font-medium">Impact</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Release</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">Forecast</th>
                    <th scope="col" className="px-5 py-2.5 text-right font-medium">Previous</th>
                  </tr>
                </thead>
                <tbody>
                  {events.filter((e) => e.at.startsWith(day)).map((e) => {
                    const impact = impacts.find(([id]) => id === e.impact) ?? impacts[2];
                    const past = e.at < MOCK_NOW;
                    return (
                      <tr key={e.id} className={cn("border-b border-border/60 last:border-0", past && "text-muted-foreground")}>
                        <td className="tabular px-5 py-3">{e.at.slice(11, 16)}</td>
                        <td className="px-3 py-3 font-semibold">{e.currency}</td>
                        <td className="px-3 py-3"><Pill tone={impact[2]}>{impact[1]}</Pill></td>
                        <th scope="row" className="px-3 py-3 text-left font-medium">{e.title}</th>
                        <td className="tabular px-3 py-3 text-right">{e.forecast}</td>
                        <td className="tabular px-5 py-3 text-right">{e.previous}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Panel>
          ))}
        </div>
      )}
      <Note className="mt-6">Sample schedule with sample figures, not a live data feed. Check release times with your news source before trading around them.</Note>
    </>
  );
}
