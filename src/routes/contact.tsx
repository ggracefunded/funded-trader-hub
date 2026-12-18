import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { PageHero, PublicLayout } from "@/components/layout/PublicLayout";
import { Field } from "@/components/shared/form";
import { Panel } from "@/components/shared/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { faqItems } from "@/data/faq";
import { supportCategories } from "@/data/tickets";
import { pageHead } from "@/lib/seo";
import { fieldErrors } from "@/lib/validation";
import { supportService } from "@/services";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Send a message to GGFUNDED support about accounts, challenge rules, billing or rewards."),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(160),
  category: z.string().min(1, "Choose a topic"),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000, "Message is too long (2,000 characters maximum)"),
});

const empty = { name: "", email: "", category: "", message: "" };

function Contact() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await supportService.sendMessage(parsed.data);
      setSent(true);
      setForm(empty);
    } catch {
      toast.error("Your message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const aria = (id: string) => ({ "aria-invalid": Boolean(errors[id]), ...(errors[id] ? { "aria-describedby": `${id}-error` } : {}) });

  return (
    <PublicLayout>
      <PageHero eyebrow="Contact" title="Get in touch" description="Choose a topic and send us a message. Many answers are already in the FAQ." />
      <div className="container-page grid gap-8 pb-16 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Panel title="Send a message">
          {sent ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto size-10 text-success" />
              <p className="mt-3 text-lg font-medium">Message received (demo)</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">This form is a preview. Your message was not sent anywhere and no reply will follow.</p>
              <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
                Write another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Name" error={errors["name"]}>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" {...aria("name")} />
              </Field>
              <Field id="email" label="Email address" error={errors["email"]}>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" {...aria("email")} />
              </Field>
              <Field id="category" label="Topic" error={errors["category"]} className="sm:col-span-2">
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger id="category" {...aria("category")}>
                    <SelectValue placeholder="Choose a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {supportCategories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field id="message" label="Message" error={errors["message"]} hint={`${form.message.length}/2000`} className="sm:col-span-2">
                <Textarea id="message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} {...aria("message")} />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />}
                  {busy ? "Sending…" : "Send message"}
                </Button>
              </div>
            </form>
          )}
        </Panel>

        <aside className="space-y-4">
          <Panel title="Support topics">
            <ul className="space-y-2 text-sm text-muted-foreground">
              {supportCategories.map((c) => (
                <li key={c} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-primary" />
                  {c}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Quick answers">
            <ul className="space-y-2.5 text-sm">
              {faqItems.slice(0, 4).map((f) => (
                <li key={f.id}>
                  <Link to="/faq" search={{ q: f.question }} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    {f.question}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/faq" className="font-medium text-primary-soft underline-offset-4 hover:underline">
                  All questions
                </Link>
              </li>
            </ul>
          </Panel>
          <Panel title="How we reply">
            <p className="text-sm text-muted-foreground">We reply to the email address you enter in the form. Already a trader? Open a ticket from your dashboard so we can see your account.</p>
          </Panel>
        </aside>
      </div>
    </PublicLayout>
  );
}
