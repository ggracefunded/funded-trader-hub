import { useEffect, useRef, useState } from "react";
import { Copy, Download, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { getInstrument } from "@/data/market";
import { tradesForAccount } from "@/data/trades";
import { CERT_SIZE, PNL_SIZE, canvasBlob, downloadCanvas, drawCertificate, drawPnlCard, loadCardAssets, type CardAssets, type CertificateArt, type PnlArt } from "@/lib/cards";
import { fmtDate, fmtDateTime, fmtPrice, sizeLabel } from "@/lib/format";
import { publicName } from "@/lib/public-name";
import { getPlan, stageLabels } from "@/lib/rules";
import { hashSeed, seeded } from "@/lib/seed";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { Certificate, ChallengeConfig, Trade, TradingAccount } from "@/types";

/** A canvas that redraws whenever its picture changes, once fonts and images are ready. */
function ArtCanvas<T>({ art, size, draw, avatar, label, className, onCanvas }: { art: T; size: { w: number; h: number }; draw: (ctx: CanvasRenderingContext2D, art: T, assets: CardAssets) => void; avatar?: string | null; label: string; className?: string; onCanvas?: (c: HTMLCanvasElement | null) => void }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [assets, setAssets] = useState<CardAssets | null>(null);

  useEffect(() => {
    let live = true;
    void loadCardAssets(avatar ?? null).then((a) => live && setAssets(a));
    return () => {
      live = false;
    };
  }, [avatar]);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx && assets) draw(ctx, art, assets);
  }, [art, assets, draw]);

  return (
    <canvas
      ref={(el) => {
        ref.current = el;
        onCanvas?.(el);
      }}
      width={size.w}
      height={size.h}
      role="img"
      aria-label={label}
      className={cn("block h-auto w-full rounded-lg bg-background", className)}
    />
  );
}

export const certificateArt = (c: Certificate, traderName: string): CertificateArt => ({
  kind: c.kind ?? "phase",
  title: c.title,
  traderName,
  detail: c.detail,
  id: c.id,
  issued: fmtDate(c.issuedAt),
  facts: c.facts ?? [],
});

export function CertificateCanvas({ certificate, traderName, className, onCanvas }: { certificate: Certificate; traderName: string; className?: string; onCanvas?: (c: HTMLCanvasElement | null) => void }) {
  return <ArtCanvas art={certificateArt(certificate, traderName)} size={CERT_SIZE} draw={drawCertificate} label={`${certificate.title} certificate for ${traderName}`} {...(className ? { className } : {})} {...(onCanvas ? { onCanvas } : {})} />;
}

export type PnlSubject = Omit<PnlArt, "name" | "avatar" | "showAmount" | "code">;

const accountLine = (config: ChallengeConfig, a: TradingAccount) => `${getPlan(config, a.planId).name} ${sizeLabel(a.size)} · ${stageLabels[a.stage]}`;

/** Card for one closed trade. The line is a sketch between entry and exit, not a price chart. */
export function tradeSubject(config: ChallengeConfig, trade: Trade, account: TradingAccount): PnlSubject {
  const inst = getInstrument(trade.symbol);
  const rand = seeded(hashSeed(trade.id));
  const n = 28;
  const dir = trade.pnl >= 0 ? 1 : -1;
  const curve = Array.from({ length: n }, (_, i) => (i / (n - 1)) * dir + (i === 0 || i === n - 1 ? 0 : (rand() - 0.5) * 0.34));
  return {
    title: trade.symbol,
    side: trade.direction,
    subtitle: accountLine(config, account),
    badge: "Closed trade",
    pct: (trade.pnl / account.size) * 100,
    pnl: trade.pnl,
    rows: [
      ["Entry", fmtPrice(trade.entryPrice, inst.digits)],
      ["Exit", fmtPrice(trade.exitPrice, inst.digits)],
      ["Size", `${trade.volume.toFixed(2)} lots`],
      ["Closed", fmtDateTime(trade.closedAt).slice(0, 11)],
    ],
    curve,
  };
}

