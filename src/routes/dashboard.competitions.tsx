import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Check, Swords, Trophy } from "lucide-react";
import { toast } from "sonner";

import { Note, PageHeader, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { competitions, type Competition } from "@/data/dashboard";
import { traders, DEMO_TRADER_ID } from "@/data/traders";
import { fmtDate, pct } from "@/lib/format";
import { publicName, shortName } from "@/lib/public-name";
import { hashSeed, seeded } from "@/lib/seed";
import { pageHead } from "@/lib/seo";
import { daysUntil, leaderboard, NOW } from "@/lib/trader";
import { cn } from "@/lib/utils";
import { useAppState, useMyAccounts } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/competitions")({
  head: () => pageHead("Competitions", "Monthly trading competitions: rules, prizes, standings and registration."),
  component: Competitions,
});

type Phase = "live" | "upcoming" | "ended";
const phaseOf = (c: Competition): Phase => (NOW < Date.parse(c.startsAt) ? "upcoming" : NOW > Date.parse(c.endsAt) ? "ended" : "live");
const order: Record<Phase, number> = { live: 0, upcoming: 1, ended: 2 };

/** SAMPLE DATA: final results of a finished competition. */
function finalResults(id: string) {
  const rand = seeded(hashSeed(id));
  return traders
    .filter((t) => t.id !== DEMO_TRADER_ID)
    .map((t) => ({ name: shortName(t.name), gainPct: 1 + rand() * 9, me: false }))
    .sort((a, b) => b.gainPct - a.gainPct)
    .slice(0, 5);
}

function Competitions() {
  const { accounts, session } = useAppState();
  const mine = useMyAccounts();
  const { data, toggle } = useTrader();
  const me = publicName(data.profile, session?.name ?? "Trader");
  const canEnter = mine.some((a) => a.status === "active" || a.status === "funded");
  const list = [...competitions].sort((a, b) => order[phaseOf(a)] - order[phaseOf(b)]);

  return (
    <>
      <PageHeader title="Competitions" description="Trade your own account, climb the standings and win free challenges. Entry is free." />
      <div className="space-y-6">
        {list.map((c) => {
          const phase = phaseOf(c);
          const joined = data.joinedCompetitions.includes(c.id);
          const rows = phase === "live" ? leaderboard(accounts, me).filter((r) => !r.me || joined).slice(0, 5) : phase === "ended" ? finalResults(c.id) : [];
          return (
            <article key={c.id} className={cn("overflow-hidden rounded-2xl border bg-surface shadow-card", phase === "live" ? "border-orange/50" : "border-border")}>
              <header className={cn("flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6", phase === "live" && "bg-linear-to-r from-orange/15 to-transparent")}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone={phase === "live" ? "orange" : phase === "upcoming" ? "blue" : "neutral"}>{phase === "live" ? `Live · ${daysUntil(c.endsAt)}d left` : phase === "upcoming" ? `Starts in ${daysUntil(c.startsAt)}d` : "Ended"}</Pill>
                    {joined && phase !== "ended" && (
                      <Pill tone="green">
                        <Check className="size-3" /> You are in
                      </Pill>
                    )}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold">{c.name}</h2>
                  <p className="mt-1 max-w-xl text-sm text-muted-foreground">{c.summary}</p>
                  <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" /> {fmtDate(c.startsAt)} – {fmtDate(c.endsAt)}
                  </p>
                </div>
                {phase !== "ended" &&
                  (joined ? (
                    <Button variant="outline" onClick={() => { toggle("joinedCompetitions", c.id, false); toast(`You left ${c.name}`); }}>Leave competition</Button>
                  ) : canEnter ? (
                    <Button variant="cta" onClick={() => { toggle("joinedCompetitions", c.id, true); toast.success(`You are in: ${c.name}`); }}>
                      <Swords /> Join competition
                    </Button>
                  ) : (
                    <Button asChild variant="cta">
                      <Link to="/checkout">Get an account to join</Link>
                    </Button>
                  ))}
              </header>
              <div className="grid gap-px border-t border-border bg-border lg:grid-cols-3">
                <section className="bg-surface p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Rules</h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    {c.rules.map((r) => (
                      <li key={r} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" /> {r}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="bg-surface p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Prizes</h3>
                  <dl className="mt-3 divide-y divide-border/60 text-sm">
                    {c.prizes.map(([place, prize]) => (
                      <div key={place} className="flex items-center justify-between gap-4 py-2.5 first:pt-0">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Trophy className="size-4 text-orange" /> {place}
                        </dt>
                        <dd className="text-right font-medium">{prize}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <section className="bg-surface p-5 sm:p-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{phase === "ended" ? "Final standings" : "Standings"}</h3>
                  {rows.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">Standings open on {fmtDate(c.startsAt)}, the first trading day.</p>
                  ) : (
                    <ol className="mt-3 space-y-2 text-sm">
                      {rows.map((r, i) => (
                        <li key={r.name + i} className={cn("flex items-center gap-3 rounded-md px-2 py-1.5", r.me && "bg-orange/10")}>
                          <span className="tabular w-6 font-display font-bold text-muted-foreground">#{i + 1}</span>
                          <span className="min-w-0 flex-1 truncate font-medium">{r.name}{r.me && " (you)"}</span>
                          <span className="tabular font-semibold text-success">+{pct(r.gainPct)}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  {phase === "live" && !joined && <p className="mt-3 text-xs text-muted-foreground">Join to appear in the standings with your best account.</p>}
                </section>
              </div>
            </article>
          );
        })}
      </div>
      <Note className="mt-6">Other traders in the standings are sample entries. Prizes are challenge accounts, not cash.</Note>
    </>
  );
}
