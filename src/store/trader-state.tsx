import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";

import { initialOrders } from "@/data/orders";
import { usePersistentState } from "@/lib/persist";
import { matchesPromo } from "@/lib/rules";
import type { Order, Profile } from "@/types";

import { useAppState } from "./app-state";

/** Everything the trader changes outside trading itself. Saved in this browser until a backend is linked. */
export interface TraderData {
  promoApplied: boolean;
  profile: Profile;
  orders: Order[];
  joinedCompetitions: string[];
  lessonsDone: string[];
  tutorialDone: string[];
  notificationsRead: string[];
  contracts: Record<string, { name: string; at: string }>;
  copier: { enabled: boolean; masterId: string | null; followers: Record<string, number> };
  affiliate: { code: string; joinedAt: string } | null;
  communityJoined: string[];
}

const defaults: TraderData = {
  promoApplied: true,
  profile: { username: "", publicNameMode: "real", usernameChangedAt: null, avatar: null, country: "", phone: "", address1: "", address2: "", socials: {} },
  orders: initialOrders,
  joinedCompetitions: [],
  lessonsDone: [],
  tutorialDone: [],
  notificationsRead: [],
  contracts: {},
  copier: { enabled: false, masterId: null, followers: {} },
  affiliate: null,
  communityJoined: [],
};

const revive = (saved: unknown): TraderData => {
  const s = (saved && typeof saved === "object" ? saved : {}) as Partial<TraderData>;
  return { ...defaults, ...s, profile: { ...defaults.profile, ...(s.profile ?? {}) }, copier: { ...defaults.copier, ...(s.copier ?? {}) } };
};

interface TraderState {
  data: TraderData;
  /** false until saved data has been read. */
  ready: boolean;
  patch: (next: Partial<TraderData> | ((d: TraderData) => Partial<TraderData>)) => void;
  setProfile: (next: Partial<Profile>) => void;
  /** true when the code was accepted. */
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  addOrder: (order: Order) => void;
  /** Add or remove a value in one of the id lists. */
  toggle: (list: "joinedCompetitions" | "lessonsDone" | "tutorialDone" | "communityJoined", id: string, on?: boolean) => void;
}

const Ctx = createContext<TraderState | null>(null);

export function TraderProvider({ children }: { children: ReactNode }) {
  const { config } = useAppState();
  const [data, setData, ready] = usePersistentState<TraderData>("trader.v1", defaults, revive);

  const patch = useCallback<TraderState["patch"]>((next) => setData((d) => ({ ...d, ...(typeof next === "function" ? next(d) : next) })), [setData]);

  const value = useMemo<TraderState>(
    () => ({
      data,
      ready,
      patch,
      setProfile: (next) => patch((d) => ({ profile: { ...d.profile, ...next } })),
      applyPromo: (code) => {
        if (!matchesPromo(config, code)) return false;
        patch({ promoApplied: true });
        return true;
      },
      removePromo: () => patch({ promoApplied: false }),
      addOrder: (order) => patch((d) => ({ orders: [order, ...d.orders] })),
      toggle: (list, id, on) =>
        patch((d) => {
          const has = d[list].includes(id);
          const want = on ?? !has;
          return { [list]: want ? (has ? d[list] : [...d[list], id]) : d[list].filter((x) => x !== id) };
        }),
    }),
    [data, ready, patch, config],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTrader(): TraderState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTrader must be used inside TraderProvider");
  return ctx;
}