/** Card for a whole account or a slice of its trades (a week, a month). */
export function accountSubject(config: ChallengeConfig, account: TradingAccount, trades: Trade[] = tradesForAccount(account), badge = "Account result"): PnlSubject {
  const ordered = [...trades].sort((a, b) => a.closedAt.localeCompare(b.closedAt));
  let run = 0;
  const curve = [0, ...ordered.map((t) => (run += t.pnl))];
  const pnl = Math.round(run * 100) / 100;
  const wins = ordered.filter((t) => t.pnl > 0).length;
  const best = ordered.reduce((m, t) => Math.max(m, t.pnl), 0);
  return {
    title: account.number,
    side: null,
    subtitle: accountLine(config, account),
    badge,
    pct: (pnl / account.size) * 100,
    pnl,
    rows: [
      ["Trades", String(ordered.length)],
      ["Win rate", ordered.length ? `${Math.round((wins / ordered.length) * 100)}%` : "—"],
      ["Best trade", `+$${best.toFixed(2)}`],
      ["Account size", sizeLabel(account.size)],
    ],
    curve,
  };
}

/** Preview, download, copy and share a profit and loss card. */
export function PnlCardDialog({ subject, onClose }: { subject: PnlSubject | null; onClose: () => void }) {
  const { session, config } = useAppState();
  const { data } = useTrader();
  const [showAmount, setShowAmount] = useState(true);
  const [showCode, setShowCode] = useState(true);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const name = publicName(data.profile, session?.name ?? "Trader");
  const file = `ggfunded-${(subject?.title ?? "card").toLowerCase()}-pnl.png`;

  const save = async () => {
    if (canvas.current && (await downloadCanvas(canvas.current, file))) toast.success("Card downloaded");
    else toast.error("The card could not be saved. Please try again.");
  };
  const copy = async () => {
    try {
      const blob = canvas.current ? await canvasBlob(canvas.current) : null;
      if (!blob) throw new Error("no image");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("Card copied. Paste it into any chat or post.");
    } catch {
      toast.error("Copying images is not supported in this browser. Use Download instead.");
    }
  };
  const share = async () => {
    try {
      const blob = canvas.current ? await canvasBlob(canvas.current) : null;
      if (!blob) throw new Error("no image");
      const f = new File([blob], file, { type: "image/png" });
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: "My GGFUNDED result" });
      else await save();
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) toast.error("Sharing was not possible. Use Download instead.");
    }
  };

  return (
    <Dialog open={subject !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto border-border bg-surface">
        <DialogHeader>
          <DialogTitle>Profit and loss card</DialogTitle>
          <DialogDescription>Shown under your public name, {name}. Change it in your profile.</DialogDescription>
        </DialogHeader>
        {subject && (
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_220px]">
            <ArtCanvas art={{ ...subject, name, avatar: data.profile.avatar, showAmount, code: showCode ? config.promo.code : null } satisfies PnlArt} size={PNL_SIZE} draw={drawPnlCard} avatar={data.profile.avatar} label={`Profit and loss card for ${subject.title}`} className="mx-auto max-w-sm shadow-card" onCanvas={(c) => (canvas.current = c)} />
            <div className="space-y-4">
              <label className="flex items-center justify-between gap-3 text-sm">
                Show dollar amount
                <Switch checked={showAmount} onCheckedChange={setShowAmount} />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm">
                Show discount code
                <Switch checked={showCode} onCheckedChange={setShowCode} />
              </label>
              <div className="grid gap-2 border-t border-border pt-4">
                <Button onClick={save}>
                  <Download /> Download image
                </Button>
                <Button variant="outline" onClick={copy}>
                  <Copy /> Copy image
                </Button>
                <Button variant="outline" onClick={share}>
                  <Share2 /> Share
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">1080 × 1350 image, sized for Instagram, X and WhatsApp.</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
