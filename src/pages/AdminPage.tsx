import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { useAccount } from "@/lib/account";
import { trpcMutation, trpcQuery } from "@/lib/api";
import { cn } from "@/lib/cn";

type Section = "overview" | "users" | "kyc" | "deposits" | "withdrawals" | "trades" | "emails" | "settings";

const SECTIONS: { id: Section; label: string; icon: typeof Users }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "kyc", label: "KYC review", icon: ShieldCheck },
  { id: "deposits", label: "Deposits", icon: CreditCard },
  { id: "withdrawals", label: "Withdrawals", icon: Wallet },
  { id: "trades", label: "Trades", icon: FileText },
  { id: "emails", label: "Email log", icon: Mail },
  { id: "settings", label: "Settings", icon: Settings },
];

type AdminUser = {
  id: number;
  name: string | null;
  email: string;
  role: string;
  isActive: boolean;
  country: string | null;
  createdAt: string;
  lastSignInAt: string | null;
  balance: string | null;
  accountNumber: string | null;
  kycStatus: string | null;
};

type AdminTx = {
  id: number;
  userId: number;
  type: string;
  amount: string;
  currency: string;
  status: string;
  method: string | null;
  reference: string | null;
  createdAt: string;
  email: string | null;
  name: string | null;
  accountNumber: string | null;
  balance: string | null;
};

type KycRow = {
  id: number;
  userId: number;
  fullName: string;
  dateOfBirth: string;
  country: string;
  address: string;
  idType: string;
  idNumber: string;
  document: string | null;
  status: string;
  reviewNote: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  email: string | null;
  name: string | null;
};

type Overview = {
  counts: {
    users: number;
    pendingDeposits: number;
    pendingWithdrawals: number;
    pendingKyc: number;
    emails: number;
    failedEmails: number;
  };
  totalWalletBalance: number;
  recentUsers: AdminUser[];
  recentTransactions: AdminTx[];
};

type TradeRow = {
  id: number;
  direction: string;
  volume: string;
  openPrice: string;
  closePrice?: string;
  netPnl?: string;
  realizedPnl?: string;
  status?: string;
  symbol: string | null;
  email: string | null;
  closedAt?: string;
  openedAt?: string;
};

type EmailRow = {
  id: number;
  toEmail: string;
  template: string;
  subject: string;
  status: string;
  error: string | null;
  createdAt: string;
};

function useAdminData<T>(path: string, input: unknown, enabled: boolean, key = "") {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void (async () => {
      setLoading(true);
      const result = await trpcQuery<T>(path, input);
      if (!alive) return;
      if (result.ok) {
        setData(result.data);
        setError("");
      } else {
        setError(result.message);
      }
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key, enabled, nonce]);

  return { data, error, loading, reload: () => setNonce((n) => n + 1) };
}

function Panel({ title, description, children, action }: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-display text-[16px] font-bold tracking-[-0.02em]">{title}</h2>
          {description && <p className="mt-0.5 text-[11.5px] text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-line p-5 text-center text-[12px] text-muted">{text}</p>;
}

function Spinner() {
  return (
    <p className="flex items-center justify-center gap-2 py-8 text-[12px] text-muted">
      <Loader2 size={14} className="animate-spin" /> Loading…
    </p>
  );
}

export default function AdminPage() {
  const { user, connected, loading, signIn, logout } = useAccount();
  const isAdmin = connected && user?.role === "admin";

  if (loading && !connected) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface">
        <Spinner />
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminGate wrongRole={connected && user?.role !== "admin"} email={user?.email} signIn={signIn} logout={logout} />;
  }

  return <AdminConsole email={user!.email} onSignOut={logout} />;
}

