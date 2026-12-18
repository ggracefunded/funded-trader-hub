import { useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Download, Eye } from "lucide-react";
import { toast } from "sonner";

import { CertificateCanvas } from "@/components/dashboard/ShareCards";
import { EmptyState, Note, PageHeader, Panel, Pill, type Tone } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadCanvas } from "@/lib/cards";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { certificatesFor, useMyPayouts } from "@/lib/trader";
import { useAppState, useMyAccounts } from "@/store/app-state";
import type { Certificate } from "@/types";

export const Route = createFileRoute("/dashboard/certificates")({
  head: () => pageHead("Certificates", "Preview and download certificates for completed phases, funded accounts and rewards."),
  component: Certificates,
});

const kinds: Record<NonNullable<Certificate["kind"]>, [string, Tone]> = { phase: ["Phase", "blue"], passed: ["Evaluation", "orange"], funded: ["Funded", "orange"], reward: ["Reward", "green"] };

async function save(canvas: HTMLCanvasElement | null, c: Certificate) {
  if (canvas && (await downloadCanvas(canvas, `ggfunded-${c.id.toLowerCase()}.png`))) toast.success("Certificate downloaded");
  else toast.error("The certificate could not be saved. Please try again.");
}

function Card({ c, name, onPreview }: { c: Certificate; name: string; onPreview: () => void }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [label, tone] = kinds[c.kind ?? "phase"];
  return (
    <article className="rounded-xl border border-border bg-surface p-3 shadow-card sm:p-4">
      <button type="button" onClick={onPreview} aria-label={`Preview ${c.title}`} className="block w-full overflow-hidden rounded-lg transition-transform hover:scale-[1.01] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
        <CertificateCanvas certificate={c} traderName={name} onCanvas={(el) => (canvas.current = el)} />
      </button>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 truncate font-medium">
            <span className="truncate">{c.title}</span>
            <Pill tone={tone}>{label}</Pill>
          </h2>
          <p className="truncate text-xs text-muted-foreground">
            {c.id} · Issued {fmtDate(c.issuedAt)}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={onPreview}>
            <Eye /> <span className="hidden sm:inline">Preview</span>
          </Button>
          <Button size="sm" onClick={() => save(canvas.current, c)}>
            <Download /> <span className="hidden sm:inline">Download</span>
          </Button>
        </div>
      </div>
    </article>
  );
}

function Certificates() {
  const { config, session, payouts } = useAppState();
  const accounts = useMyAccounts();
  const mine = useMyPayouts();
  const [open, setOpen] = useState<Certificate | null>(null);
  const big = useRef<HTMLCanvasElement | null>(null);
  const name = session?.name ?? "Trader";
  // payouts is read so the list refreshes when a reward is completed.
  const list = useMemo(() => certificatesFor(config, accounts, mine), [config, accounts, mine, payouts]);

  return (
    <>
      <PageHeader title="Certificates" description="Earned when you complete a phase, pass the evaluation, get funded or receive a reward. Each one downloads as a full-size image." />
      {list.length === 0 ? (
        <Panel>
          <EmptyState icon={Award} title="No certificates yet" description="Complete a phase to earn your first certificate." action={<Button asChild variant="cta"><Link to="/checkout">Start Challenge</Link></Button>} />
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {list.map((c) => (
            <Card key={c.id} c={c} name={name} onPreview={() => setOpen(c)} />
          ))}
        </div>
      )}
      <Note className="mt-6">Certificates are issued for demo accounts in a simulated trading environment and carry your full name as it appears on your profile.</Note>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto border-border bg-surface">
          <DialogHeader>
            <DialogTitle>{open?.title}</DialogTitle>
            <DialogDescription>{open?.detail}</DialogDescription>
          </DialogHeader>
          {open && (
            <>
              <CertificateCanvas certificate={open} traderName={name} onCanvas={(el) => (big.current = el)} />
              <Button className="justify-self-end" onClick={() => save(big.current, open)}>
                <Download /> Download image
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
