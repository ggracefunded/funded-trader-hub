import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Award, BadgeCheck, BarChart3, Bell, CalendarDays, ChevronRight, CircleHelp, FileSignature, GalleryVerticalEnd, GraduationCap, Handshake, History, Home, LayoutGrid, Megaphone, PlayCircle, ReceiptText, Repeat2, Settings, ShieldCheck, Star, Swords, Tag, Target, Trophy, Users, Wallet, WalletCards, Wrench } from "lucide-react";

import { AppShell, type ShellNavSection } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { announcements, notifications } from "@/data/dashboard";
import { fmtDate } from "@/lib/format";
import { publicName } from "@/lib/public-name";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";

import { Avatar, ProfileDialog } from "./ProfileDialog";

const sections: ShellNavSection[] = [
  {
    label: "Main menu",
    items: [
      { to: "/dashboard", label: "Home", icon: Home, exact: true },
      { to: "/dashboard/recaps", label: "Recaps", icon: GalleryVerticalEnd },
      { to: "/dashboard/rewards", label: "Rewards", icon: Star, badge: "Season" },
      { to: "/dashboard/payouts", label: "Withdrawal", icon: Wallet },
      { to: "/dashboard/communities", label: "Communities", icon: Users },
      { to: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
      { to: "/dashboard/competitions", label: "Competitions", icon: Swords },
      { to: "/dashboard/offers", label: "My Offers", icon: Tag, badge: "2" },
      { to: "/dashboard/transparency", label: "Transparency", icon: ShieldCheck },
      { to: "/dashboard/orders", label: "Order History", icon: ReceiptText },
      { to: "/dashboard/copier", label: "Trade Copier", icon: Repeat2 },
    ],
  },
  {
    label: "Accounts",
    items: [
      { to: "/dashboard/accounts", label: "My accounts", icon: WalletCards },
      { to: "/dashboard/objectives", label: "Objectives", icon: Target },
      { to: "/dashboard/history", label: "Trading history", icon: History },
    ],
  },
  { label: "Contracts", items: [{ to: "/dashboard/contracts", label: "Contracts", icon: FileSignature }] },
  {
    label: "Performance",
    items: [
      { to: "/dashboard/stats", label: "My Stats", icon: BarChart3 },
      { to: "/dashboard/track-record", label: "Track Record", icon: BadgeCheck },
      { to: "/dashboard/certificates", label: "Certificates", icon: Award },
    ],
  },
  {
    label: "Resources",
    items: [
      { to: "/dashboard/university", label: "University", icon: GraduationCap },
      { to: "/dashboard/affiliate", label: "Become an Affiliate", icon: Handshake },
      { to: "/dashboard/rules", label: "Rules & FAQ", icon: CircleHelp },
    ],
  },
  {
    label: "Tools",
    items: [
      { to: "/dashboard/tools", label: "All Tools", icon: LayoutGrid },
      { to: "/dashboard/calendar", label: "Economic Calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Utilities",
    items: [
      { to: "/dashboard/utilities", label: "Utilities", icon: Wrench },
      { to: "/dashboard/tutorial", label: "Tutorial", icon: PlayCircle, badge: "New" },
      { to: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

/** Announcements sliding across the top. The list is repeated so the loop has no gap. */
function Ticker() {
  const { config } = useAppState();
  const items = announcements(config);
  return (
    <div className="flex items-center overflow-hidden border-b border-border bg-surface/80 text-sm">
      <span className="z-10 flex shrink-0 items-center gap-1.5 self-stretch border-r border-border bg-surface px-3 py-2 text-xs font-semibold uppercase tracking-wider text-orange">
        <Megaphone className="size-3.5" /> <span className="hidden sm:inline">News</span>
      </span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <ul className="animate-ticker flex w-max items-center py-2" aria-label="Announcements">
          {[...items, ...items].map((text, i) => (
            <li key={i} aria-hidden={i >= items.length} className="flex items-center whitespace-nowrap px-6 text-muted-foreground">
              <span className="mr-6 size-1.5 rounded-full bg-orange" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Notifications() {
  const { data, patch } = useTrader();
  const unread = notifications.filter((n) => !data.notificationsRead.includes(n.id)).length;
  return (
    <Popover onOpenChange={(open) => !open && unread > 0 && patch({ notificationsRead: notifications.map((n) => n.id) })}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
          <Bell />
          {unread > 0 && <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-orange text-[10px] font-bold text-orange-foreground">{unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 border-border bg-surface p-0">
        <p className="border-b border-border px-4 py-3 text-sm font-semibold">Notifications</p>
        <ul className="divide-y divide-border">
          {notifications.map((n) => (
            <li key={n.id}>
              <Link to={n.to} className="block px-4 py-3 transition-colors hover:bg-surface-2">
                <p className="flex items-center gap-2 text-sm font-medium">
                  {!data.notificationsRead.includes(n.id) && <span className="size-1.5 shrink-0 rounded-full bg-orange" />}
                  {n.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/80">{fmtDate(n.at)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** The trader area: grouped menu, announcements, notifications and the profile window. */
export function TraderShell() {
  const { session } = useAppState();
  const { data } = useTrader();
  const [profileOpen, setProfileOpen] = useState(false);
  const shown = publicName(data.profile, session?.name ?? "Trader");

  return (
    <>
      <AppShell
        role="trader"
        sections={sections}
        ticker={<Ticker />}
        sideTop={
          <Button asChild variant="cta" className="w-full">
            <Link to="/checkout">New Challenge</Link>
          </Button>
        }
        sideUser={(close) => (
          <button
            type="button"
            onClick={() => {
              close?.();
              setProfileOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Avatar />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{session?.name}</span>
              <span className="block truncate text-xs text-muted-foreground">Public name: {shown}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </button>
        )}
        headerEnd={
          <>
            <Notifications />
            <button type="button" aria-label="Open your profile" onClick={() => setProfileOpen(true)} className="rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar />
            </button>
          </>
        }
      />
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}
