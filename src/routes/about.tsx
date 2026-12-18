import { createFileRoute } from "@tanstack/react-router";

import { Eyebrow, PageHero, PublicLayout, Section } from "@/components/layout/PublicLayout";
import { CtaBand } from "@/components/marketing/CtaBand";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About", "GGFUNDED is a prop firm built for traders: our capital, your profits, with simple rules and one-time fees."),
  component: About,
});

const values = [
  ["Discipline", "Risk limits come first. We back traders who protect the account before chasing the target."],
  ["Simple rules", "Fees, targets and drawdown limits are on screen before you buy. Same for every trader, no hidden rules."],
  ["Transparency", "What you see on the pricing card is what applies to your account. Nothing changes after you pay."],
  ["Fairness", "The same profit targets on every account. You choose only how much drawdown room you want."],
] as const;

function About() {
  return (
    <PublicLayout>
      <PageHero eyebrow="About" title="A prop firm built for traders" description="Our capital, your profits. GGFUNDED backs disciplined traders with simple rules, one-time fees and a fair split." />
      <div className="container-page grid gap-5 pb-16 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-surface p-8">
          <Eyebrow>Mission</Eyebrow>
          <p className="mt-4 text-xl leading-relaxed">To give every skilled trader a low-cost way to get funded, without risking their own money.</p>
        </div>
        <div className="rounded-3xl border border-border bg-surface p-8">
          <Eyebrow>Vision</Eyebrow>
          <p className="mt-4 text-xl leading-relaxed">To be the prop firm traders trust most: transparent rules, fair conditions and risk management as the skill that matters.</p>
        </div>
      </div>

      <Section eyebrow="Values" title="What we stand for" className="border-t border-border py-16 sm:py-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(([t, b]) => (
            <div key={t} className="rounded-3xl border border-border bg-surface p-7">
              <h3 className="text-xl font-bold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Why GGFUNDED exists" title="Getting funded should be affordable" className="border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-3xl space-y-4 text-center text-lg text-muted-foreground">
          <p>Most traders have the skill but not the capital. GGFUNDED offers accounts from $5K to $200K, three models that differ only in drawdown room, and Pay Later so you can begin for $5 and pay the rest only after you pass.</p>
          <p>We keep the offer simple and the rules visible, so you always know what is being measured and where you stand.</p>
        </div>
      </Section>
      <CtaBand />
    </PublicLayout>
  );
}
