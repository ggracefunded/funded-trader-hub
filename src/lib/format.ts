export const usd = (n: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);

export const usd0 = (n: number) => usd(n, 0);

/** Whole dollars when the amount is whole, cents otherwise. */
export const usdAuto = (n: number) => (Number.isInteger(n) ? usd(n, 0) : usd(n));

export const signedUsd = (n: number) => `${n >= 0 ? "+" : "−"}${usd(Math.abs(n))}`;

export const pct = (n: number, digits = 2) => `${n.toFixed(digits)}%`;

export const sizeLabel = (size: number) => (size >= 1000 ? `$${size / 1000}K` : `$${size}`);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n: number) => String(n).padStart(2, "0");

/** UTC formatting done by hand so server and browser output always match. */
export const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()] ?? ""} ${d.getUTCFullYear()}`;
};

export const fmtDateTime = (iso: string) => {
  const d = new Date(iso);
  return `${fmtDate(iso)}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
};

export const fmtPrice = (n: number, digits: number) => n.toFixed(digits);

export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
