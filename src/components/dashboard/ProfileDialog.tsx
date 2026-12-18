import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Facebook, Instagram, Linkedin, LogOut, Pencil, Twitter, Youtube } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Field } from "@/components/shared/form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { socialNetworks } from "@/data/dashboard";
import { fmtDate, initials } from "@/lib/format";
import { squareThumbnail } from "@/lib/image";
import { publicName, shortName, usernameUnlocksAt, validateUsername } from "@/lib/public-name";
import { cn } from "@/lib/utils";
import { fieldErrors } from "@/lib/validation";
import { useAppState } from "@/store/app-state";
import { useTrader } from "@/store/trader-state";
import type { SocialId } from "@/types";

const socialIcon: Record<SocialId, typeof Youtube> = { youtube: Youtube, facebook: Facebook, linkedin: Linkedin, x: Twitter, instagram: Instagram };

/** The trader's picture, or their initials when none is set. */
export function Avatar({ className }: { className?: string }) {
  const { session } = useAppState();
  const { data } = useTrader();
  return data.profile.avatar ? (
    <img src={data.profile.avatar} alt="" className={cn("size-9 shrink-0 rounded-full object-cover", className)} />
  ) : (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary-soft", className)}>{initials(session?.name ?? "T")}</span>
  );
}

const detailsSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(160),
  country: z.string().trim().max(60, "Too long"),
  phone: z.string().trim().max(30, "Too long").regex(/^[+\d\s()-]*$/, "Use digits, spaces and + only"),
  address1: z.string().trim().max(120, "Too long"),
  address2: z.string().trim().max(120, "Too long"),
});
const handleSchema = z.string().trim().min(2, "Enter your handle").max(50, "Handle is too long").regex(/^[A-Za-z0-9._-]+$/, "Letters, numbers, periods, dashes and underscores only");

const box = "rounded-xl border border-border bg-background/50 p-4 sm:p-5";

