import { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Upload,
  User,
  Wallet,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Bullets, Section } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { kycLabel, useAccount } from "@/lib/account";
import { trpcMutation } from "@/lib/api";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/cn";

type Mode = "login" | "register" | "reset";
type Notice = { tone: "ok" | "error" | "info"; title: string; message: string } | null;

const MODES: { id: Mode; label: string }[] = [
  { id: "login", label: "Login" },
  { id: "register", label: "Create account" },
  { id: "reset", label: "Reset password" },
];

const DEPOSIT_METHODS = ["Bank transfer", "Debit or credit card", "Crypto", "Local payment method"];
const WITHDRAW_METHODS = ["Bank transfer", "Debit or credit card", "Crypto"];

function money(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function moneyLabel(value: number) {
  return `$${money(value)}`;
}

export default function AccountPage() {
  usePageMeta({
    title: "Account Access — Login, Verification & Funding",
    description:
      "Log in to your Axi client area, complete identity verification, request a deposit and track approvals. Every deposit and KYC document is reviewed by an admin.",
    path: "/account",
  });

  const [params, setParams] = useSearchParams();
  const requestedMode = params.get("mode");
  const mode: Mode =
    requestedMode === "register" || requestedMode === "reset" ? requestedMode : "login";
  const resetToken = params.get("token") ?? "";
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
  const { user, connected, balance, equity, accountNumber, kyc, transactions, loading, logout, signIn, refresh } =
    useAccount();

  const selectMode = (next: Mode) => {
    setError("");
    setNotice(null);
    setParams(next === "login" ? {} : { mode: next }, { replace: true });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);
    setError("");

    if (mode === "reset" && resetToken) {
      if (form.password.length < 8) return setError("Use a password of at least 8 characters.");
      setBusy(true);
      const result = await trpcMutation<{ message: string }>("auth.resetPassword", {
        token: resetToken,
        password: form.password,
      });
      setBusy(false);
      if (!result.ok) {
        setNotice({ tone: "error", title: "Could not reset the password", message: result.message });
        return;
      }
      setForm({ ...form, password: "" });
      setParams({ mode: "login" }, { replace: true });
      setNotice({ tone: "ok", title: "Password updated", message: result.data.message });
      return;
    }

    if (mode === "register" && form.name.trim().length < 2) return setError("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) return setError("Enter a valid email address.");
    if (mode !== "reset" && form.password.length < 8) return setError("Use a password of at least 8 characters.");
    if (mode === "register" && !form.accepted) {
      return setError("Accept the terms and risk disclosure to continue.");
    }

    setBusy(true);

    if (mode === "login") {
      const result = await trpcMutation<{ token: string; message: string }>("auth.login", {
        email: form.email.trim(),
        password: form.password,
      });
      setBusy(false);
      if (!result.ok) {
        setNotice({ tone: "error", title: "Sign-in failed", message: result.message });
        return;
      }
      signIn(result.data.token);
      setNotice({ tone: "ok", title: "Signed in", message: result.data.message });
      setForm({ name: "", email: "", password: "", remember: false, accepted: false });
      return;
    }

    if (mode === "register") {
      const result = await trpcMutation<{ token: string; message: string }>("auth.register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        acceptedTerms: true,
      });
      setBusy(false);
      if (!result.ok) {
        setNotice({ tone: "error", title: "Registration failed", message: result.message });
        return;
      }
      signIn(result.data.token);
      setNotice({ tone: "ok", title: "Account created", message: result.data.message });
      setForm({ name: "", email: "", password: "", remember: false, accepted: false });
      return;
    }

    const result = await trpcMutation<{ message: string }>("auth.forgotPassword", { email: form.email.trim() });
    setBusy(false);
    if (!result.ok) {
      setNotice({ tone: "error", title: "Request failed", message: result.message });
      return;
    }
    setNotice({ tone: "ok", title: "Check your email", message: result.data.message });
  };

  return (
    <>
      <PageHero
        eyebrow="Client area"
        title={
          <>
            Your account.
            <br />
            Your markets.
          </>
        }
        subtitle="Log in, complete verification and fund your wallet. Deposits and identity documents are approved by an admin, never automatically."
      >
        <Link to="/markets" className="btn-ghost">
          Explore markets <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section className="pt-10 lg:pt-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <Reveal className="rounded-3xl dark-surface p-7 text-white lg:sticky lg:top-24">
            <span className="eyebrow text-accent">
              <span className="h-px w-6 bg-accent" />
              Secure access
            </span>
            <h2 className="mt-4 font-display text-[24px] font-extrabold leading-tight tracking-[-0.03em]">
              One login for your Axi accounts
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-white/60">
              Manage your trading account, verification status and wallet from one secure client area.
            </p>
            <div className="mt-6">
              <Bullets
                dark
                items={[
                  "Passwords are hashed on the server",
                  "Deposits are credited only after admin approval",
                  "KYC documents are reviewed by a person",
                  "Email notices for sign-in, deposits and verification",
                ]}
              />
            </div>
            <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold text-white/80">
                <ShieldCheck size={14} className="text-accent" /> Security reminder
              </p>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-white/45">
                Axi will never ask for your password by email, phone or social media.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            {connected && user ? (
              <Dashboard
                name={user.name || user.email}
                email={user.email}
                balance={balance}
                equity={equity}
                accountNumber={accountNumber}
                kyc={kyc}
                transactions={transactions}
                refresh={refresh}
                logout={logout}
              />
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
                  {mode === "reset" && (resetToken ? "Choose a new password" : "Reset your password")}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                  {mode === "login" && "Enter the email and password for your trading account."}
                  {mode === "register" && "Create your login. Verification and funding are approved by an admin."}
                  {mode === "reset" &&
                    (resetToken
                      ? "Enter a new password for your account."
                      : "Enter your email and we will send a reset link if an account exists.")}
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

                  {!(mode === "reset" && resetToken) && (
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
                  )}

                  {(mode !== "reset" || resetToken) && (
                    <label className="block">
                      <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">
                        {resetToken ? "New password" : "Password"}
                      </span>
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
                          ? "Create account"
                          : resetToken
                            ? "Save new password"
                            : "Send reset email"}
                  </button>

                  <p className="text-[10.5px] leading-relaxed text-muted">
                    Every request goes to the Axi account service. Deposits and KYC are never approved
                    automatically.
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

// ── Dashboard ────────────────────────────────────────────────────────────

type DashboardProps = {
  name: string;
  email: string;
  balance: number;
  equity: number;
  accountNumber: string | null;
  kyc: ReturnType<typeof useAccount>["kyc"];
  transactions: ReturnType<typeof useAccount>["transactions"];
  refresh: () => void;
  logout: () => void;
};

function Dashboard({ name, email, balance, equity, accountNumber, kyc, transactions, refresh, logout }: DashboardProps) {
  const [tab, setTab] = useState<"overview" | "verification" | "funds">("overview");
  const verified = kyc?.status === "approved";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10.5px] font-semibold",
              verified ? "bg-up/10 text-up" : kyc?.status === "pending" ? "bg-amber-500/10 text-amber-600" : "bg-surface text-ink/60",
            )}
          >
            {verified ? <BadgeCheck size={13} /> : kyc?.status === "pending" ? <Clock size={13} /> : <ShieldCheck size={13} />}
            {kycLabel(kyc)}
          </span>
          <h2 className="mt-3 font-display text-[24px] font-extrabold tracking-[-0.03em]">{name}</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">{email}</p>
        </div>
        <button onClick={logout} className="btn-ghost btn-sm">
          Sign out
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Balance", value: moneyLabel(balance), icon: Wallet },
          { label: "Equity", value: moneyLabel(equity), icon: ArrowUpFromLine },
          { label: "Account", value: accountNumber ?? "—", icon: BadgeCheck },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-surface p-4">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted">
              <item.icon size={11} /> {item.label}
            </p>
            <p className="num mt-1 truncate font-display text-[18px] font-bold">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex gap-1 rounded-full border border-line bg-surface/70 p-1">
        {(
          [
            ["overview", "Overview"],
            ["verification", "Verification"],
            ["funds", "Funding"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={cn(
              "flex-1 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors",
              tab === id ? "bg-ink text-white" : "text-ink/60 hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="mt-5">
          <h3 className="text-[13px] font-semibold">Requests and activity</h3>
          {transactions.length === 0 ? (
            <p className="mt-2 rounded-xl border border-dashed border-line p-4 text-[12px] leading-relaxed text-muted">
              No deposits or withdrawals yet. Use the Funding tab to send your first request.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
              {transactions.slice(0, 8).map((tx) => (
                <li key={tx.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold capitalize">
                      {tx.type.replace("_", " ")} · {tx.method ?? "Bank transfer"}
                    </p>
                    <p className="text-[10.5px] text-muted">
                      {new Date(tx.createdAt).toLocaleString()} · {tx.status}
                    </p>
                  </div>
                  <span className="num text-[12.5px] font-semibold">
                    {tx.type === "withdrawal" ? "−" : "+"}${money(tx.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {kyc?.status === "pending" && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-[11.5px] leading-relaxed text-amber-700">
              <Clock size={14} className="mt-0.5 shrink-0" />
              Your documents are under review. The KYC verified badge appears only after an admin approves them.
            </p>
          )}
          {kyc?.status === "rejected" && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-down/25 bg-down/5 p-3 text-[11.5px] leading-relaxed text-down">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              A reviewer rejected your documents. {kyc.reviewNote || "Submit new documents in the Verification tab."}
            </p>
          )}
        </div>
      )}

      {tab === "verification" && <VerificationPanel status={kyc?.status ?? null} refresh={refresh} />}
      {tab === "funds" && <FundsPanel balance={balance} verified={verified} refresh={refresh} />}

      <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-4">
        <Link to="/platforms" className="btn-primary btn-sm">
          Open a platform
        </Link>
        <Link to="/support" className="btn-ghost btn-sm">
          Contact support
        </Link>
      </div>
    </div>
  );
}

function VerificationPanel({ status, refresh }: { status: string | null; refresh: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [docName, setDocName] = useState("");
  const [document, setDocument] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [form, setForm] = useState({
    fullName: "",
    dateOfBirth: "",
    country: "",
    address: "",
    idType: "passport",
    idNumber: "",
  });

  const locked = status === "pending" || status === "approved";

  const pickFile = (file: File | undefined) => {
    setDocument(undefined);
    setDocName("");
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setNotice({ tone: "error", title: "File too large", message: "Use a file smaller than 4 MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocument(String(reader.result));
      setDocName(file.name);
      setNotice(null);
    };
    reader.readAsDataURL(file);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);
    if (!form.fullName.trim() || !form.dateOfBirth || !form.country.trim() || form.address.trim().length < 8) {
      return setNotice({ tone: "error", title: "Check the form", message: "Fill in every field." });
    }
    if (form.idNumber.trim().length < 4) {
      return setNotice({ tone: "error", title: "Check the ID number", message: "Enter the document number." });
    }
    if (!document) {
      return setNotice({ tone: "error", title: "Add a document", message: "Upload a photo or PDF of your ID." });
    }
    setBusy(true);
    const result = await trpcMutation<{ message: string }>("account.submitKyc", { ...form, document });
    setBusy(false);
    if (!result.ok) {
      setNotice({ tone: "error", title: "Submission failed", message: result.message });
      return;
    }
    setNotice({ tone: "ok", title: "Submitted for review", message: result.data.message });
    setForm({ fullName: "", dateOfBirth: "", country: "", address: "", idType: "passport", idNumber: "" });
    setDocument(undefined);
    setDocName("");
    if (fileRef.current) fileRef.current.value = "";
    refresh();
  };

  return (
    <div className="mt-5">
      <h3 className="flex items-center gap-2 text-[13px] font-semibold">
        <FileCheck2 size={15} /> Identity verification
      </h3>

      {locked ? (
        <div className="mt-3 rounded-xl border border-line bg-surface/60 p-4 text-[12px] leading-relaxed text-ink/70">
          {status === "approved"
            ? "Your identity is verified. An admin approved your documents."
            : "Your documents are with the review team. You can submit again only if a reviewer rejects them."}
        </div>
      ) : (
        <form className="mt-3 space-y-3" onSubmit={submit} noValidate>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Full legal name</span>
            <input
              className="field-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="As printed on your ID"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Date of birth</span>
              <input
                type="date"
                className="field-input"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Country</span>
              <input
                className="field-input"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="Country of residence"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Residential address</span>
            <input
              className="field-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, city, postcode"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Document type</span>
              <select
                className="field-input"
                value={form.idType}
                onChange={(e) => setForm({ ...form, idType: e.target.value })}
              >
                <option value="passport">Passport</option>
                <option value="national_id">National ID card</option>
                <option value="drivers_license">Driving licence</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Document number</span>
              <input
                className="field-input"
                value={form.idNumber}
                onChange={(e) => setForm({ ...form, idNumber: e.target.value })}
                placeholder="ID number"
              />
            </label>
          </div>

          <div>
            <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Document image or PDF</span>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-surface/50 px-4 py-3 text-[12px] text-ink/70">
              <span className="flex items-center gap-2">
                <Upload size={14} /> {docName || "Choose a file (max 4 MB)"}
              </span>
              <span className="rounded-full bg-ink px-3 py-1 text-[10.5px] font-semibold text-white">Browse</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
            </label>
          </div>

          {notice && <NoticeBox notice={notice} />}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "Submitting…" : "Submit for review"}
          </button>
          <p className="text-[10.5px] leading-relaxed text-muted">
            An admin reviews every document. Your dashboard shows KYC verified only after that approval.
          </p>
        </form>
      )}
    </div>
  );
}

function FundsPanel({ balance, verified, refresh }: { balance: number; verified: boolean; refresh: () => void }) {
  const [kind, setKind] = useState<"deposit" | "withdrawal">("deposit");
  const [form, setForm] = useState({ amount: "", method: DEPOSIT_METHODS[0], reference: "" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const methods = useMemo(() => (kind === "deposit" ? DEPOSIT_METHODS : WITHDRAW_METHODS), [kind]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(null);
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return setNotice({ tone: "error", title: "Check the amount", message: "Enter an amount greater than zero." });
    }
    if (kind === "withdrawal" && amount > balance) {
      return setNotice({ tone: "error", title: "Amount too high", message: "Enter an amount within your balance." });
    }
    setBusy(true);
    const result =
      kind === "deposit"
        ? await trpcMutation<{ message: string }>("account.requestDeposit", {
            amount,
            method: form.method,
            reference: form.reference || undefined,
          })
        : await trpcMutation<{ message: string }>("account.requestWithdrawal", {
            amount,
            method: form.method,
            details: form.reference || undefined,
          });
    setBusy(false);
    if (!result.ok) {
      setNotice({ tone: "error", title: "Request failed", message: result.message });
      return;
    }
    setNotice({ tone: "ok", title: "Request sent", message: result.data.message });
    setForm({ amount: "", method: methods[0], reference: "" });
    refresh();
  };

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold">
          <Wallet size={15} /> Wallet
        </h3>
        <span className="num text-[12px] font-semibold">{moneyLabel(balance)}</span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            ["deposit", "Deposit", ArrowDownToLine],
            ["withdrawal", "Withdraw", ArrowUpFromLine],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => {
              setKind(id);
              setNotice(null);
              setForm({ amount: "", method: id === "deposit" ? DEPOSIT_METHODS[0] : WITHDRAW_METHODS[0], reference: "" });
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[12px] font-semibold transition-colors",
              kind === id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/70 hover:border-ink/20",
            )}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <form className="mt-4 space-y-3" onSubmit={submit} noValidate>
        <label className="block">
          <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Amount (USD)</span>
          <input
            type="number"
            min="1"
            step="0.01"
            className="field-input"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">Method</span>
          <select
            className="field-input"
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}
          >
            {methods.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">
            {kind === "deposit" ? "Payment reference (optional)" : "Payout details"}
          </span>
          <input
            className="field-input"
            value={form.reference}
            onChange={(e) => setForm({ ...form, reference: e.target.value })}
            placeholder={kind === "deposit" ? "Transfer reference" : "Account or wallet to receive funds"}
          />
        </label>

        {kind === "withdrawal" && !verified && (
          <p className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-[11.5px] leading-relaxed text-amber-700">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            Identity verification must be approved before a withdrawal can be requested.
          </p>
        )}

        {notice && <NoticeBox notice={notice} />}

        <button type="submit" disabled={busy || (kind === "withdrawal" && !verified)} className="btn-primary w-full">
          {busy ? "Sending…" : kind === "deposit" ? "Request deposit" : "Request withdrawal"}
        </button>
        <p className="text-[10.5px] leading-relaxed text-muted">
          {kind === "deposit"
            ? "An admin reviews the payment and credits your wallet. You get an email when it is approved."
            : "An admin reviews the payout. Funds leave your wallet only after approval."}
        </p>
      </form>
    </div>
  );
}

function NoticeBox({ notice }: { notice: NonNullable<Notice> }) {
  return (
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
  );
}
