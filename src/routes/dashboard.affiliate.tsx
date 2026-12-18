import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Handshake, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Note, PageHeader, Panel, Pill, StatCard } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { affiliateTiers } from "@/data/dashboard";
import { fmtDate, usd } from "@/lib/format";
import { season } from "@/lib/season";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

export const Route = createFileRoute("/dashboard/affiliate")({
  head: () => pageHead("Become an Affiliate", "Invite traders with your own link and earn a commission on every challenge they buy."),
  component: Affiliate,
});

function Affiliate() {
  const { session, config } = useAppState();
  const { data, patch } = useTrader();
  const aff = data.affiliate;
  const link = aff && typeof window !== "undefined" ? `${window.location.origin}/register?ref=${aff.code}` : "";

  const join = () => {
    const base = (data.profile.username || session?.name.split(" ")[0] || "trader").replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toUpperCase();
    const code = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    patch({ affiliate: { code, joinedAt: new Date().toISOString() } });
    toast.success("You are now an affiliate. Your link is ready.");
  };
  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${what} copied`);
    } catch {
      toast.error("Copying is blocked in this browser");
    }
  };
  const share = async () => {
    const text = `Trade GGFUNDED's capital. Use code ${config.promo.code} at checkout.`;
    try {
      if (navigator.share) await navigator.share({ title: "GGFUNDED", text, url: link });
      else await copy(`${text} ${link}`, "Invite message");
    } catch {
      // The share sheet was closed.
    }
  };

  return (
    <>
      <PageHeader title="Become an Affiliate" description="Invite traders with your own link and earn a commission on every challenge they buy." />

      {aff ? (
        <>
          <section className="rounded-2xl border border-primary/50 bg-linear-to-br from-primary/20 via-surface to-surface p-5 shadow-card sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="green"><Check className="size-3" /> Affiliate since {fmtDate(aff.joinedAt)}</Pill>
              <Pill tone="blue">{affiliateTiers[0].name} · {affiliateTiers[0].commissionPct}% commission</Pill>
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Your invite link</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <p className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2.5 text-sm">
                <Link2 className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{link}</span>
              </p>
              <Button onClick={() => copy(link, "Link")}><Copy /> Copy link</Button>
              <Button variant="outline" onClick={share}><Share2 /> Share</Button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Your code: <button type="button" className="tabular font-semibold text-foreground underline-offset-4 hover:underline" onClick={() => copy(aff.code, "Code")}>{aff.code}</button>
            </p>
          </section>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Sign-ups from your link" value={0} hint="Counted when a trader registers" />
            <StatCard label="Paid referrals" value={0} hint={`${affiliateTiers[1].from} to reach ${affiliateTiers[1].name}`} />
            <StatCard label="Commission earned" value={usd(0)} />
            <StatCard label="Season points from referrals" value={0} hint={`${season.earn.referralSharePct}% of their points`} />
          </div>
        </>
      ) : (
        <section className="grid gap-6 rounded-2xl border border-border bg-linear-to-br from-surface to-primary/15 p-5 shadow-card sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <span className="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary-soft"><Handshake className="size-6" /></span>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">Earn up to {affiliateTiers[affiliateTiers.length - 1]?.commissionPct}% on every challenge you refer</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">Join in one click. You get a personal link and code straight away, and your referrals also add to your season points.</p>
          </div>
          <Button variant="cta" size="xl" onClick={join}>Become an affiliate</Button>
        </section>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Commission tiers" description="Your tier is set by the number of paid referrals">
          <ol className="space-y-3">
            {affiliateTiers.map((t, i) => (
              <li key={t.name} className={cn("flex items-center justify-between gap-4 rounded-lg border p-4", aff && i === 0 ? "border-primary/60 bg-primary/10" : "border-border bg-background/50")}>
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.from === 0 ? "From your first referral" : `From ${t.from} paid referrals`}</p>
                </div>
                <p className="tabular font-display text-2xl font-extrabold">{t.commissionPct}%</p>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title="How it works">
          <ol className="space-y-4 text-sm">
            {[
              ["Share your link", "Post it, send it or add it to your bio. Anyone who registers through it is linked to you."],
              ["They buy a challenge", `Your commission is a share of the fee they pay. They can still use ${config.promo.code}.`],
              ["You get paid", "Commission is added to your affiliate balance once the order is confirmed and past its refund window."],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 font-display text-xs font-bold text-primary-soft">{i + 1}</span>
                <span>
                  <span className="block font-medium">{t}</span>
                  <span className="text-muted-foreground">{b}</span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
      <Note className="mt-6">Your link and code are saved in this browser. Sign-ups and commission start counting once referral tracking is connected to GGFUNDED's servers.</Note>
    </>
  );
}
