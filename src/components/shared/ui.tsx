import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Info } from "lucide-react";

import { cn } from "@/lib/utils";
import { statusLabels } from "@/lib/rules";
import type { AccountStatus, PayoutStatus, TicketPriority, TicketStatus, Trader } from "@/types";

export type Tone = "blue" | "green" | "red" | "amber" | "orange" | "neutral";

const toneClass: Record<Tone, string> = {
  blue: "border-primary/40 bg-primary/10 text-primary-soft",
  green: "border-success/40 bg-success/10 text-success",
  red: "border-danger/40 bg-danger/10 text-danger",
  amber: "border-warning/40 bg-warning/10 text-warning",
  orange: "border-orange/40 bg-orange/10 text-orange",
  neutral: "border-border bg-surface-2 text-muted-foreground",
};

export function Pill({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", toneClass[tone], className)}>
      {children}
    </span>
  );
}

const accountTone: Record<AccountStatus, Tone> = {
  active: "blue",
  review: "amber",
  payment_required: "orange",
  funded: "green",
  breached: "red",
  suspended: "amber",
  closed: "neutral",
};

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <Pill tone={accountTone[status]}>
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </Pill>
  );
}

export const traderTone: Record<Trader["status"], Tone> = { active: "green", inactive: "neutral", suspended: "amber" };

const payoutTone: Record<PayoutStatus, Tone> = { pending: "amber", approved: "blue", completed: "green", rejected: "red" };
export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  return <Pill tone={payoutTone[status]} className="capitalize">{status}</Pill>;
}

const ticketTone: Record<TicketStatus, Tone> = { open: "blue", pending: "amber", resolved: "green" };
export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <Pill tone={ticketTone[status]} className="capitalize">{status}</Pill>;
}
const priorityTone: Record<TicketPriority, Tone> = { low: "neutral", medium: "amber", high: "red" };
export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <Pill tone={priorityTone[priority]} className="capitalize">{priority}</Pill>;
}

export function Panel({ title, description, action, children, className, bodyClassName }: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn("rounded-lg border border-border bg-surface shadow-card", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({ label, value, hint, icon: Icon, tone = "neutral" }: { label: string; value: ReactNode; hint?: ReactNode; icon?: LucideIcon; tone?: Tone }) {
  const valueTone = tone === "green" ? "text-success" : tone === "red" ? "text-danger" : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2 text-primary-soft">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className={cn("tabular mt-3 font-display text-2xl font-semibold", valueTone)}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const barTone: Record<Tone, string> = {
  blue: "bg-primary",
  green: "bg-success",
  red: "bg-danger",
  amber: "bg-warning",
  orange: "bg-orange",
  neutral: "bg-muted-foreground",
};

export function Meter({ value, tone = "blue", label, className }: { value: number; tone?: Tone; label: string; className?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-2", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", barTone[tone])} style={{ width: `${v}%` }} />
    </div>
  );
}

/** Tone for a loss limit: calm until most of the room is used. */
export const riskTone = (progress: number): Tone => (progress >= 80 ? "red" : progress >= 50 ? "amber" : "green");

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-surface-2 text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Small honest label for anything that is sample, draft or placeholder. */
export function Note({ children, tone = "neutral", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 rounded-md border px-3 py-2 text-xs leading-relaxed", toneClass[tone], className)}>
      <Info className="mt-0.5 size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Pnl({ value, children, className }: { value: number; children: ReactNode; className?: string }) {
  return <span className={cn("tabular", value > 0 ? "text-success" : value < 0 ? "text-danger" : "text-muted-foreground", className)}>{children}</span>;
}
