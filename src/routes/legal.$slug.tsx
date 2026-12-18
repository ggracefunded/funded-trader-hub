import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { PageHero, PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { legalPages } from "@/config/brand";
import { legalDocs, legalIntro, legalUpdated } from "@/data/legal";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/legal/$slug")({
  loader: ({ params }) => {
    const page = legalPages.find((p) => p.slug === params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(loaderData.title, `${loaderData.title} for GGFUNDED challenges and funded accounts.`)
      : { meta: [{ title: "Not found | GGFUNDED" }, { name: "robots", content: "noindex" }] },
  component: Legal,
  notFoundComponent: () => (
    <PublicLayout>
      <div className="container-page pb-24 pt-40 text-center">
        <h1 className="text-3xl font-semibold">Document not found</h1>
        <p className="mt-2 text-muted-foreground">That legal document does not exist.</p>
        <Button asChild className="mt-6">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </PublicLayout>
  ),
  errorComponent: () => (
    <PublicLayout>
      <div className="container-page pb-24 pt-40 text-center">
        <h1 className="text-3xl font-semibold">This document did not load</h1>
        <Button asChild className="mt-6">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </PublicLayout>
  ),
});

function Legal() {
  const page = Route.useLoaderData();
  return (
    <PublicLayout>
      <PageHero eyebrow="Legal" title={page.title} description={legalIntro[page.slug] ?? ""} />
      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Legal documents" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {legalPages.map((p) => (
            <Link key={p.slug} to="/legal/$slug" params={{ slug: p.slug }} className={cn("shrink-0 rounded-md px-3 py-2 text-sm transition-colors", p.slug === page.slug ? "bg-surface-2 text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {p.title}
            </Link>
          ))}
        </nav>
        <article className="max-w-3xl">
          <p className="text-sm text-muted-foreground">Last updated: {legalUpdated}</p>
          <div className="mt-6 space-y-9">
            {(legalDocs[page.slug] ?? []).map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold">{section.heading}</h2>
                <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
                  {section.body.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </PublicLayout>
  );
}
