import { cn } from "@/lib/utils";

/** Eagle mark. A plain file in public/brand, so it works on any host. */
export function EagleMark({ className }: { className?: string }) {
  return <img src="/brand/ggfunded-eagle.png" alt="" width={64} height={64} className={cn("size-8", className)} />;
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <EagleMark className="size-8 shrink-0" />
      <span className="font-display text-lg font-extrabold tracking-tight">
        <span className="text-primary-soft">GG</span>FUNDED
      </span>
    </span>
  );
}
