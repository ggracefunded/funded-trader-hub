import { createFileRoute } from "@tanstack/react-router";
import { Banknote, LayoutDashboard, LifeBuoy, SlidersHorizontal, Users, WalletCards } from "lucide-react";

import { AppShell, type ShellNavItem } from "@/components/layout/AppShell";
import { pageHead } from "@/lib/seo";

const nav: ShellNavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/traders", label: "Traders", icon: Users },
  { to: "/admin/challenges", label: "Challenges", icon: SlidersHorizontal },
  { to: "/admin/accounts", label: "Accounts", icon: WalletCards },
  { to: "/admin/payouts", label: "Payouts", icon: Banknote },
  { to: "/admin/support", label: "Support tickets", icon: LifeBuoy },
];

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [...pageHead("Admin", "Demo operations console for GGFUNDED.").meta, { name: "robots", content: "noindex" }] }),
  component: () => <AppShell role="admin" nav={nav} />,
});
