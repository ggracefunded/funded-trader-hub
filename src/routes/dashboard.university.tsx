import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, Clock, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Meter, PageHeader, Panel, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { allLessons, courses } from "@/data/university";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/university")({
  validateSearch: z.object({ lesson: z.string().optional().catch(undefined) }),
  head: () => pageHead("University", "Short lessons on passing the challenge, managing risk and trading a funded account."),
  component: University,
});

function University() {
  const { data, toggle } = useTrader();
  const search = Route.useSearch();
  const done = data.lessonsDone.filter((id) => allLessons.some((l) => l.id === id));
  const index = allLessons.findIndex((l) => l.id === search.lesson);
  const lesson = allLessons[index];

  if (lesson) {
    const course = courses.find((c) => c.lessons.includes(lesson));
    const next = allLessons[index + 1];
    const prev = allLessons[index - 1];
    const isDone = done.includes(lesson.id);
    return (
      <div className="mx-auto max-w-3xl">
        <Button asChild variant="ghost" size="sm" className="mb-4 text-muted-foreground">
          <Link to="/dashboard/university" search={{}}>
            <ArrowLeft /> All lessons
          </Link>
        </Button>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">{course?.title} · Lesson {index + 1} of {allLessons.length}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{lesson.title}</h1>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-4" /> {lesson.minutes} minute read
        </p>
        <article className="mt-8 space-y-5 text-[15px] leading-relaxed text-foreground/90">
          {lesson.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </article>
        <section className="mt-8 rounded-xl border border-primary/40 bg-primary/10 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-primary-soft">Key points</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {lesson.takeaways.map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-success" /> {t}
              </li>
            ))}
          </ul>
        </section>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <Button variant={isDone ? "outline" : "success"} onClick={() => { toggle("lessonsDone", lesson.id, !isDone); if (!isDone) toast.success("Lesson completed"); }}>
            <CheckCircle2 /> {isDone ? "Completed — mark as not done" : "Mark as completed"}
          </Button>
          <div className="flex gap-2">
            {prev && (
              <Button asChild variant="outline">
                <Link to="/dashboard/university" search={{ lesson: prev.id }}><ArrowLeft /> Previous</Link>
              </Button>
            )}
            {next && (
              <Button asChild>
                <Link to="/dashboard/university" search={{ lesson: next.id }}>Next lesson <ArrowRight /></Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const upNext = allLessons.find((l) => !done.includes(l.id));
  return (
    <>
      <PageHeader title="University" description="Short lessons on passing the challenge, managing risk and trading a funded account." />
      <Panel bodyClassName="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-medium">Your progress</span>
            <span className="tabular text-muted-foreground">{done.length} of {allLessons.length} lessons</span>
          </div>
          <Meter className="mt-2" value={(done.length / allLessons.length) * 100} tone="green" label="Lessons completed" />
        </div>
        {upNext ? (
          <Button asChild variant="cta">
            <Link to="/dashboard/university" search={{ lesson: upNext.id }}>{done.length ? "Continue" : "Start"}: {upNext.title} <ArrowRight /></Link>
          </Button>
        ) : (
          <Pill tone="green"><GraduationCap className="size-3.5" /> All lessons completed</Pill>
        )}
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {courses.map((c) => {
          const n = c.lessons.filter((l) => done.includes(l.id)).length;
          return (
            <section key={c.id} className="rounded-xl border border-border bg-surface shadow-card">
              <header className="border-b border-border p-5">
                <div className="flex items-center justify-between gap-3">
                  <Pill tone={c.level === "Beginner" ? "green" : c.level === "Intermediate" ? "blue" : "orange"}>{c.level}</Pill>
                  <span className="tabular text-xs text-muted-foreground">{n}/{c.lessons.length}</span>
                </div>
                <h2 className="mt-3 text-lg font-semibold">{c.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.about}</p>
              </header>
              <ul className="divide-y divide-border/60">
                {c.lessons.map((l) => {
                  const ok = done.includes(l.id);
                  return (
                    <li key={l.id}>
                      <Link to="/dashboard/university" search={{ lesson: l.id }} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2">
                        {ok ? <CheckCircle2 className="size-5 shrink-0 text-success" /> : <Circle className="size-5 shrink-0 text-muted-foreground" />}
                        <span className={cn("min-w-0 flex-1 text-sm font-medium", ok && "text-muted-foreground")}>{l.title}</span>
                        <span className="tabular shrink-0 text-xs text-muted-foreground">{l.minutes} min</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
