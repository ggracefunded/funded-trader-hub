import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, PartyPopper } from "lucide-react";
import { toast } from "sonner";

import { Meter, PageHeader, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { tutorialSteps } from "@/data/dashboard";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/tutorial")({
  head: () => pageHead("Tutorial", "Eight steps from setting up your profile to requesting your first reward."),
  component: Tutorial,
});

function Tutorial() {
  const { data, toggle, patch } = useTrader();
  const done = tutorialSteps.filter((s) => data.tutorialDone.includes(s.id));
  const current = tutorialSteps.find((s) => !data.tutorialDone.includes(s.id));
  const all = done.length === tutorialSteps.length;

  return (
    <>
      <PageHeader title="Tutorial" description="Eight steps from setting up your profile to requesting your first reward. Tick each one off as you go." />
      <Panel bodyClassName="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="flex items-center gap-2 font-medium">
              {all && <PartyPopper className="size-4 text-orange" />}
              {all ? "Tutorial complete" : `Step ${done.length + 1} of ${tutorialSteps.length}`}
            </span>
            <span className="tabular text-muted-foreground">{done.length}/{tutorialSteps.length} done</span>
          </div>
          <Meter className="mt-2" value={(done.length / tutorialSteps.length) * 100} tone="green" label="Tutorial progress" />
        </div>
        {done.length > 0 && (
          <Button variant="outline" onClick={() => { patch({ tutorialDone: [] }); toast("Tutorial restarted"); }}>Start again</Button>
        )}
      </Panel>

      <ol className="mt-6 space-y-3">
        {tutorialSteps.map((s, i) => {
          const ok = data.tutorialDone.includes(s.id);
          const active = current?.id === s.id;
          return (
            <li key={s.id} className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-xl border bg-surface p-4 shadow-card sm:p-5", active ? "border-orange/60" : "border-border")}>
              <button
                type="button"
                role="checkbox"
                aria-checked={ok}
                aria-label={`${s.title}: ${ok ? "done" : "not done"}`}
                onClick={() => toggle("tutorialDone", s.id, !ok)}
                className={cn("tabular grid size-10 place-items-center rounded-full border-2 font-display font-bold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", ok ? "border-success bg-success text-background" : active ? "border-orange text-orange" : "border-border text-muted-foreground hover:border-primary")}
              >
                {ok ? <Check className="size-5" /> : i + 1}
              </button>
              <div className="min-w-0 sm:flex sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <h2 className={cn("font-semibold", ok && "text-muted-foreground line-through")}>{s.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                </div>
                <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
                  <Button asChild variant={active ? "cta" : "outline"} size="sm">
                    <Link to={s.to}>
                      {s.cta} <ArrowRight />
                    </Link>
                  </Button>
                  {!ok && (
                    <Button variant="ghost" size="sm" onClick={() => toggle("tutorialDone", s.id, true)}>
                      Mark done
                    </Button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
