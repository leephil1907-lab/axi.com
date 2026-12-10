import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiRequest, isApiConfigured } from "./api";

export type Activity = {
  id: string;
  label: string;
  detail: string;
  amount: number;
  date: string;
  kind: "deposit" | "withdrawal" | "trade" | "copy";
};

export type User = { name: string; email: string };

type Summary = {
  user: User | null;
  balance: number;
  openPnl: number;
  equity: number;
  activity: Activity[];
  copied: string[];
  connected: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  logout: () => Promise<void>;
};

const AccountContext = createContext<Summary | null>(null);

const EMPTY = {
  user: null as User | null,
  balance: 0,
  openPnl: 0,
  activity: [] as Activity[],
  copied: [] as string[],
  connected: false,
  loading: false,
  error: null as string | null,
};

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => ({ ...EMPTY, loading: isApiConfigured }));
  const [nonce, setNonce] = useState(0);

  const refresh = useCallback(() => {
    setState((prev) => ({ ...prev, loading: isApiConfigured, error: null }));
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!isApiConfigured) return;
    let alive = true;
    void (async () => {
      const result = await apiRequest<{
        user?: User | null;
        balance?: number;
        openPnl?: number;
        activity?: Activity[];
        copied?: string[];
      }>("/account/summary");
      if (!alive) return;
      if (!result.ok) {
        setState((prev) => ({
          ...prev,
          loading: false,
          connected: false,
          error: result.message,
          user: null,
          balance: 0,
          openPnl: 0,
          activity: [],
          copied: [],
        }));
        return;
      }
      const { data } = result;
      setState({
        user: data.user ?? null,
        balance: Number.isFinite(data.balance) ? Number(data.balance) : 0,
        openPnl: Number.isFinite(data.openPnl) ? Number(data.openPnl) : 0,
        activity: Array.isArray(data.activity) ? data.activity : [],
        copied: Array.isArray(data.copied) ? data.copied : [],
        connected: Boolean(data.user),
        loading: false,
        error: null,
      });
    })();
    return () => {
      alive = false;
    };
  }, [nonce]);

  const logout = useCallback(async () => {
    if (isApiConfigured) await apiRequest("/auth/logout", { method: "POST" });
    setState({ ...EMPTY });
  }, []);

  const value = useMemo<Summary>(
    () => ({
      user: state.user,
      balance: state.balance,
      openPnl: state.openPnl,
      equity: state.connected ? state.balance + state.openPnl : 0,
      activity: state.activity,
      copied: state.copied,
      connected: state.connected,
      loading: state.loading,
      error: state.error,
      refresh,
      logout,
    }),
    [state, refresh, logout],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside AccountProvider");
  return ctx;
}
