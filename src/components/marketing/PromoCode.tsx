import { useState, type FormEvent } from "react";
import { BadgePercent, Check, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usdAuto } from "@/lib/format";
import { challengeFee, getModel, listFee, promoPct } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { ModelId, PlanId } from "@/types";

/** Price of one account right now: the discounted fee while the coupon is applied, the list price once it is removed. */
export function usePrice() {
  const { config } = useAppState();
  const { data } = useTrader();
  const applied = data.promoApplied;
  return {
    applied,
    code: config.promo.code,
    price(planId: PlanId, size: number, modelId: ModelId = "two-step") {
      const fee = challengeFee(config, planId, size, modelId);
      const list = listFee(config, planId, size, modelId);
      if (fee === null || list === null) return null;
      return { list, fee: applied ? fee : list, pct: applied ? promoPct(config, modelId) : 0 };
    },
    /** Lowest price for a challenge type across plans and sizes. */
    from(modelId: ModelId) {
      const all = config.sizes.flatMap((s) => config.plans.map((p) => (applied ? challengeFee(config, p.id, s.size, modelId) : listFee(config, p.id, s.size, modelId)))).filter((f): f is number => f !== null);
      return all.length ? Math.min(...all) : 0;
    },
  };
}

/** A price with its before-discount price struck through while the coupon is applied. */
export function PriceTag({ list, fee, className, listClassName }: { list: number; fee: number; className?: string; listClassName?: string }) {
  return (
    <span className={cn("tabular inline-flex flex-wrap items-baseline gap-x-1.5", className)}>
      {list > fee && (
        <s className={cn("text-[0.8em] font-normal text-muted-foreground", listClassName)}>
          <span className="sr-only">Was </span>
          {usdAuto(list)}
        </s>
      )}
      <span>{usdAuto(fee)}</span>
    </span>
  );
}

/**
 * The coupon row. The code is applied automatically and shown as applied; the buyer can remove it
 * and type it back in.
 */
export function PromoCode({ modelId, className }: { modelId: ModelId; className?: string }) {
  const { config } = useAppState();
  const { data, applyPromo, removePromo } = useTrader();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const code = config.promo.code;
  const off = promoPct(config, modelId);
  const modelName = getModel(config, modelId).name;

  if (data.promoApplied) {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border border-success/40 bg-success/10 px-3 py-2.5", className)}>
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success/20 text-success">
            <Check className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              <span className="tabular tracking-wide">{code}</span> applied
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {off}% off {modelName}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 text-muted-foreground hover:text-danger"
          onClick={() => {
            removePromo();
            setInput("");
            setError(null);
            toast("Discount code removed");
          }}
        >
          <X /> Remove
        </Button>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!input.trim()) return setError("Enter a discount code");
    if (!applyPromo(input)) return setError("That code is not valid");
    setError(null);
    toast.success(`${code} applied`);
  };

  return (
    <div className={className}>
      {/* A div, not a form: this row also sits inside the checkout form. */}
      <div role="group" aria-label="Discount code" className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <BadgePercent className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Discount code"
            placeholder="Discount code"
            autoCapitalize="characters"
            autoComplete="off"
            className="pl-9 uppercase placeholder:normal-case"
            value={input}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              setInput(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit(e);
            }}
          />
        </div>
        <Button type="button" variant="outline" onClick={submit}>
          Apply
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-danger">{error}</p>
      ) : (
        <p className="mt-1.5 text-xs text-muted-foreground">
          <button type="button" className="font-semibold text-primary-soft underline-offset-4 hover:underline" onClick={() => { applyPromo(code); toast.success(`${code} applied`); }}>
            Use {code}
          </button>{" "}
          for {off}% off {modelName}.
        </p>
      )}
    </div>
  );
}
