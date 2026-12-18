import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";

import { Field } from "@/components/shared/form";
import { Note, PageHeader, Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageHead } from "@/lib/seo";
import { fieldErrors } from "@/lib/validation";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => pageHead("Profile & settings", "Personal details, password, notifications, preferences and security for your demo profile."),
  component: Settings,
});

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(160),
  country: z.string().trim().max(60),
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/, "Use digits, spaces and + only"),
});
const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "New password must be at least 8 characters").max(100),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { path: ["confirm"], message: "Passwords do not match" });

const saved = () => toast.success("Saved for this demo session only");

function ToggleRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div>
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function Settings() {
  const { session, signIn } = useAppState();
  const [profile, setProfile] = useState({ name: session?.name ?? "", email: session?.email ?? "", country: "", phone: "" });
  const [pErr, setPErr] = useState<Record<string, string>>({});
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});
  const [notify, setNotify] = useState({ account: true, drawdown: true, payouts: true, news: false });
  const [prefs, setPrefs] = useState({ timezone: "UTC", dateFormat: "DD MMM YYYY", landing: "overview" });
  const [twoFactor, setTwoFactor] = useState(false);
  const [alerts, setAlerts] = useState(true);

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(profile);
    if (!parsed.success) return setPErr(fieldErrors(parsed.error));
    setPErr({});
    if (session) signIn({ ...session, name: parsed.data.name, email: parsed.data.email });
    saved();
  };
  const savePassword = (e: FormEvent) => {
    e.preventDefault();
    const parsed = passwordSchema.safeParse(pw);
    if (!parsed.success) return setPwErr(fieldErrors(parsed.error));
    setPwErr({});
    setPw({ current: "", next: "", confirm: "" });
    toast.success("Demo: password form accepted. No password is stored.");
  };

  return (
    <>
      <PageHeader title="Profile & settings" description="Manage your details and how the dashboard behaves." />
      <Note className="mb-6">Demo profile. Changes stay in this browser and are not saved to any server.</Note>
      <Tabs defaultValue="personal">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="personal" className="mt-5">
          <Panel title="Personal details" className="max-w-2xl">
            <form onSubmit={saveProfile} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Full name" error={pErr["name"]}>
                <Input id="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} autoComplete="name" />
              </Field>
              <Field id="email" label="Email address" error={pErr["email"]}>
                <Input id="email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} autoComplete="email" />
              </Field>
              <Field id="country" label="Country of residence" error={pErr["country"]}>
                <Input id="country" value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })} autoComplete="country-name" />
              </Field>
              <Field id="phone" label="Phone (optional)" error={pErr["phone"]}>
                <Input id="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} autoComplete="tel" />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit">Save changes</Button>
              </div>
            </form>
          </Panel>
        </TabsContent>

        <TabsContent value="password" className="mt-5">
          <Panel title="Change password" className="max-w-md">
            <form onSubmit={savePassword} noValidate className="space-y-4">
              <Field id="current" label="Current password" error={pwErr["current"]}>
                <Input id="current" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
              </Field>
              <Field id="next" label="New password" error={pwErr["next"]} hint="At least 8 characters">
                <Input id="next" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              </Field>
              <Field id="confirm" label="Confirm new password" error={pwErr["confirm"]}>
                <Input id="confirm" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
              </Field>
              <Button type="submit">Update password</Button>
            </form>
          </Panel>
        </TabsContent>

        <TabsContent value="notifications" className="mt-5">
          <Panel title="Email notifications" className="max-w-2xl">
            <div className="divide-y divide-border">
              <ToggleRow id="n-account" label="Account status changes" hint="Passed, under review, breached and similar updates." checked={notify.account} onChange={(v) => { setNotify({ ...notify, account: v }); saved(); }} />
              <ToggleRow id="n-dd" label="Drawdown warnings" hint="When most of a daily or maximum limit has been used." checked={notify.drawdown} onChange={(v) => { setNotify({ ...notify, drawdown: v }); saved(); }} />
              <ToggleRow id="n-pay" label="Reward request updates" hint="When a request is approved, completed or rejected." checked={notify.payouts} onChange={(v) => { setNotify({ ...notify, payouts: v }); saved(); }} />
              <ToggleRow id="n-news" label="Product news" hint="New account sizes and features." checked={notify.news} onChange={(v) => { setNotify({ ...notify, news: v }); saved(); }} />
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="preferences" className="mt-5">
          <Panel title="Preferences" className="max-w-2xl">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="timezone" label="Time zone">
                <Select value={prefs.timezone} onValueChange={(v) => { setPrefs({ ...prefs, timezone: v }); saved(); }}>
                  <SelectTrigger id="timezone"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["UTC", "Africa/Lagos", "Europe/London", "America/New_York", "Asia/Dubai", "Asia/Tokyo"].map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field id="dateFormat" label="Date format">
                <Select value={prefs.dateFormat} onValueChange={(v) => { setPrefs({ ...prefs, dateFormat: v }); saved(); }}>
                  <SelectTrigger id="dateFormat"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["DD MMM YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field id="landing" label="Open dashboard on" className="sm:col-span-2">
                <Select value={prefs.landing} onValueChange={(v) => { setPrefs({ ...prefs, landing: v }); saved(); }}>
                  <SelectTrigger id="landing"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="overview">Overview</SelectItem>
                    <SelectItem value="accounts">My accounts</SelectItem>
                    <SelectItem value="objectives">Objectives</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Preview of the options. In this demo, dates and times are always shown in UTC.</p>
          </Panel>
        </TabsContent>

        <TabsContent value="security" className="mt-5">
          <Panel title="Security" className="max-w-2xl">
            <div className="divide-y divide-border">
              <ToggleRow id="s-2fa" label="Two-step verification" hint="Ask for a code as well as your password when signing in." checked={twoFactor} onChange={(v) => { setTwoFactor(v); toast.success(v ? "Demo: two-step verification switched on" : "Demo: two-step verification switched off"); }} />
              <ToggleRow id="s-alerts" label="New sign-in alerts" hint="Email me when my account is opened on a new device." checked={alerts} onChange={(v) => { setAlerts(v); saved(); }} />
            </div>
            <div className="mt-5 rounded-md border border-border bg-background/50 p-4 text-sm">
              <p className="font-medium">This browser</p>
              <p className="text-muted-foreground">Current demo session. Use Sign out in the menu to end it.</p>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </>
  );
}
