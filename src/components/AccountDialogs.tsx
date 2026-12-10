import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

type DialogsApi = {
  /** Sends the visitor to the real account registration flow. */
  openAccount: () => void;
};

const DialogsContext = createContext<DialogsApi | null>(null);

/**
 * Conversion actions route to the account page rather than imitating a
 * sign-up or login. No account is created on the client.
 */
export function AccountDialogsProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const openAccount = useCallback(() => {
    navigate("/account?mode=register");
  }, [navigate]);

  const api = useMemo(() => ({ openAccount }), [openAccount]);

  return <DialogsContext.Provider value={api}>{children}</DialogsContext.Provider>;
}

export function useDialogs() {
  const ctx = useContext(DialogsContext);
  if (!ctx) throw new Error("useDialogs must be used inside AccountDialogsProvider");
  return ctx;
}
