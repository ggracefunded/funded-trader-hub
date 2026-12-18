import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { GoogleButton, OrDivider } from "@/components/auth/GoogleButton";
import { AuthShell } from "@/components/auth/AuthShell";
import { Field } from "@/components/shared/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { fieldErrors } from "@/lib/validation";
import { authService } from "@/services";
import { useAppState } from "@/store/app-state";
import type { Role } from "@/types";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign in", "Sign in to the GGFUNDED demo trader or admin dashboard."),
  component: Login,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

function Login() {
  const { signIn } = useAppState();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("trader");
  const [form, setForm] = useState({ email: "", password: "" });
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
      const session = await authService.signIn({ ...parsed.data, role });
      signIn(session);
      toast.success(`Signed in to the ${role} demo`);
      await navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
    } catch {
      toast.error("Sign-in failed. Please try again.");
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      signIn(await authService.signInWithGoogle());
      toast.success("Signed in with Google (demo)");
      await navigate({ to: "/dashboard" });
    } catch {
      toast.error("Google sign-in failed. Please try again.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Sign in"
      description="Open the demo dashboard as a trader or as an admin."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="text-primary-soft underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <div className="mb-5 space-y-5">
        <GoogleButton label="Sign in with Google" busy={busy} onClick={google} />
        <OrDivider />
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div role="radiogroup" aria-label="Sign in as" className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background/60 p-1">
          {(["trader", "admin"] as const).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)} className={cn("rounded-md py-2 text-sm font-medium capitalize transition-colors", role === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
              {r} demo
            </button>
          ))}
        </div>
        <Field id="email" label="Email address" error={errors["email"]}>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={Boolean(errors["email"])} />
        </Field>
        <Field id="password" label="Password" error={errors["password"]}>
          <Input id="password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} aria-invalid={Boolean(errors["password"])} />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          {busy ? "Signing in…" : `Sign in as ${role}`}
        </Button>
      </form>
    </AuthShell>
  );
}
