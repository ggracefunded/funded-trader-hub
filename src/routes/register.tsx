import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { GoogleButton, OrDivider } from "@/components/auth/GoogleButton";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/shared/form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/seo";
import { fieldErrors } from "@/lib/validation";
import { authService } from "@/services";
import { useAppState } from "@/store/app-state";

export const Route = createFileRoute("/register")({
  head: () => pageHead("Create account", "Create a GGFUNDED demo trader account to explore the dashboard."),
  component: Register,
});

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
    email: z.string().trim().email("Enter a valid email address").max(160),
    password: z.string().min(8, "Password must be at least 8 characters").max(100),
    confirm: z.string(),
    terms: z.literal(true, { error: "You need to accept the terms to continue" }),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });

function Register() {
  const { signIn } = useAppState();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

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
      const session = await authService.register(parsed.data);
      signIn(session);
      toast.success("Demo account ready");
      await navigate({ to: "/dashboard" });
    } catch {
      toast.error("Sign-up failed. Please try again.");
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      signIn(await authService.signInWithGoogle());
      toast.success("Signed up with Google (demo)");
      await navigate({ to: "/dashboard" });
    } catch {
      toast.error("Google sign-up failed. Please try again.");
      setBusy(false);
    }
  };

  const text = (id: "name" | "email" | "password" | "confirm", type: string, autoComplete: string) => (
    <Input id={id} type={type} autoComplete={autoComplete} value={form[id]} onChange={(e) => setForm({ ...form, [id]: e.target.value })} aria-invalid={Boolean(errors[id])} />
  );

  return (
    <AuthShell
      title="Create account"
      description="Set up a demo trader profile to explore the dashboard."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="text-primary-soft underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <div className="mb-5 space-y-5">
        <GoogleButton label="Sign up with Google" busy={busy} onClick={google} />
        <OrDivider />
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="name" label="Full name" error={errors["name"]}>{text("name", "text", "name")}</Field>
        <Field id="email" label="Email address" error={errors["email"]}>{text("email", "email", "email")}</Field>
        <Field id="password" label="Password" error={errors["password"]} hint="At least 8 characters">{text("password", "password", "new-password")}</Field>
        <Field id="confirm" label="Confirm password" error={errors["confirm"]}>{text("confirm", "password", "new-password")}</Field>
        <div className="flex items-start gap-3">
          <Checkbox id="terms" checked={form.terms} onCheckedChange={(v) => setForm({ ...form, terms: v === true })} className="mt-0.5" />
          <div>
            <label htmlFor="terms" className="text-sm text-muted-foreground">
              I accept the{" "}
              <Link to="/legal/$slug" params={{ slug: "terms" }} className="text-primary-soft underline-offset-4 hover:underline">Terms &amp; Conditions</Link> and{" "}
              <Link to="/legal/$slug" params={{ slug: "privacy" }} className="text-primary-soft underline-offset-4 hover:underline">Privacy Policy</Link>.
            </label>
            {errors["terms"] && <p role="alert" className="mt-1 text-xs text-danger">{errors["terms"]}</p>}
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          {busy ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
