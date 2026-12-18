import { Link } from "@tanstack/react-router";

import { brand, legalPages } from "@/config/brand";

import { Logo } from "./Logo";

const cols = [
  {
    title: "Trading",
    links: [
      { to: "/challenges", label: "Challenges" },
      { to: "/how-it-works", label: "How it Works" },
      { to: "/checkout", label: "Get Funded" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
      { to: "/faq", label: "FAQ" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Traders",
    links: [
      { to: "/login", label: "Log In" },
      { to: "/register", label: "Create account" },
      { to: "/trading", label: "Terminal preview" },
    ],
  },
] as const;

/** The one place the legal small print lives. Pages do not repeat it in their own copy. */
export function RiskDisclosure({ className }: { className?: string }) {
  return <p className={className ?? "text-xs leading-relaxed text-muted-foreground"}>{brand.riskDisclosure}</p>;
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="container-page py-16">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div className="sm:col-span-2 md:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">Our capital, your profits. Get funded from $15 and keep 80% of what you make.</p>
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <h3 className="font-sans text-sm font-semibold tracking-normal">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-muted-foreground transition-colors hover:text-foreground">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="font-sans text-sm font-semibold tracking-normal">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {legalPages.map((p) => (
                <li key={p.slug}>
                  <Link to="/legal/$slug" params={{ slug: p.slug }} className="text-muted-foreground transition-colors hover:text-foreground">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-14 border-t border-border pt-8">
          <RiskDisclosure className="max-w-4xl text-xs leading-relaxed text-muted-foreground/80" />
          <p className="mt-5 text-xs text-muted-foreground">© {brand.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
