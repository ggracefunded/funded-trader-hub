import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { EagleMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { season } from "@/lib/season";
import { promoPct } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { useAppState } from "@/store/app-state";

const tag = "inline-block -skew-x-12 bg-orange px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-orange-foreground";
const big = "font-display font-extrabold leading-[0.85] tracking-tighter";

/** Rotating banners on the dashboard home. Drawn in code so they always match the configured offers. */
export function PromoCarousel() {
  const { config } = useAppState();
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const two = promoPct(config, "two-step");
  const one = promoPct(config, "one-step");

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => api.scrollNext(), 6000);
    return () => window.clearInterval(id);
  }, [api, paused]);

  const slides = [
    {
      caption: `${config.promo.code}: up to ${Math.max(two, one)}% off, already applied`,
      body: (
        <div className="relative flex h-full items-center justify-between gap-4 overflow-hidden bg-linear-to-br from-orange/35 via-surface-2 to-background p-5 sm:p-7">
          <div className="min-w-0">
            <span className={tag}>New Year sale</span>
            <p className={cn(big, "mt-3 text-6xl sm:text-7xl")}>
              {Math.max(two, one)}%<span className="ml-2 text-3xl text-orange sm:text-4xl">OFF</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {two}% off Two-Step · {one}% off One-Step and Instant Funding
            </p>
          </div>
          <div className="shrink-0 space-y-3 text-center">
            <div className="rounded-xl border border-dashed border-orange/70 bg-background/50 px-4 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Code applied</p>
              <p className="tabular font-display text-xl font-extrabold text-orange sm:text-2xl">{config.promo.code}</p>
            </div>
            <Button asChild variant="white" size="sm" className="w-full">
              <Link to="/checkout">Get Funded <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      ),
    },
    {
      caption: `${season.name}: trade, earn points, climb the tiers`,
      body: (
        <div className="relative flex h-full items-center justify-between gap-4 overflow-hidden bg-linear-to-br from-primary/45 via-surface-2 to-background p-5 sm:p-7">
          <div className="min-w-0">
            <span className={tag}>Season pass</span>
            <p className={cn(big, "mt-3 text-4xl uppercase sm:text-5xl")}>
              Trade. Earn.
              <br />
              <span className="text-primary-soft">Climb.</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Points on every trade, challenge and reward.</p>
          </div>
          <div className="shrink-0 space-y-3 text-center">
            <div className="flex gap-1.5">
              {season.tiers.map((t) => (
                <div key={t.name} className="rounded-lg border border-primary/50 bg-background/50 px-2.5 py-2">
                  <p className="tabular font-display text-lg font-extrabold">{t.multiplier}x</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t.name.replace(" Max", "")}</p>
                </div>
              ))}
            </div>
            <Button asChild variant="white" size="sm" className="w-full">
              <Link to="/dashboard/rewards">Start earning <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      ),
    },
    {
      caption: `Start any challenge for $${config.payLater.activationFeeUsd} with Pay Later`,
      body: (
        <div className="relative flex h-full items-center justify-between gap-4 overflow-hidden bg-linear-to-br from-success/25 via-surface-2 to-background p-5 sm:p-7">
          <div className="min-w-0">
            <span className={tag}>Pay Later</span>
            <p className={cn(big, "mt-3 text-6xl sm:text-7xl")}>
              ${config.payLater.activationFeeUsd}
              <span className="ml-2 text-2xl uppercase text-success sm:text-3xl">to start</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Pay the rest of the fee only after you pass.</p>
          </div>
          <div className="shrink-0 space-y-3 text-center">
            <EagleMark className="mx-auto size-16" />
            <Button asChild variant="white" size="sm">
              <Link to="/checkout" search={{ pay: "later" }}>Start for ${config.payLater.activationFeeUsd} <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      <Carousel setApi={setApi} opts={{ loop: true }} aria-label="Offers and news" className="overflow-hidden rounded-xl border border-border shadow-card">
        <CarouselContent className="ml-0">
          {slides.map((s) => (
            <CarouselItem key={s.caption} className="h-56 pl-0 sm:h-60">
              {s.body}
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 size-8 border-border bg-background/70" />
        <CarouselNext className="right-2 size-8 border-border bg-background/70" />
      </Carousel>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="min-w-0 truncate font-display text-sm font-bold uppercase tracking-wide">{slides[index]?.caption}</p>
        <div className="flex shrink-0 gap-1.5">
          {slides.map((s, i) => (
            <button key={s.caption} type="button" aria-label={`Show banner ${i + 1}`} aria-current={i === index} onClick={() => api?.scrollTo(i)} className={cn("h-1.5 rounded-full transition-all", i === index ? "w-6 bg-orange" : "w-1.5 bg-muted-foreground/50 hover:bg-muted-foreground")} />
          ))}
        </div>
      </div>
    </div>
  );
}
