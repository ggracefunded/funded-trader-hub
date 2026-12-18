import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { MOCK_NOW } from "@/config/brand";
import { defaultChallengeConfig } from "@/config/challenges";
import { initialAccounts } from "@/data/accounts";
import { initialPayouts } from "@/data/payouts";
import { initialTickets } from "@/data/tickets";
import { DEMO_TRADER_ID } from "@/data/traders";
import { usePersistentState } from "@/lib/persist";
import type { AccountStatus, ChallengeConfig, ModelId, Payout, PayoutStatus, PlanId, Session, Ticket, TicketStatus, TradingAccount } from "@/types";

/**
 * Frontend-only app state. The session, accounts and reward requests are remembered in this
 * browser; the rest resets on reload. A real backend replaces this later.
 */
interface AppState {
  /** undefined while the saved session is still being read. */
  session: Session | null | undefined;
  signIn: (session: Session) => void;
  signOut: () => void;
  config: ChallengeConfig;
  setConfig: (config: ChallengeConfig) => void;
  resetConfig: () => void;
  accounts: TradingAccount[];
  setAccountStatus: (id: string, status: AccountStatus) => void;
  /** One order can hold several accounts. Instant funding accounts start funded. */
  addDemoAccounts: (order: { planId: PlanId; modelId: ModelId; size: number; payLater: boolean; quantity: number }) => TradingAccount[];
  payouts: Payout[];
  setPayoutStatus: (id: string, status: PayoutStatus) => void;
  requestPayout: (accountId: string, amount: number, method?: string) => void;
  tickets: Ticket[];
  setTicketStatus: (id: string, status: TicketStatus) => void;
  replyToTicket: (id: string, body: string) => void;
}

const Ctx = createContext<AppState | null>(null);
const SESSION_KEY = "ggfunded.demo-session";

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [config, setConfig] = useState<ChallengeConfig>(defaultChallengeConfig);
  const [accounts, setAccounts] = usePersistentState<TradingAccount[]>("accounts.v1", initialAccounts);
  const [payouts, setPayouts] = usePersistentState<Payout[]>("payouts.v1", initialPayouts);
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      setSession(raw ? (JSON.parse(raw) as Session) : null);
    } catch {
      setSession(null);
    }
  }, []);

  const signIn = useCallback((next: Session) => {
    setSession(next);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    window.localStorage.removeItem(SESSION_KEY);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      session,
      signIn,
      signOut,
      config,
      setConfig,
      resetConfig: () => setConfig(defaultChallengeConfig),
      accounts,
      setAccountStatus: (id, status) => setAccounts((list) => list.map((a) => (a.id === id ? { ...a, status } : a))),
      addDemoAccounts: ({ planId, modelId, size, payLater, quantity }) => {
        const instant = modelId === "instant";
        const added = Array.from({ length: quantity }, (_, i): TradingAccount => {
          const n = 500400 + accounts.length + i;
          const now = new Date().toISOString();
          return {
            id: `acc-${n}`,
            number: `GG-${n}`,
            traderId: DEMO_TRADER_ID,
            planId,
            modelId,
            size,
            stage: instant ? "funded" : "phase1",
            status: instant ? "funded" : "active",
            balance: size,
            equity: size,
            todayPnl: 0,
            tradingDays: 0,
            createdAt: now,
            payLater,
          };
        });
        setAccounts((list) => [...added, ...list]);
        return added;
      },
      payouts,
      setPayoutStatus: (id, status) =>
        setPayouts((list) => list.map((p) => (p.id === id ? { ...p, status, processedAt: MOCK_NOW } : p))),
      requestPayout: (accountId, amount, method = "Bank transfer") =>
        setPayouts((list) => [
          { id: `PO-${3013 + list.length}`, accountId, traderId: DEMO_TRADER_ID, amount, status: "pending", requestedAt: new Date().toISOString(), processedAt: null, method },
          ...list,
        ]),
      tickets,
      setTicketStatus: (id, status) => setTickets((list) => list.map((t) => (t.id === id ? { ...t, status } : t))),
      replyToTicket: (id, body) =>
        setTickets((list) =>
          list.map((t) =>
            t.id === id ? { ...t, status: "pending", messages: [...t.messages, { from: "support", body, at: MOCK_NOW }] } : t,
          ),
        ),
    }),
    [session, signIn, signOut, config, accounts, payouts, tickets, setAccounts, setPayouts],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}

/** The signed-in demo trader's accounts. */
export function useMyAccounts(): TradingAccount[] {
  const { accounts } = useAppState();
  return useMemo(() => accounts.filter((a) => a.traderId === DEMO_TRADER_ID), [accounts]);
}
