import { createFileRoute } from "@tanstack/react-router";

import { TraderShell } from "@/components/dashboard/TraderShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [...pageHead("Trader dashboard", "Your GGFUNDED trading accounts, rewards, statistics and tools.").meta, { name: "robots", content: "noindex" }] }),
  component: TraderShell,
});
