import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, Instagram, MessageCircle, Send, Twitter, Users, Youtube } from "lucide-react";

import { PageHeader, Panel, Pill } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { communities, communityGuidelines } from "@/data/dashboard";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/communities")({
  head: () => pageHead("Communities", "Where GGFUNDED traders talk: channels, what each one is for and the community guidelines."),
  component: Communities,
});

const icons: Record<string, typeof Users> = { discord: MessageCircle, telegram: Send, x: Twitter, youtube: Youtube, instagram: Instagram };

function Communities() {
  return (
    <>
      <PageHeader title="Communities" description="Where GGFUNDED traders talk, share results and get help." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {communities.map((c) => {
          const Icon = icons[c.id] ?? Users;
          return (
            <article key={c.id} className="flex flex-col rounded-xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary-soft">
                  <Icon className="size-5" />
                </span>
                {!c.href && <Pill>Invite link not added yet</Pill>}
              </div>
              <h2 className="mt-4 text-lg font-semibold">{c.name}</h2>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.about}</p>
              {c.href && (
                <Button asChild variant="cta" className="mt-5 self-start">
                  <a href={c.href} target="_blank" rel="noreferrer">
                    Join {c.name} <ArrowUpRight />
                  </a>
                </Button>
              )}
            </article>
          );
        })}
      </div>

      <Panel className="mt-6" title="Community guidelines" description="The same rules apply in every channel">
        <ul className="grid gap-3 text-sm sm:grid-cols-2">
          {communityGuidelines.map((g) => (
            <li key={g} className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-success" /> {g}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
