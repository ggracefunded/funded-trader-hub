import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { z } from "zod";

import { PageHero, PublicLayout } from "@/components/layout/PublicLayout";
import { FaqList } from "@/components/marketing/FaqList";
import { EmptyState, Note } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { faqCategories, faqItems } from "@/data/faq";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/faq")({
  validateSearch: z.object({ q: z.string().optional().catch(undefined), category: z.string().optional().catch(undefined) }),
  head: () => pageHead("FAQ", "GGFUNDED FAQ: plans, drawdown, profit targets, Pay Later and rewards."),
  component: Faq,
});

function Faq() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? "");
  const category = faqCategories.find((c) => c === search.category) ?? "All";

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return faqItems.filter((f) => (category === "All" || f.category === category) && (!term || `${f.question} ${f.answer}`.toLowerCase().includes(term)));
  }, [q, category]);

  const setCategory = (c: string) => navigate({ to: ".", search: (prev) => ({ ...prev, category: c === "All" ? undefined : c }), replace: true, resetScroll: false });
  const onSearch = (value: string) => {
    setQ(value);
    navigate({ to: ".", search: (prev) => ({ ...prev, q: value.trim() ? value : undefined }), replace: true, resetScroll: false });
  };

  return (
    <PublicLayout>
      <PageHero eyebrow="FAQ" title="The questions you'd ask before you buy" description="Search or browse by topic.">
        <div className="relative mt-8 max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search questions" placeholder="Search questions, e.g. drawdown" value={q} onChange={(e) => onSearch(e.target.value)} className="h-12 bg-surface pl-10 text-base" />
        </div>
      </PageHero>
      <div className="container-page max-w-4xl pb-16">
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          {["All", ...faqCategories].map((c) => (
            <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className={cn("rounded-full border px-4 py-1.5 text-sm transition-colors", c === category ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground")}>
              {c}
            </button>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
          {items.length} {items.length === 1 ? "question" : "questions"}
        </p>
        <div className="mt-3">
          {items.length > 0 ? (
            <FaqList items={items} />
          ) : (
            <div className="rounded-lg border border-border bg-surface">
              <EmptyState
                icon={SearchX}
                title="No questions match your search"
                description="Try a different word, or clear the search to see everything."
                action={
                  <Button variant="outline" onClick={() => { setQ(""); navigate({ to: ".", search: {}, replace: true, resetScroll: false }); }}>
                    Clear search
                  </Button>
                }
              />
            </div>
          )}
        </div>
        <Note className="mt-8">Final wording depends on the terms approved by legal counsel.</Note>
        <p className="mt-6 text-sm text-muted-foreground">
          Still have a question?{" "}
          <Link to="/contact" className="text-primary-soft underline-offset-4 hover:underline">
            Contact support
          </Link>
        </p>
      </div>
    </PublicLayout>
  );
}