function AdminGate({
  wrongRole,
  email,
  signIn,
  logout,
}: {
  wrongRole: boolean;
  email?: string;
  signIn: (token: string) => void;
  logout: () => void;
}) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!form.email || !form.password) return setError("Enter your admin email and password.");
    setBusy(true);
    const result = await trpcMutation<{ token: string }>("auth.login", {
      email: form.email.trim(),
      password: form.password,
    });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    signIn(result.data.token);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white p-7 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-[22px] font-extrabold tracking-[-0.03em]">Admin sign in</h1>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">
          This panel is separate from the public site. Only an account with the admin role can open it.
        </p>

        {wrongRole ? (
          <div className="mt-5 rounded-xl border border-down/25 bg-down/5 p-3 text-[11.5px] leading-relaxed text-down">
            <p className="font-semibold">This account is not an admin.</p>
            <p className="mt-1">Signed in as {email}. Sign out and use an admin account.</p>
            <button onClick={logout} className="btn-ghost btn-sm mt-3">
              Sign out
            </button>
          </div>
        ) : (
          <form className="mt-5 space-y-3" onSubmit={submit} noValidate>
            <input
              type="email"
              className="field-input"
              placeholder="Admin email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              type="password"
              className="field-input"
              placeholder="Password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {error && (
              <p className="flex items-center gap-2 text-[11.5px] font-medium text-down">
                <AlertCircle size={13} /> {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}

        <Link to="/" className="mt-6 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink/60 hover:text-ink">
          <ArrowLeft size={13} /> Back to the website
        </Link>
      </div>
    </div>
  );
}

function AdminConsole({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [section, setSection] = useState<Section>("overview");

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[11.5px] text-muted sm:block">{email}</span>
            <Link to="/" className="btn-ghost btn-sm">
              <ExternalLink size={12} /> Website
            </Link>
            <button onClick={onSignOut} className="btn-ghost btn-sm" aria-label="Sign out">
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row">
        <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 lg:w-[220px] lg:shrink-0 lg:flex-col lg:overflow-visible">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              aria-current={section === item.id}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors",
                section === item.id ? "bg-ink text-white" : "text-ink/60 hover:bg-surface hover:text-ink",
              )}
            >
              <item.icon size={15} /> {item.label}
            </button>
          ))}
        </nav>

        <main className="min-w-0 flex-1 space-y-5">
          {section === "overview" && <OverviewSection />}
          {section === "users" && <UsersSection />}
          {section === "kyc" && <KycSection />}
          {section === "deposits" && <TransactionsSection type="deposit" title="Deposits" />}
          {section === "withdrawals" && <TransactionsSection type="withdrawal" title="Withdrawals" />}
          {section === "trades" && <TradesSection />}
          {section === "emails" && <EmailsSection />}
          {section === "settings" && <SettingsSection />}
        </main>
      </div>
    </div>
  );
}

