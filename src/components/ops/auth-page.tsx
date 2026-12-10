import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LockKeyhole, ArrowRight, ArrowLeft, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { bootstrapStatus, createFirstAdmin } from "@/lib/ops/admin.functions";
import { Button } from "@/components/ui/button";
import { Field, Submit } from "./shared";
import { useOps } from "./ops-context";
import logo from "@/assets/kord-logo.svg.asset.json";
export function AuthPage() {
  const [setup, setSetup] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const status = useServerFn(bootstrapStatus);
  const create = useServerFn(createFirstAdmin);
  const navigate = useNavigate();
  const { user } = useOps();
  useEffect(() => {
    status()
      .then((v) => setSetup(v.needsSetup))
      .catch(() => setError("Could not check workspace setup. Please try again."))
      .finally(() => setChecking(false));
  }, [status]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const username = String(form.get("username")).trim().toLowerCase();
    const pin = String(form.get("pin"));
    try {
      if (setup)
        await create({ data: { full_name: String(form.get("full_name")), username, pin } });
      const result = await supabase.auth.signInWithPassword({
        email: `${username}@users.kordops.internal`,
        password: pin,
      });
      if (result.error)
        throw new Error("Username or PIN is incorrect, or your account is inactive.");
      await navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-panel">
        <img
          src={logo.url}
          alt="K Ord Paving & Groundworks"
          className="mx-auto mb-8 h-24 w-64 object-contain"
        />
        <div className="mb-8 text-center">
          <span className="text-sm font-semibold text-muted-foreground">
            WORKFORCE & SITE OPERATIONS
          </span>
          <h1 className="mt-3 text-3xl font-bold">Kord Ops</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {checking
              ? "Checking workspace…"
              : setup
                ? "Set up your first admin account."
                : "Ready for the working day."}
          </p>
        </div>
        {user ? (
          <div className="space-y-4">
            <p className="text-center text-sm">You’re already signed in.</p>
            <Button size="touch" asChild className="w-full">
              <Link to="/">
                Open workspace <ArrowRight />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="touch"
              className="w-full"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign out
            </Button>
          </div>
        ) : (
          <form onSubmit={(e) => void submit(e)} className="space-y-5">
            {setup && (
              <Field label="Full name">
                <input name="full_name" required autoComplete="name" placeholder="Kevin Ord" />
              </Field>
            )}
            <Field label="Username">
              <input
                name="username"
                required
                pattern="[a-zA-Z0-9._\-]{2,40}"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Your username"
              />
            </Field>
            <Field label="6-digit PIN">
              <div className="relative">
                <input
                  name="pin"
                  type={visible ? "text" : "password"}
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  minLength={6}
                  maxLength={6}
                  required
                  autoComplete={setup ? "new-password" : "current-password"}
                  className="pr-14 text-xl tracking-[8px]"
                  placeholder="••••••"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1"
                  title={visible ? "Hide PIN" : "Show PIN"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </Field>
            {error && (
              <p role="alert" className="rounded bg-danger-soft p-3 text-sm text-destructive">
                {error}
              </p>
            )}
            <Submit busy={busy || checking} label={setup ? "Create admin & sign in" : "Sign in"} />
            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <LockKeyhole className="size-3.5" />
              Secure access. Your session stays signed in.
            </p>
            <p className="text-center text-xs text-muted-foreground">
              Forgotten your PIN? Contact your admin.
            </p>
          </form>
        )}
        <div className="mt-8 border-t border-border pt-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowLeft className="size-4" />
            Back to workspace preview
          </Link>
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-4" />K Ord Paving & Groundworks
        </p>
      </div>
    </div>
  );
}