export function ProfileDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { session, signIn, signOut } = useAppState();
  const { data, setProfile } = useTrader();
  const p = data.profile;
  const realName = session?.name ?? "";

  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState({ name: "", email: "", country: "", phone: "", address1: "", address2: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mode, setMode] = useState(p.publicNameMode);
  const [username, setUsername] = useState(p.username);
  const [nameError, setNameError] = useState<string | null>(null);
  const [handles, setHandles] = useState<Partial<Record<SocialId, string>>>({});
  const [handleErrors, setHandleErrors] = useState<Partial<Record<SocialId, string>>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  // Start every opening from what is saved.
  useEffect(() => {
    if (!open) return;
    setEditing(false);
    setErrors({});
    setMode(p.publicNameMode);
    setUsername(p.username);
    setNameError(null);
    setHandles({});
    setHandleErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!session) return null;

  const startEdit = () => {
    setDetails({ name: session.name, email: session.email, country: p.country, phone: p.phone, address1: p.address1, address2: p.address2 });
    setErrors({});
    setEditing(true);
  };
  const saveDetails = (e: FormEvent) => {
    e.preventDefault();
    const parsed = detailsSchema.safeParse(details);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    const { name, email, ...rest } = parsed.data;
    signIn({ ...session, name, email });
    setProfile(rest);
    setEditing(false);
    toast.success("Profile updated");
  };

  const unlock = usernameUnlocksAt(p.usernameChangedAt, Date.now());
  const nameChanged = username.trim() !== p.username;
  const dirty = mode !== p.publicNameMode || (mode === "username" && nameChanged);
  const savePublicName = () => {
    if (mode === "real") {
      setProfile({ publicNameMode: "real" });
      return toast.success(`You now appear as ${shortName(realName)}`);
    }
    const next = username.trim();
    const problem = validateUsername(next);
    if (problem) return setNameError(problem);
    if (nameChanged && p.username && unlock) return setNameError(`You can change your username again on ${fmtDate(unlock.toISOString())}`);
    setNameError(null);
    setProfile({ publicNameMode: "username", username: next, ...(nameChanged ? { usernameChangedAt: new Date().toISOString() } : {}) });
    toast.success(`You now appear as ${next}`);
  };

  const pickPicture = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Choose an image file");
    if (file.size > 8 * 1024 * 1024) return void toast.error("Choose an image smaller than 8 MB");
    try {
      setProfile({ avatar: await squareThumbnail(file) });
      toast.success("Profile picture updated");
    } catch {
      toast.error("That image could not be read. Try another one.");
    }
  };

  const connect = (id: SocialId) => {
    const parsed = handleSchema.safeParse((handles[id] ?? "").replace(/^@/, ""));
    if (!parsed.success) return setHandleErrors((h) => ({ ...h, [id]: parsed.error.issues[0]?.message ?? "Enter your handle" }));
    setHandleErrors((h) => ({ ...h, [id]: undefined }));
    setProfile({ socials: { ...p.socials, [id]: parsed.data } });
    toast.success("Handle connected");
  };
  const disconnect = (id: SocialId) => {
    const next = { ...p.socials };
    delete next[id];
    setProfile({ socials: next });
    setHandles((h) => ({ ...h, [id]: "" }));
    toast("Handle removed");
  };

  const rows: [string, string][] = [
    ["Full name", session.name],
    ["Email", session.email],
    ["Country", p.country],
    ["Phone", p.phone],
    ["Address line 1", p.address1],
    ["Address line 2", p.address2],
  ];
  const input = (id: keyof typeof details) => ({ id: `pf-${id}`, value: details[id], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDetails((d) => ({ ...d, [id]: e.target.value })), "aria-invalid": Boolean(errors[id]) });
  const radio = "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto border-border bg-surface">
        <DialogHeader>
          <DialogTitle>Your profile</DialogTitle>
          <DialogDescription>Personal details, public name, picture and social handles.</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-4">
          <Avatar className="size-16 text-lg" />
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold">{session.name}</p>
            <p className="truncate text-sm text-muted-foreground">{session.email}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Public name: <span className="font-semibold text-foreground">{publicName(p, realName)}</span>
            </p>
          </div>
        </div>

        <section className={box}>
          {editing ? (
            <form onSubmit={saveDetails} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field id="pf-name" label="Full name" error={errors["name"]}><Input {...input("name")} autoComplete="name" /></Field>
              <Field id="pf-email" label="Email" error={errors["email"]}><Input {...input("email")} type="email" autoComplete="email" /></Field>
              <Field id="pf-country" label="Country" error={errors["country"]}><Input {...input("country")} autoComplete="country-name" /></Field>
              <Field id="pf-phone" label="Phone" error={errors["phone"]}><Input {...input("phone")} type="tel" autoComplete="tel" /></Field>
              <Field id="pf-address1" label="Address line 1" error={errors["address1"]}><Input {...input("address1")} autoComplete="address-line1" /></Field>
              <Field id="pf-address2" label="Address line 2" error={errors["address2"]}><Input {...input("address2")} autoComplete="address-line2" /></Field>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit">Save details</Button>
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <>
              <dl className="divide-y divide-border/60 text-sm">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
                    <dt className="shrink-0 text-muted-foreground">{k}</dt>
                    <dd className={cn("min-w-0 truncate text-right font-medium", !v && "font-normal text-muted-foreground")}>{v || "Not added"}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="secondary" className="mt-4 w-full" onClick={startEdit}>
                <Pencil /> Edit Profile
              </Button>
            </>
          )}
        </section>

        <section className={box}>
          <h3 className="font-semibold">Public name</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">How you appear on leaderboards, your track record and share cards.</p>
          <div role="radiogroup" aria-label="Public name" className="mt-4 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["username", "Use a username", "Your username is shown publicly."],
                ["real", "Use my real name", `Shortened to ${shortName(realName)}.`],
              ] as const
            ).map(([id, title, hint]) => (
              <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => { setMode(id); setNameError(null); }} className={cn(radio, mode === id ? "border-primary bg-primary/10" : "border-border hover:border-primary/40")}>
                <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", mode === id ? "border-primary" : "border-muted-foreground")}>{mode === id && <span className="size-2 rounded-full bg-primary" />}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-muted-foreground">{hint}</span>
                </span>
              </button>
            ))}
          </div>
          {mode === "username" && (
            <div className="mt-4">
              <Field id="pf-username" label="Pick a username that represents you" error={nameError ?? undefined}>
                <Input id="pf-username" value={username} maxLength={30} autoComplete="off" spellCheck={false} aria-invalid={Boolean(nameError)} onChange={(e) => { setUsername(e.target.value); setNameError(null); }} />
              </Field>
              <p className="mt-2 text-xs text-muted-foreground">Only English letters, numbers, periods and underscores, between 2 and 30 characters. Include at least one letter.</p>
              {p.username && unlock && <p className="mt-1 text-xs text-warning">You can change your username again on {fmtDate(unlock.toISOString())}. You can still switch to your real name at any time.</p>}
            </div>
          )}
          <Button className="mt-4" disabled={!dirty} onClick={savePublicName}>Save Information</Button>
        </section>

        <section className={box}>
          <h3 className="font-semibold">Profile picture</h3>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Avatar className="size-14 text-base" />
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Profile picture file" onChange={(e) => { void pickPicture(e.target.files?.[0]); e.target.value = ""; }} />
            <Button variant="outline" onClick={() => fileRef.current?.click()}>{p.avatar ? "Change picture" : "Choose a picture"}</Button>
            {p.avatar && (
              <Button variant="ghost" className="text-muted-foreground" onClick={() => { setProfile({ avatar: null }); toast("Profile picture removed"); }}>Remove</Button>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="font-semibold">Social handles</h3>
          {socialNetworks.map((n) => {
            const Icon = socialIcon[n.id];
            const saved = p.socials[n.id];
            return (
              <div key={n.id} className={box}>
                <div className="flex items-center gap-2.5">
                  <Icon className="size-5 text-orange" />
                  <span className="font-semibold">{n.name}</span>
                  {saved && (
                    <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-success">
                      <Check className="size-3.5" /> Connected
                    </span>
                  )}
                </div>
                {saved ? (
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-sm text-muted-foreground">
                      {n.prefix}
                      <span className="font-medium text-foreground">{saved}</span>
                    </p>
                    <Button variant="outline" size="sm" onClick={() => disconnect(n.id)}>Disconnect</Button>
                  </div>
                ) : (
                  <form className="mt-3" onSubmit={(e) => { e.preventDefault(); connect(n.id); }}>
                    <div className="flex gap-2">
                      <Input aria-label={`${n.name} handle`} placeholder="Handle / Username" value={handles[n.id] ?? ""} aria-invalid={Boolean(handleErrors[n.id])} onChange={(e) => setHandles((h) => ({ ...h, [n.id]: e.target.value }))} />
                      <Button type="submit" variant="cta">Connect</Button>
                    </div>
                    {handleErrors[n.id] && <p role="alert" className="mt-1.5 text-xs text-danger">{handleErrors[n.id]}</p>}
                  </form>
                )}
              </div>
            );
          })}
        </section>

        <div className="flex justify-end border-t border-border pt-4">
          <Button variant="ghost" className="text-danger hover:text-danger" onClick={() => { onOpenChange(false); signOut(); toast.success("Signed out"); }}>
            <LogOut /> Logout
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