function OverviewSection() {
  const { data, loading, error, reload } = useAdminData<Overview>("admin.overview", undefined, true);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[20px] font-extrabold tracking-[-0.03em]">Control panel</h1>
        <button onClick={reload} className="btn-ghost btn-sm">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>
      {error && <ErrorBox message={error} />}
      {loading && !data ? (
        <Spinner />
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Clients", value: data.counts.users, icon: Users },
              { label: "KYC pending", value: data.counts.pendingKyc, icon: ShieldCheck },
              { label: "Deposits pending", value: data.counts.pendingDeposits, icon: CreditCard },
              { label: "Withdrawals pending", value: data.counts.pendingWithdrawals, icon: Wallet },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-line bg-white p-4">
                <p className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-muted">
                  <item.icon size={12} /> {item.label}
                </p>
                <p className="num mt-2 font-display text-[26px] font-extrabold leading-none">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-[10.5px] uppercase tracking-[0.12em] text-muted">Client wallet total</p>
              <p className="num mt-2 font-display text-[24px] font-extrabold">
                ${Number(data.totalWalletBalance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-[10.5px] uppercase tracking-[0.12em] text-muted">Emails</p>
              <p className="num mt-2 font-display text-[24px] font-extrabold">
                {data.counts.emails}
                <span className="ml-2 text-[12px] font-semibold text-down">{data.counts.failedEmails} failed</span>
              </p>
            </div>
          </div>

          <Panel title="Recent sign-ups">
            {data.recentUsers.length === 0 ? (
              <Empty text="No clients yet." />
            ) : (
              <ul className="divide-y divide-line">
                {data.recentUsers.map((u) => (
                  <li key={u.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold">{u.name || u.email}</p>
                      <p className="truncate text-[10.5px] text-muted">{u.email}</p>
                    </div>
                    <span className="text-[10.5px] text-muted">{new Date(u.createdAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Recent requests">
            {data.recentTransactions.length === 0 ? (
              <Empty text="No deposit or withdrawal requests yet." />
            ) : (
              <ul className="divide-y divide-line">
                {data.recentTransactions.map((tx) => (
                  <li key={tx.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold capitalize">
                        {tx.type} · {tx.email || `user ${tx.id}`}
                      </p>
                      <p className="text-[10.5px] text-muted">{new Date(tx.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="num text-[12.5px] font-semibold">${Number(tx.amount).toFixed(2)}</p>
                      <p className="text-[10px] capitalize text-muted">{tx.status}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      ) : null}
    </>
  );
}

function UsersSection() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const { data, loading, error, reload } = useAdminData<{ users: AdminUser[]; total: number }>(
    "admin.users",
    { page: 1, limit: 50, search: query || undefined },
    true,
    query,
  );

  const run = async (path: string, input: unknown, message: string) => {
    const result = await trpcMutation(path, input);
    if (result.ok) {
      toast.success(message);
      reload();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Panel
      title="Clients"
      description={data ? `${data.total} registered accounts` : undefined}
      action={
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search.trim());
          }}
        >
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="field-input h-8 w-44 pl-8 text-[12px]"
              placeholder="Search name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-ghost btn-sm">
            Search
          </button>
        </form>
      }
    >
      {error && <ErrorBox message={error} />}
      {loading && !data ? (
        <Spinner />
      ) : !data || data.users.length === 0 ? (
        <Empty text="No clients match this search." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12px]">
            <thead className="text-[10px] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="pb-2">Client</th>
                <th className="pb-2">KYC</th>
                <th className="pb-2 text-right">Balance</th>
                <th className="pb-2">Account</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.users.map((u) => (
                <tr key={u.id} className="align-middle">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold">{u.name || "—"}</p>
                    <p className="text-[10.5px] text-muted">{u.email}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={u.kycStatus === "approved" ? "ok" : u.kycStatus === "pending" ? "warn" : "muted"}>
                      {u.kycStatus ?? "none"}
                    </Badge>
                  </td>
                  <td className="num py-2.5 pr-3 text-right">${Number(u.balance ?? 0).toFixed(2)}</td>
                  <td className="py-2.5 pr-3 text-[11px] text-muted">{u.accountNumber ?? "—"}</td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={u.isActive ? "ok" : "bad"}>{u.isActive ? "active" : "suspended"}</Badge>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        onClick={() =>
                          run("admin.setUserActive", { userId: u.id, isActive: !u.isActive }, u.isActive ? "Account suspended" : "Account enabled")
                        }
                        className="rounded-full border border-line px-2.5 py-1 text-[10.5px] font-semibold hover:border-ink/30"
                      >
                        {u.isActive ? "Suspend" : "Enable"}
                      </button>
                      <button
                        onClick={() =>
                          run(
                            "admin.setUserRole",
                            { userId: u.id, role: u.role === "admin" ? "user" : "admin" },
                            u.role === "admin" ? "Admin role removed" : "Admin role granted",
                          )
                        }
                        className="rounded-full border border-line px-2.5 py-1 text-[10.5px] font-semibold hover:border-ink/30"
                      >
                        {u.role === "admin" ? "Remove admin" : "Make admin"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function KycSection() {
  const [status, setStatus] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const { data, loading, error, reload } = useAdminData<KycRow[]>("admin.kycQueue", { status }, true, status);

  const review = async (id: number, action: "approve" | "reject") => {
    const result = await trpcMutation("admin.reviewKyc", { kycId: id, action, note: notes[id] || undefined });
    if (result.ok) {
      toast.success(action === "approve" ? "KYC approved. The client was emailed." : "KYC rejected. The client was emailed.");
      reload();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Panel
      title="KYC review"
      description="Approve or reject identity documents. The client sees KYC verified only after approval."
      action={
        <select className="field-input h-8 w-auto text-[12px]" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All</option>
        </select>
      }
    >
      {error && <ErrorBox message={error} />}
      {loading && !data ? (
        <Spinner />
      ) : !data || data.length === 0 ? (
        <Empty text="No submissions in this view." />
      ) : (
        <div className="space-y-3">
          {data.map((row) => (
            <article key={row.id} className="rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold">{row.fullName}</p>
                  <p className="text-[11px] text-muted">
                    {row.email ?? `user ${row.userId}`} · {row.country} · DOB {row.dateOfBirth}
                  </p>
                </div>
                <Badge tone={row.status === "approved" ? "ok" : row.status === "pending" ? "warn" : "bad"}>{row.status}</Badge>
              </div>
              <div className="mt-3 grid gap-2 text-[11.5px] text-ink/70 sm:grid-cols-2">
                <p><span className="text-muted">Address:</span> {row.address}</p>
                <p><span className="text-muted">ID:</span> {row.idType.replace("_", " ")} · {row.idNumber}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {row.document ? (
                  <a
                    href={row.document}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost btn-sm"
                  >
                    <ExternalLink size={12} /> View document
                  </a>
                ) : (
                  <span className="text-[11px] text-muted">No document attached.</span>
                )}
                <span className="text-[10.5px] text-muted">Submitted {new Date(row.submittedAt).toLocaleString()}</span>
              </div>

              {row.status === "pending" && (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    className="field-input h-9 flex-1 text-[12px]"
                    placeholder="Reason (used when you reject)"
                    value={notes[row.id] ?? ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [row.id]: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <button onClick={() => review(row.id, "approve")} className="btn-primary btn-sm">
                      <CheckCircle2 size={13} /> Approve
                    </button>
                    <button
                      onClick={() => review(row.id, "reject")}
                      className="rounded-full border border-down/30 px-4 py-2 text-[12.5px] font-semibold text-down hover:bg-down/5"
                    >
                      <span className="flex items-center gap-1.5"><XCircle size={13} /> Reject</span>
                    </button>
                  </div>
                </div>
              )}
              {row.reviewNote && (
                <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-[11px] text-ink/70">Review note: {row.reviewNote}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}

function TransactionsSection({ type, title }: { type: "deposit" | "withdrawal"; title: string }) {
  const [status, setStatus] = useState<"pending" | "completed" | "cancelled" | "all">("pending");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const { data, loading, error, reload } = useAdminData<AdminTx[]>(
    "admin.transactions",
    { type, status, limit: 200 },
    true,
    `${type}:${status}`,
  );

  const review = async (id: number, action: "approve" | "reject") => {
    const result = await trpcMutation("admin.reviewTransaction", { id, action, note: notes[id] || undefined });
    if (result.ok) {
      toast.success(
        action === "approve"
          ? type === "deposit"
            ? "Deposit approved and the wallet was credited."
            : "Withdrawal approved and the wallet was debited."
          : "Request rejected. The client was emailed.",
      );
      reload();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Panel
      title={title}
      description="Approval moves the money. Nothing is credited or debited before you act."
      action={
        <select className="field-input h-8 w-auto text-[12px]" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Rejected</option>
          <option value="all">All</option>
        </select>
      }
    >
      {error && <ErrorBox message={error} />}
      {loading && !data ? (
        <Spinner />
      ) : !data || data.length === 0 ? (
        <Empty text="No requests in this view." />
      ) : (
        <div className="space-y-3">
          {data.map((tx) => (
            <article key={tx.id} className="rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold">
                    ${Number(tx.amount).toFixed(2)} {tx.currency} · {tx.method ?? "Bank transfer"}
                  </p>
                  <p className="text-[11px] text-muted">
                    {tx.name || "—"} · {tx.email ?? `user ${tx.userId}`} · {tx.accountNumber ?? "no account"}
                  </p>
                  <p className="text-[10.5px] text-muted">
                    {new Date(tx.createdAt).toLocaleString()} · wallet ${Number(tx.balance ?? 0).toFixed(2)}
                  </p>
                </div>
                <Badge tone={tx.status === "completed" ? "ok" : tx.status === "pending" ? "warn" : "bad"}>{tx.status}</Badge>
              </div>
              {tx.reference && <p className="mt-2 text-[11px] text-ink/70">Reference: {tx.reference}</p>}
              {tx.status === "pending" && (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    className="field-input h-9 flex-1 text-[12px]"
                    placeholder="Note to the client (used when you reject)"
                    value={notes[tx.id] ?? ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [tx.id]: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <button onClick={() => review(tx.id, "approve")} className="btn-primary btn-sm">
                      <CheckCircle2 size={13} /> Approve
                    </button>
                    <button
                      onClick={() => review(tx.id, "reject")}
                      className="rounded-full border border-down/30 px-4 py-2 text-[12.5px] font-semibold text-down hover:bg-down/5"
                    >
                      <span className="flex items-center gap-1.5"><XCircle size={13} /> Reject</span>
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}

function TradesSection() {
  const trades = useAdminData<TradeRow[]>("admin.allTrades", { limit: 100 }, true);
  const positions = useAdminData<TradeRow[]>("admin.allPositions", { limit: 100 }, true);

  return (
    <>
      <Panel title="Open and closed positions" description="Live positions across all client accounts.">
        {positions.error && <ErrorBox message={positions.error} />}
        {positions.loading && !positions.data ? (
          <Spinner />
        ) : !positions.data || positions.data.length === 0 ? (
          <Empty text="No positions have been opened yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[12px]">
              <thead className="text-[10px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="pb-2">Client</th>
                  <th className="pb-2">Symbol</th>
                  <th className="pb-2">Side</th>
                  <th className="pb-2 text-right">Volume</th>
                  <th className="pb-2 text-right">P&L</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {positions.data.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-3 text-[11px]">{row.email ?? "—"}</td>
                    <td className="py-2 pr-3 font-semibold">{row.symbol ?? "—"}</td>
                    <td className="py-2 pr-3 capitalize">{row.direction}</td>
                    <td className="num py-2 pr-3 text-right">{Number(row.volume)}</td>
                    <td className="num py-2 pr-3 text-right">{row.realizedPnl ? Number(row.realizedPnl).toFixed(2) : "0.00"}</td>
                    <td className="py-2 capitalize text-muted">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Trade history" description="Closed trades with net profit and loss.">
        {trades.error && <ErrorBox message={trades.error} />}
        {trades.loading && !trades.data ? (
          <Spinner />
        ) : !trades.data || trades.data.length === 0 ? (
          <Empty text="No closed trades yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[12px]">
              <thead className="text-[10px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="pb-2">Client</th>
                  <th className="pb-2">Symbol</th>
                  <th className="pb-2">Side</th>
                  <th className="pb-2 text-right">Volume</th>
                  <th className="pb-2 text-right">Net P&L</th>
                  <th className="pb-2">Closed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {trades.data.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-3 text-[11px]">{row.email ?? "—"}</td>
                    <td className="py-2 pr-3 font-semibold">{row.symbol ?? "—"}</td>
                    <td className="py-2 pr-3 capitalize">{row.direction}</td>
                    <td className="num py-2 pr-3 text-right">{Number(row.volume)}</td>
                    <td className={cn("num py-2 pr-3 text-right", Number(row.netPnl) >= 0 ? "text-up" : "text-down")}>
                      {Number(row.netPnl ?? 0).toFixed(2)}
                    </td>
                    <td className="py-2 text-[11px] text-muted">
                      {row.closedAt ? new Date(row.closedAt).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}

function EmailsSection() {
  const log = useAdminData<EmailRow[]>("admin.emailLog", { limit: 200 }, true);
  const status = useAdminData<{ configured: boolean; from: string }>("admin.emailStatus", undefined, true);

  return (
    <Panel
      title="Email log"
      description={
        status.data
          ? status.data.configured
            ? `Sending as ${status.data.from}`
            : "RESEND_API_KEY is not set. Messages are logged as skipped."
          : "Every notification the platform tried to send."
      }
    >
      {log.error && <ErrorBox message={log.error} />}
      {log.loading && !log.data ? (
        <Spinner />
      ) : !log.data || log.data.length === 0 ? (
        <Empty text="No emails have been attempted yet." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[12px]">
            <thead className="text-[10px] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="pb-2">To</th>
                <th className="pb-2">Template</th>
                <th className="pb-2">Subject</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {log.data.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 pr-3">{row.toEmail}</td>
                  <td className="py-2 pr-3 text-[11px] text-muted">{row.template}</td>
                  <td className="max-w-[240px] truncate py-2 pr-3">{row.subject}</td>
                  <td className="py-2 pr-3">
                    <Badge tone={row.status === "sent" ? "ok" : row.status === "failed" ? "bad" : "muted"}>{row.status}</Badge>
                    {row.error && <p className="mt-1 max-w-[260px] text-[10px] text-down">{row.error}</p>}
                  </td>
                  <td className="py-2 text-[10.5px] text-muted">{new Date(row.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function SettingsSection() {
  const settings = useAdminData<{ key: string; value: string | null }[]>("admin.settings", undefined, true);
  const [draft, setDraft] = useState<Record<string, string>>({});

  const save = async (key: string) => {
    const result = await trpcMutation("admin.updateSetting", { key, value: draft[key] ?? "" });
    if (result.ok) {
      toast.success("Setting saved");
      settings.reload();
    } else {
      toast.error(result.message);
    }
  };

  const defaults = [
    { key: "trading_enabled", label: "Trading enabled for clients", hint: "true or false" },
    { key: "deposits_enabled", label: "Deposit requests open", hint: "true or false" },
    { key: "withdrawals_enabled", label: "Withdrawal requests open", hint: "true or false" },
    { key: "support_email", label: "Support email shown to clients", hint: "name@example.com" },
    { key: "minimum_deposit", label: "Minimum deposit (USD)", hint: "100" },
  ];

  return (
    <Panel title="Platform settings" description="Values are stored in the database and can be changed at any time.">
      {settings.error && <ErrorBox message={settings.error} />}
      {settings.loading && !settings.data ? (
        <Spinner />
      ) : (
        <div className="space-y-3">
          {defaults.map((item) => {
            const stored = settings.data?.find((row) => row.key === item.key);
            const value = draft[item.key] ?? stored?.value ?? "";
            return (
              <div key={item.key} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <label className="flex-1">
                  <span className="mb-1 block text-[11.5px] font-semibold text-ink/70">{item.label}</span>
                  <input
                    className="field-input h-9 text-[12px]"
                    placeholder={item.hint}
                    value={value}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [item.key]: e.target.value }))}
                  />
                </label>
                <button onClick={() => save(item.key)} className="btn-primary btn-sm h-9">
                  <BadgeCheck size={13} /> Save
                </button>
              </div>
            );
          })}
          <p className="text-[10.5px] leading-relaxed text-muted">
            These values describe policy. Deposit and KYC approval always needs a manual admin action.
          </p>
        </div>
      )}
    </Panel>
  );
}

function Badge({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
        tone === "ok" && "bg-up/10 text-up",
        tone === "warn" && "bg-amber-500/10 text-amber-600",
        tone === "bad" && "bg-down/10 text-down",
        tone === "muted" && "bg-surface text-ink/60",
      )}
    >
      {children}
    </span>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p className="mb-3 flex items-start gap-2 rounded-xl border border-down/25 bg-down/5 p-3 text-[11.5px] leading-relaxed text-down">
      <AlertCircle size={14} className="mt-0.5 shrink-0" /> {message}
    </p>
  );
}
