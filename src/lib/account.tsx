import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getAuthToken, setAuthToken, trpcQuery } from "./api";

export type Activity = {
  id: string;
  label: string;
  detail: string;
  amount: number;
  date: string;
  kind: "deposit" | "withdrawal" | "trade" | "copy";
};

export type User = { name: string; email: string; role?: string };

export type KycState = {
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
  fullName: string;
} | null;

export type TransactionRow = {
  id: number;
  type: string;
  amount: number;
  currency: string;
  status: string;
  method: string | null;
  reference: string | null;
  createdAt: string;
  completedAt: string | null;
};

type Summary = {
  user: User | null;
  balance: number;
  openPnl: number;
  equity: number;
  accountNumber: string | null;
  activity: Activity[];
  transactions: TransactionRow[];
  kyc: KycState;
  connected: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  signIn: (token: string) => void;
  logout: () => void;
};

const AccountContext = createContext<Summary | null>(null);

const EMPTY = {
  user: null as User | null,
  balance: 0,
  openPnl: 0,
  accountNumber: null as string | null,
  activity: [] as Activity[],
  transactions: [] as TransactionRow[],
  kyc: null as KycState,
  connected: false,
  loading: false,
  error: null as string | null,
};

type SummaryPayload = {
  user: User;
  balance: number;
  openPnl: number;
  equity: number;
  accountNumber: string;
  activity: Activity[];
  transactions: TransactionRow[];
  kyc: KycState;
};

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => ({ ...EMPTY, loading: Boolean(getAuthToken()) }));
  const [nonce, setNonce] = useState(0);

  const refresh = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    let alive = true;
    void (async () => {
      const result = await trpcQuery<SummaryPayload>("account.summary");
      if (!alive) return;
      if (!result.ok) {
        setState((prev) => ({
          ...prev,
          loading: false,
          connected: false,
          error: result.status === 401 ? null : result.message,
          user: null,
        }));
        if (result.status === 401) setAuthToken(null);
        return;
      }
      const data = result.data;
      setState({
        user: data.user ?? null,
        balance: Number.isFinite(data.balance) ? Number(data.balance) : 0,
        openPnl: Number.isFinite(data.openPnl) ? Number(data.openPnl) : 0,
        accountNumber: data.accountNumber ?? null,
        activity: Array.isArray(data.activity) ? data.activity : [],
        transactions: Array.isArray(data.transactions) ? data.transactions : [],
        kyc: data.kyc ?? null,
        connected: Boolean(data.user),
        loading: false,
        error: null,
      });
    })();
    return () => {
      alive = false;
    };
  }, [nonce]);

  const signIn = useCallback((token: string) => {
    setAuthToken(token);
    refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    setAuthToken(null);
    setState({ ...EMPTY });
  }, []);

  const value = useMemo<Summary>(
    () => ({
      user: state.user,
      balance: state.balance,
      openPnl: state.openPnl,
      equity: state.connected ? state.balance + state.openPnl : 0,
      accountNumber: state.accountNumber,
      activity: state.activity,
      transactions: state.transactions,
      kyc: state.kyc,
      connected: state.connected,
      loading: state.loading,
      error: state.error,
      refresh,
      signIn,
      logout,
    }),
    [state, refresh, signIn, logout],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside AccountProvider");
  return ctx;
}

export function kycLabel(kyc: KycState) {
  if (!kyc) return "Not submitted";
  if (kyc.status === "approved") return "KYC verified";
  if (kyc.status === "pending") return "KYC pending review";
  return "KYC rejected";
}
