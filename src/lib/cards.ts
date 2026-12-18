/**
 * Draws the certificate and the profit and loss share card on a canvas, so the preview on screen
 * and the downloaded image are the same picture. Colours are the brand palette in hex because a
 * canvas cannot read the CSS tokens.
 */
const C = {
  bg0: "#040816",
  bg1: "#0B1332",
  bg2: "#060B1F",
  line: "#26325F",
  text: "#EAF0FF",
  muted: "#A3AFCF",
  blue: "#4A78FF",
  blueSoft: "#7C9BFF",
  orange: "#FF7A1A",
  amber: "#FFB06B",
  green: "#2DD4A0",
  red: "#FF6B7A",
};

export const CERT_SIZE = { w: 1600, h: 1130 };
export const PNL_SIZE = { w: 1080, h: 1350 };

export type CertificateKind = "phase" | "passed" | "funded" | "reward";

export interface CertificateArt {
  kind: CertificateKind;
  title: string;
  traderName: string;
  detail: string;
  id: string;
  issued: string;
  facts: [string, string][];
}

export interface PnlArt {
  name: string;
  avatar: string | null;
  title: string;
  side: "buy" | "sell" | null;
  subtitle: string;
  badge: string;
  pct: number;
  pnl: number;
  showAmount: boolean;
  rows: [string, string][];
  /** Values plotted left to right. */
  curve: number[];
  code: string | null;
}

export interface CardAssets {
  eagle: HTMLImageElement | null;
  avatar: HTMLImageElement | null;
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

/** Waits for the brand fonts and images so the first drawing is already correct. */
export async function loadCardAssets(avatar: string | null = null): Promise<CardAssets> {
  try {
    await Promise.all(["800 40px Sora", "700 40px Sora", "600 40px Sora", "500 20px Inter", "600 20px Inter", "400 20px Inter"].map((f) => document.fonts.load(f)));
  } catch {
    // The fallback font is used.
  }
  const [eagle, av] = await Promise.all([loadImage("/brand/ggfunded-eagle.png"), avatar ? loadImage(avatar) : Promise.resolve(null)]);
  return { eagle, avatar: av };
}

type Ctx = CanvasRenderingContext2D;
const display = (weight: number, px: number) => `${weight} ${px}px Sora, Inter, system-ui, sans-serif`;
const body = (weight: number, px: number) => `${weight} ${px}px Inter, system-ui, sans-serif`;
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Letter-spaced text. `align` is where x sits in the finished run. */
function spaced(ctx: Ctx, text: string, x: number, y: number, gap: number, align: "left" | "center" | "right" = "center") {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y);
    cx += (widths[i] ?? 0) + gap;
  });
  ctx.textAlign = prev;
  return total;
}

/** Shrinks the font until the text fits `max` pixels. */
function fit(ctx: Ctx, text: string, max: number, font: (px: number) => string, px: number) {
  let size = px;
  ctx.font = font(size);
  while (ctx.measureText(text).width > max && size > 18) {
    size -= 2;
    ctx.font = font(size);
  }
  return size;
}

function ringText(ctx: Ctx, text: string, cx: number, cy: number, r: number) {
  const chars = [...text];
  const step = (Math.PI * 2) / chars.length;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  chars.forEach((c, i) => {
    ctx.save();
    ctx.rotate(i * step - Math.PI / 2);
    ctx.fillText(c, 0, -r);
    ctx.restore();
  });
  ctx.restore();
}

const accents: Record<CertificateKind, [string, string]> = {
  phase: [C.blue, C.blueSoft],
  passed: [C.orange, C.amber],
  funded: [C.orange, C.amber],
  reward: [C.green, "#8FF0D2"],
};

