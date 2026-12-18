import { MOCK_NOW } from "@/config/brand";
import type { Certificate, Payout } from "@/types";

import { DEMO_TRADER_ID } from "./traders";

/** MOCK DATA: illustrative reward records. No real money has moved. */
const DAY = 86400000;
const now = Date.parse(MOCK_NOW);
const d = (days: number) => new Date(now - days * DAY).toISOString();

export const initialPayouts: Payout[] = [
  { id: "PO-3012", accountId: "acc-500033", traderId: DEMO_TRADER_ID, amount: 96.4, status: "pending", requestedAt: d(1), processedAt: null, method: "Bank transfer" },
  { id: "PO-2987", accountId: "acc-500033", traderId: DEMO_TRADER_ID, amount: 158.56, status: "completed", requestedAt: d(16), processedAt: d(14), method: "Bank transfer" },
  { id: "PO-2941", accountId: "acc-500033", traderId: DEMO_TRADER_ID, amount: 74.2, status: "completed", requestedAt: d(31), processedAt: d(29), method: "Crypto (USDT)" },
  { id: "PO-3010", accountId: "acc-500223", traderId: "trd-1004", amount: 212.8, status: "pending", requestedAt: d(1), processedAt: null, method: "Crypto (USDT)" },
  { id: "PO-3008", accountId: "acc-500251", traderId: "trd-1009", amount: 131.1, status: "pending", requestedAt: d(2), processedAt: null, method: "Bank transfer" },
  { id: "PO-3004", accountId: "acc-500262", traderId: "trd-1012", amount: 88, status: "approved", requestedAt: d(3), processedAt: d(2), method: "Bank transfer" },
  { id: "PO-3001", accountId: "acc-500279", traderId: "trd-1015", amount: 176.35, status: "approved", requestedAt: d(4), processedAt: d(3), method: "Crypto (USDT)" },
  { id: "PO-2996", accountId: "acc-500223", traderId: "trd-1004", amount: 143.9, status: "completed", requestedAt: d(9), processedAt: d(7), method: "Crypto (USDT)" },
  { id: "PO-2990", accountId: "acc-500301", traderId: "trd-1019", amount: 64.75, status: "rejected", requestedAt: d(12), processedAt: d(11), method: "Bank transfer" },
  { id: "PO-2979", accountId: "acc-500251", traderId: "trd-1009", amount: 201.2, status: "completed", requestedAt: d(19), processedAt: d(17), method: "Bank transfer" },
  { id: "PO-2965", accountId: "acc-500318", traderId: "trd-1022", amount: 52.3, status: "rejected", requestedAt: d(24), processedAt: d(23), method: "Crypto (USDT)" },
  { id: "PO-2952", accountId: "acc-500262", traderId: "trd-1012", amount: 119.6, status: "completed", requestedAt: d(27), processedAt: d(25), method: "Bank transfer" },
];

export const certificates: Certificate[] = [
  { id: "CERT-0097-P1", kind: "phase", accountId: "acc-500097", title: "Phase 1 Completed", issuedAt: d(18), traderName: "Alex Morgan", detail: "OMEGA $5,000 Two-Step · 8% target reached", facts: [["Account size", "$5,000"], ["Plan", "OMEGA"], ["Profit target", "8%"]] },
  { id: "CERT-0033-P1", kind: "phase", accountId: "acc-500033", title: "Phase 1 Completed", issuedAt: d(44), traderName: "Alex Morgan", detail: "DELTA $5,000 Two-Step · 8% target reached", facts: [["Account size", "$5,000"], ["Plan", "DELTA"], ["Profit target", "8%"]] },
  { id: "CERT-0033-P2", kind: "passed", accountId: "acc-500033", title: "Evaluation Passed", issuedAt: d(36), traderName: "Alex Morgan", detail: "DELTA $5,000 Two-Step · Phase 2 completed", facts: [["Account size", "$5,000"], ["Plan", "DELTA"], ["Phases passed", "2 of 2"]] },
];
