import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAppState } from "@/store/app-state";

import { Logo } from "./Logo";

const nav = [
  { to: "/challenges", label: "Challenges" },
  { to: "/how-it-works", label: "How it Works" },
  { to: "/about", label: "About" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { session, config } = useAppState();
  const [open, setOpen] = useState(false);
  const account = session ? (
    <Button asChild variant="glass">
      <Link to={session.role === "admin" ? "/admin" : "/dashboard"}>{session.role === "admin" ? "Admin" : "Dashboard"}</Link>
    </Button>
  ) : (
    <Button asChild variant="glass">
      <Link to="/login">Log In</Link>
    </Button>
  );

  return (
    <>
      <div className="border-b border-border/60 bg-surface text-center text-xs sm:text-sm">
        <Link to="/challenges" search={{ pay: "later" }} className="container-page flex items-center justify-center gap-2 py-2.5 text-muted-foreground transition-colors hover:text-foreground">
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary-soft">Pay Later</span>
          <span>
            Start any challenge for <span className="font-semibold text-foreground">${config.payLater.activationFeeUsd}</span>. Pay the rest only after you pass
          </span>
          <ArrowRight className="size-3.5 shrink-0" />
        </Link>
      </div>
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="glass-card mx-auto flex h-16 w-full max-w-[76rem] items-center justify-between gap-4 rounded-full bg-background/70 pl-5 pr-2.5 sm:pl-7">
          <Link to="/" aria-label="GGFUNDED home" className="shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground bg-foreground/10" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">{account}</div>
            <Button asChild variant="white" className="hidden px-5 sm:inline-flex">
              <Link to="/checkout">Get Funded</Link>
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="glass" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86vw] max-w-sm border-border bg-surface">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
                <div className="flex h-full flex-col gap-6 p-6">
                  <Logo />
                  <nav aria-label="Mobile" className="flex flex-col">
                    {nav.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="border-b border-border/60 py-3.5 text-base text-muted-foreground hover:text-foreground"
                        activeProps={{ className: "text-foreground" }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                  <div className="mt-auto grid gap-2" onClick={() => setOpen(false)}>
                    {account}
                    <Button asChild variant="cta" size="lg">
                      <Link to="/checkout">Get Funded</Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