export function drawCertificate(ctx: Ctx, art: CertificateArt, assets: CardAssets) {
  const { w, h } = CERT_SIZE;
  const [a1, a2] = accents[art.kind];
  const mid = w / 2;
  ctx.clearRect(0, 0, w, h);
  ctx.textBaseline = "alphabetic";

  // Paper
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, C.bg0);
  bg.addColorStop(0.5, C.bg1);
  bg.addColorStop(1, C.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  glow(ctx, 180, 120, 760, C.blue, 0.34);
  glow(ctx, w - 160, h - 80, 700, a1, 0.2);
  glow(ctx, mid, 520, 520, C.blueSoft, 0.08);

  // Guilloche lines, like the security pattern on a printed certificate
  ctx.save();
  roundRect(ctx, 56, 56, w - 112, h - 112, 10);
  ctx.clip();
  ctx.lineWidth = 1;
  for (let i = 0; i < 46; i++) {
    ctx.strokeStyle = rgba(i % 2 ? C.blueSoft : a2, 0.05);
    ctx.beginPath();
    ctx.ellipse(mid, h / 2, 260 + i * 22, 90 + i * 15, i * 0.035, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Frame
  const frame = ctx.createLinearGradient(0, 0, w, h);
  frame.addColorStop(0, a1);
  frame.addColorStop(0.5, a2);
  frame.addColorStop(1, a1);
  ctx.strokeStyle = frame;
  ctx.lineWidth = 3;
  roundRect(ctx, 36, 36, w - 72, h - 72, 14);
  ctx.stroke();
  ctx.strokeStyle = rgba(C.blueSoft, 0.35);
  ctx.lineWidth = 1;
  roundRect(ctx, 56, 56, w - 112, h - 112, 8);
  ctx.stroke();
  // Corner brackets
  ctx.strokeStyle = frame;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  const corners: [number, number, number, number][] = [
    [74, 74, 1, 1],
    [w - 74, 74, -1, 1],
    [74, h - 74, 1, -1],
    [w - 74, h - 74, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 78, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * 78);
    ctx.stroke();
    ctx.fillStyle = a2;
    ctx.save();
    ctx.translate(x + dx * 26, y + dy * 26);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  ctx.lineCap = "butt";

  // Brand
  ctx.textAlign = "center";
  if (assets.eagle) ctx.drawImage(assets.eagle, mid - 42, 92, 84, 84);
  ctx.fillStyle = C.text;
  ctx.font = display(800, 30);
  spaced(ctx, "GGFUNDED", mid, 218, 9);

  ctx.fillStyle = a2;
  ctx.font = body(600, 19);
  const tw = spaced(ctx, "CERTIFICATE OF ACHIEVEMENT", mid, 276, 8);
  for (const dir of [-1, 1]) {
    const x0 = mid + dir * (tw / 2 + 28);
    const g = ctx.createLinearGradient(x0, 0, x0 + dir * 220, 0);
    g.addColorStop(0, rgba(a2, 0.9));
    g.addColorStop(1, rgba(a2, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, 270);
    ctx.lineTo(x0 + dir * 220, 270);
    ctx.stroke();
  }

  // Title
  const title = art.title.toUpperCase();
  fit(ctx, title, w - 320, (px) => display(800, px), 96);
  ctx.fillStyle = C.text;
  ctx.shadowColor = rgba(a1, 0.55);
  ctx.shadowBlur = 40;
  ctx.fillText(title, mid, 392);
  ctx.shadowBlur = 0;

  ctx.fillStyle = C.muted;
  ctx.font = body(400, 25);
  ctx.fillText("This certificate is proudly presented to", mid, 462);

  // Name
  fit(ctx, art.traderName, w - 420, (px) => display(700, px), 78);
  const nameW = ctx.measureText(art.traderName).width;
  const ng = ctx.createLinearGradient(mid - nameW / 2, 0, mid + nameW / 2, 0);
  ng.addColorStop(0, "#FFFFFF");
  ng.addColorStop(0.5, a2);
  ng.addColorStop(1, "#FFFFFF");
  ctx.fillStyle = ng;
  ctx.fillText(art.traderName, mid, 562);
  const ul = ctx.createLinearGradient(mid - nameW / 2 - 90, 0, mid + nameW / 2 + 90, 0);
  ul.addColorStop(0, rgba(a1, 0));
  ul.addColorStop(0.5, a1);
  ul.addColorStop(1, rgba(a1, 0));
  ctx.fillStyle = ul;
  ctx.fillRect(mid - nameW / 2 - 90, 590, nameW + 180, 3);

  ctx.fillStyle = C.muted;
  fit(ctx, art.detail, w - 360, (px) => body(400, px), 27);
  ctx.fillText(art.detail, mid, 648);

  // Facts
  const facts = art.facts.slice(0, 3);
  const bw = 300;
  const gap = 28;
  const startX = mid - (facts.length * bw + (facts.length - 1) * gap) / 2;
  facts.forEach(([label, value], i) => {
    const x = startX + i * (bw + gap);
    roundRect(ctx, x, 694, bw, 104, 16);
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.fill();
    ctx.strokeStyle = rgba(C.blueSoft, 0.28);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.font = body(600, 14);
    spaced(ctx, label.toUpperCase(), x + bw / 2, 730, 3);
    ctx.fillStyle = C.text;
    fit(ctx, value, bw - 36, (px) => display(700, px), 34);
    ctx.fillText(value, x + bw / 2, 776);
  });

  // Seal with ribbon
  const sx = mid;
  const sy = 930;
  ctx.fillStyle = rgba(a1, 0.85);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx + dir * 12, sy + 40);
    ctx.lineTo(sx + dir * 62, sy + 46);
    ctx.lineTo(sx + dir * 74, sy + 136);
    ctx.lineTo(sx + dir * 44, sy + 112);
    ctx.lineTo(sx + dir * 16, sy + 136);
    ctx.closePath();
    ctx.fill();
  }
  const sg = ctx.createLinearGradient(sx - 90, sy - 90, sx + 90, sy + 90);
  sg.addColorStop(0, a2);
  sg.addColorStop(1, a1);
  ctx.fillStyle = sg;
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const ang = (i / 72) * Math.PI * 2;
    const r = i % 2 ? 84 : 92;
    ctx.lineTo(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.shadowColor = rgba(a1, 0.6);
  ctx.shadowBlur = 30;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = C.bg1;
  ctx.beginPath();
  ctx.arc(sx, sy, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(a2, 0.7);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = a2;
  ctx.font = body(700, 11.5);
  ringText(ctx, "GGFUNDED • VERIFIED ACHIEVEMENT • ", sx, sy, 59);
  ctx.textBaseline = "alphabetic";
  if (assets.eagle) ctx.drawImage(assets.eagle, sx - 30, sy - 30, 60, 60);

  // Sign-off blocks
  const block = (x: number, value: string, label: string) => {
    ctx.textAlign = "center";
    ctx.fillStyle = C.text;
    ctx.font = display(600, 27);
    ctx.fillText(value, x, 952);
    const g = ctx.createLinearGradient(x - 170, 0, x + 170, 0);
    g.addColorStop(0, rgba(C.blueSoft, 0));
    g.addColorStop(0.5, rgba(C.blueSoft, 0.8));
    g.addColorStop(1, rgba(C.blueSoft, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - 170, 972, 340, 1.5);
    ctx.fillStyle = C.muted;
    ctx.font = body(600, 14);
    spaced(ctx, label.toUpperCase(), x, 1002, 3);
  };
  block(330, "Evaluation Desk", "Issued by GGFUNDED");
  block(w - 330, art.issued, "Date issued");

  ctx.fillStyle = rgba(C.muted, 0.8);
  ctx.font = body(500, 14);
  ctx.textAlign = "left";
  ctx.fillText(`Certificate ID  ${art.id}`, 96, h - 84);
  ctx.textAlign = "right";
  ctx.fillText("Demo account · simulated trading environment", w - 96, h - 84);
  ctx.textAlign = "center";
}

const money = (n: number) => `${n >= 0 ? "+" : "−"}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function drawPnlCard(ctx: Ctx, art: PnlArt, assets: CardAssets) {
  const { w, h } = PNL_SIZE;
  const up = art.pct >= 0;
  const tone = up ? C.green : C.red;
  const pad = 72;
  ctx.clearRect(0, 0, w, h);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, C.bg1);
  bg.addColorStop(0.55, C.bg2);
  bg.addColorStop(1, C.bg0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w - 120, 260, 720, tone, 0.3);
  glow(ctx, 60, h - 200, 620, C.blue, 0.3);

  // Grid
  ctx.strokeStyle = rgba(C.blueSoft, 0.06);
  ctx.lineWidth = 1;
  for (let x = pad; x < w; x += 78) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 60; y < h; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Brand row
  if (assets.eagle) ctx.drawImage(assets.eagle, pad, 64, 68, 68);
  ctx.fillStyle = C.text;
  ctx.font = display(800, 36);
  ctx.fillText("GGFUNDED", pad + 86, 111);
  ctx.font = body(600, 20);
  const bwid = ctx.measureText(art.badge.toUpperCase()).width + [...art.badge].length * 2 + 44;
  roundRect(ctx, w - pad - bwid, 76, bwid, 46, 23);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = rgba(C.blueSoft, 0.35);
  ctx.stroke();
  ctx.fillStyle = C.muted;
  spaced(ctx, art.badge.toUpperCase(), w - pad - bwid / 2, 106, 2);

  // Instrument
  ctx.fillStyle = C.text;
  fit(ctx, art.title, w - pad * 2 - (art.side ? 190 : 0), (px) => display(800, px), 76);
  ctx.fillText(art.title, pad, 268);
  if (art.side) {
    const tx = pad + ctx.measureText(art.title).width + 28;
    const sc = art.side === "buy" ? C.green : C.red;
    roundRect(ctx, tx, 214, 150, 58, 14);
    ctx.fillStyle = rgba(sc, 0.16);
    ctx.fill();
    ctx.strokeStyle = rgba(sc, 0.6);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = sc;
    ctx.font = display(700, 28);
    ctx.textAlign = "center";
    ctx.fillText(art.side === "buy" ? "BUY" : "SELL", tx + 75, 253);
    ctx.textAlign = "left";
  }
  ctx.fillStyle = C.muted;
  ctx.font = body(500, 29);
  ctx.fillText(art.subtitle, pad, 322);

  // Return
  const pctText = `${up ? "+" : "−"}${Math.abs(art.pct).toFixed(2)}%`;
  fit(ctx, pctText, w - pad * 2, (px) => display(800, px), 196);
  ctx.fillStyle = tone;
  ctx.shadowColor = rgba(tone, 0.55);
  ctx.shadowBlur = 60;
  ctx.fillText(pctText, pad - 6, 540);
  ctx.shadowBlur = 0;
  ctx.font = art.showAmount ? display(700, 56) : body(500, 32);
  ctx.fillStyle = art.showAmount ? C.text : C.muted;
  ctx.fillText(art.showAmount ? money(art.pnl) : "Return on account", pad, 622);

  // Curve
  const top = 690;
  const bottom = 930;
  const pts = art.curve.length > 1 ? art.curve : [0, 1];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const xy = pts.map((v, i): [number, number] => [pad + (i / (pts.length - 1)) * (w - pad * 2), bottom - ((v - min) / span) * (bottom - top)]);
  const first = xy[0] ?? [pad, bottom];
  const last = xy[xy.length - 1] ?? [w - pad, top];
  ctx.beginPath();
  ctx.moveTo(first[0], first[1]);
  xy.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.strokeStyle = tone;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.shadowColor = rgba(tone, 0.7);
  ctx.shadowBlur = 24;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineTo(last[0], bottom + 30);
  ctx.lineTo(first[0], bottom + 30);
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, top, 0, bottom + 30);
  fill.addColorStop(0, rgba(tone, 0.3));
  fill.addColorStop(1, rgba(tone, 0));
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.arc(last[0], last[1], 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.bg2;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Figures
  const rows = art.rows.slice(0, 4);
  const cw = (w - pad * 2 - 24) / 2;
  rows.forEach(([label, value], i) => {
    const x = pad + (i % 2) * (cw + 24);
    const y = 986 + Math.floor(i / 2) * 104;
    roundRect(ctx, x, y, cw, 88, 18);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = rgba(C.blueSoft, 0.22);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.font = body(500, 24);
    ctx.textAlign = "left";
    ctx.fillText(label, x + 26, y + 54);
    ctx.fillStyle = C.text;
    ctx.font = display(700, 29);
    ctx.textAlign = "right";
    ctx.fillText(value, x + cw - 26, y + 55);
  });
  ctx.textAlign = "left";

  // Trader
  const fy = h - 132;
  ctx.save();
  ctx.beginPath();
  ctx.arc(pad + 40, fy + 40, 40, 0, Math.PI * 2);
  ctx.closePath();
  if (assets.avatar) {
    ctx.clip();
    ctx.drawImage(assets.avatar, pad, fy, 80, 80);
  } else {
    ctx.fillStyle = rgba(C.blue, 0.3);
    ctx.fill();
    ctx.fillStyle = C.text;
    ctx.font = display(700, 30);
    ctx.textAlign = "center";
    ctx.fillText(art.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").map((p) => p.charAt(0)).slice(0, 2).join("").toUpperCase(), pad + 40, fy + 51);
  }
  ctx.restore();
  ctx.strokeStyle = rgba(C.blueSoft, 0.6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pad + 40, fy + 40, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = C.text;
  fit(ctx, art.name, art.code ? 420 : 760, (px) => display(700, px), 34);
  ctx.fillText(art.name, pad + 102, fy + 36);
  ctx.fillStyle = C.muted;
  ctx.font = body(500, 23);
  ctx.fillText("Trading with GGFUNDED", pad + 102, fy + 70);

  if (art.code) {
    const bw2 = 330;
    const x = w - pad - bw2;
    ctx.setLineDash([8, 7]);
    roundRect(ctx, x, fy - 4, bw2, 88, 18);
    ctx.fillStyle = rgba(C.orange, 0.1);
    ctx.fill();
    ctx.strokeStyle = rgba(C.orange, 0.8);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = "center";
    ctx.fillStyle = C.muted;
    ctx.font = body(600, 15);
    spaced(ctx, "USE CODE", x + bw2 / 2, fy + 28, 4);
    ctx.fillStyle = C.amber;
    ctx.font = display(800, 34);
    spaced(ctx, art.code, x + bw2 / 2, fy + 66, 3);
    ctx.textAlign = "left";
  }
}

export const canvasBlob = (canvas: HTMLCanvasElement) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));

/** Saves the canvas as a PNG file. Returns false when the browser could not make the image. */
export async function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<boolean> {
  const blob = await canvasBlob(canvas);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
