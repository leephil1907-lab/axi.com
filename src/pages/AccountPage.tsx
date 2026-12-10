import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Bullets, Section } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { useAccount } from "@/lib/account";
import { isApiConfigured, NOT_CONNECTED_MESSAGE, postJson } from "@/lib/api";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/cn";

type Mode = "login" | "register" | "reset";

const MODES: { id: Mode; label: string }[] = [
  { id: "login", label: "Login" },
  { id: "register", label: "Create account" },
  { id: "reset", label: "Reset password" },
];

type Notice = { tone: "ok" | "error" | "info"; title: string; message: string } | null;

export default function AccountPage() {
  usePageMeta({
    title: "Account Access — Login & Open an Account",
    description:
      "Access your Axi client area, open a trading account or recover your password. Authentication is handled by the configured account service.",
    path: "/account",
  });

  const [params, setParams] = useSearchParams();
  const requestedMode = params.get("mode");
  const mode: Mode =
    requestedMode === "register" || requestedMode === "reset" ? requestedMode : "login";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    remember: false,
    accepted: false,
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const { user, connected, balance, equity, loading, logout } = useAccount();

  const selectMode = (next: Mode) => {
    setError("");
    setNotice(null);
    setParams(next === "login" ? {} : { mode: next }, { replace: true });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);

    if (mode === "register" && form.name.trim().length < 2) {
      return setError("Enter your full name.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) {
      return setError("Enter a valid email address.");
    }
    if (mode !== "reset" && form.password.length < 8) {
      return setError("Use a password of at least 8 characters.");
    }
    if (mode === "register" && !form.accepted) {
      return setError("Accept the terms and risk disclosure to continue.");
    }
    setError("");

    if (!isApiConfigured) {
      setNotice({
        tone: "info",
        title: "Account service not connected",
        message: NOT_CONNECTED_MESSAGE,
      });
      return;
    }

    setBusy(true);
    const endpoint =
      mode === "login" ? "/auth/login" : mode === "register" ? "/auth/register" : "/auth/password/forgot";
    const payload =
      mode === "reset"
        ? { email: form.email.trim() }
        : mode === "register"
          ? {
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
              acceptedTerms: form.accepted,
            }
          : { email: form.email.trim(), password: form.password, remember: form.remember };
    const result = await postJson<{ message?: string }>(endpoint, payload);
    setBusy(false);

    if (!result.ok) {
      setNotice({
        tone: "error",
        title: mode === "login" ? "Sign-in failed" : mode === "register" ? "Registration failed" : "Request failed",
        message: result.message,
      });
      return;
    }
    setNotice({
      tone: "ok",
      title:
        mode === "login" ? "Signed in" : mode === "register" ? "Registration submitted" : "Check your email",
      message: result.data?.message ?? "The account service accepted your request.",
    });
    setForm({ name: "", email: "", password: "", remember: false, accepted: false });
  };

  return (
    <>
      <PageHero
        eyebrow="Account access"
        title={
          <>
            Your account.
            <br />
            Your markets.
          </>
        }
        subtitle="Log in to your Axi client area, open a new trading account, or recover access. No credentials are stored in this browser."
      >
        <Link to="/markets" className="btn-ghost">
          Explore markets <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section className="pt-10 lg:pt-12">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <Reveal className="rounded-3xl dark-surface p-7 text-white lg:sticky lg:top-24">
            <span className="eyebrow text-accent">
              <span className="h-px w-6 bg-accent" />
              Secure access
            </span>
            <h2 className="mt-4 font-display text-[24px] font-extrabold leading-tight tracking-[-0.03em]">
              One login for your Axi accounts
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-white/60">
              Manage your Standard, Pro and Axi Select accounts, positions and platform access from a
              single secure client area.
            </p>
            <div className="mt-6">
              <Bullets
                dark
                items={[
                  "Credentials are never written to local storage",
                  "Sign-in is handled by the configured auth service",
                  "Passwords are validated before submission",
                  "Sessions are managed server-side",
                ]}
              />
            </div>
            <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold text-white/80">
                <ShieldCheck size={14} className="text-accent" /> Security reminder
              </p>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-white/45">
                Axi will never ask for your password by email, phone or social media. Always check the
                address bar before entering your credentials.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            {connected && user ? (
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-up/10 px-3 py-1 text-[10.5px] font-semibold text-up">
                  <CheckCircle2 size={13} /> Signed in
                </span>
                <h2 className="mt-4 font-display text-[24px] font-extrabold tracking-[-0.03em]">
                  {user.name || user.email}
                </h2>
                <p className="mt-1 text-[12.5px] text-muted">{user.email}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    { label: "Balance", value: balance },
                    { label: "Equity", value: equity },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-surface p-4">
                      <p className="text-[10px] uppercase tracking-[0.12em] text-muted">{item.label}</p>
                      <p className="num mt-1 font-display text-[18px] font-bold">
                        ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
                  Figures are returned by your account service. This page never generates balances or
                  positions of its own.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/platforms" className="btn-primary btn-sm">
                    Open a platform
                  </Link>
                  <button onClick={() => void logout()} className="btn-ghost btn-sm">
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex rounded-full border border-line bg-surface/70 p-1">
                    {MODES.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => selectMode(item.id)}
                        aria-pressed={mode === item.id}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors",
                          mode === item.id ? "bg-ink text-white" : "text-ink/60 hover:text-ink",
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10.5px] text-muted">
                    {loading ? "Checking session…" : "Secure connection"}
                  </span>
                </div>

                <h2 className="mt-6 font-display text-[22px] font-extrabold tracking-[-0.03em]">
                  {mode === "login" && "Log in to your account"}
                  {mode === "register" && "Open your Axi account"}
                  {mode === "reset" && "Reset your password"}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                  {mode === "login" && "Enter the email and password associated with your trading account."}
                  {mode === "register" && "Start your application. Approval and identity verification are handled by Axi."}
                  {mode === "reset" && "Enter your email and we will send recovery instructions if an account exists."}
                </p>

                <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
                  {mode === "register" && (
                    <label className="block">
                      <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">Full name</span>
                      <div className="relative">
                        <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input
                          className="field-input pl-9"
                          autoComplete="name"
                          placeholder="Your full name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </div>
                    </label>
                  )}

                  <label className="block">
                    <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">Email address</span>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                      <input
                        type="email"
                        className="field-input pl-9"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </label>

                  {mode !== "reset" && (
                    <label className="block">
                      <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">Password</span>
                      <div className="relative">
                        <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input
                          type="password"
                          className="field-input pl-9"
                          autoComplete={mode === "login" ? "current-password" : "new-password"}
                          placeholder={mode === "login" ? "Your password" : "At least 8 characters"}
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
                        />
                      </div>
                    </label>
                  )}

                  {mode === "login" && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-[11.5px] text-ink/65">
                        <input
                          type="checkbox"
                          checked={form.remember}
                          onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                          className="h-3.5 w-3.5 rounded border-line accent-ink"
                        />
                        Keep me signed in
                      </label>
                      <button
                        type="button"
                        onClick={() => selectMode("reset")}
                        className="text-[11.5px] font-semibold text-ink/60 hover:text-ink"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  {mode === "register" && (
                    <label className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-ink/65">
                      <input
                        type="checkbox"
                        checked={form.accepted}
                        onChange={(e) => setForm({ ...form, accepted: e.target.checked })}
                        className="mt-0.5 h-3.5 w-3.5 rounded border-line accent-ink"
                      />
                      <span>
                        I accept the{" "}
                        <Link to="/support/terms" className="font-semibold underline underline-offset-2">
                          terms
                        </Link>{" "}
                        and have read the{" "}
                        <Link to="/support/risk" className="font-semibold underline underline-offset-2">
                          risk disclosure
                        </Link>
                        .
                      </span>
                    </label>
                  )}

                  {error && (
                    <p className="flex items-center gap-2 text-[11.5px] font-medium text-down" role="alert">
                      <AlertCircle size={13} /> {error}
                    </p>
                  )}

                  {notice && (
                    <div
                      role="status"
                      className={cn(
                        "flex items-start gap-2.5 rounded-xl border p-3",
                        notice.tone === "ok" && "border-up/25 bg-up/5 text-up",
                        notice.tone === "error" && "border-down/25 bg-down/5 text-down",
                        notice.tone === "info" && "border-line bg-surface text-ink/75",
                      )}
                    >
                      {notice.tone === "ok" ? (
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                      ) : (
                        <AlertCircle size={15} className="mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p className="text-[12px] font-semibold">{notice.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed opacity-85">{notice.message}</p>
                      </div>
                    </div>
                  )}

                  <button type="submit" disabled={busy} className="btn-primary w-full">
                    {busy
                      ? "Submitting…"
                      : mode === "login"
                        ? "Log in"
                        : mode === "register"
                          ? "Start application"
                          : "Send recovery email"}
                  </button>

                  <p className="text-[10.5px] leading-relaxed text-muted">
                    {isApiConfigured
                      ? "Your request is sent securely to the configured account service."
                      : "No authentication backend is configured, so this form validates your input and reports the connection state without creating or signing in to any account."}
                  </p>
                </form>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[11.5px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <KeyRound size={13} /> Never share your password
                  </span>
                  {mode !== "register" ? (
                    <button
                      onClick={() => selectMode("register")}
                      className="font-semibold text-ink hover:text-accent-dark"
                    >
                      Need an account? Open one
                    </button>
                  ) : (
                    <button
                      onClick={() => selectMode("login")}
                      className="font-semibold text-ink hover:text-accent-dark"
                    >
                      Already have an account? Log in
                    </button>
                  )}
                </div>
              </>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}
