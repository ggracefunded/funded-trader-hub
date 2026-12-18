import { MOCK_NOW } from "@/config/brand";
import { hashSeed, pick, seeded } from "@/lib/seed";
import type { Trader } from "@/types";

/** MOCK DATA: every trader here is fictional. */
export const DEMO_TRADER_ID = "trd-1001";

const FIRST = ["Alex", "Maya", "Daniel", "Sofia", "Kwame", "Priya", "Lucas", "Amara", "Jonas", "Leila", "Tomas", "Ife", "Noah", "Hana", "Mateo", "Zara", "Emeka", "Clara", "Ravi", "Nina"];
const LAST = ["Morgan", "Okafor", "Silva", "Novak", "Mensah", "Sharma", "Becker", "Diallo", "Lindqvist", "Haddad", "Costa", "Adeyemi", "Fischer", "Tanaka", "Rossi", "Khan", "Eze", "Dubois", "Patel", "Petrov"];
const COUNTRIES = ["Nigeria", "United Kingdom", "Germany", "Brazil", "Ghana", "India", "Spain", "South Africa", "Sweden", "UAE", "Portugal", "Kenya", "Canada", "Japan", "Italy"];

const DAY = 86400000;
const now = Date.parse(MOCK_NOW);

function build(): Trader[] {
  const rand = seeded(hashSeed("ggfunded-traders"));
  const list: Trader[] = [
    {
      id: DEMO_TRADER_ID,
      name: "Alex Morgan",
      email: "alex.morgan@example.com",
      country: "United Kingdom",
      joinedAt: new Date(now - 64 * DAY).toISOString(),
      status: "active",
    },
  ];
  for (let i = 1; i < 28; i++) {
    const first = FIRST[i % FIRST.length] ?? "Sam";
    const last = LAST[(i * 7 + 3) % LAST.length] ?? "Lee";
    const roll = rand();
    list.push({
      id: `trd-${1001 + i}`,
      name: `${first} ${last}`,
      email: `${first}.${last}`.toLowerCase() + "@example.com",
      country: pick(rand, COUNTRIES),
      joinedAt: new Date(now - Math.floor(rand() * 120 + 1) * DAY).toISOString(),
      status: roll > 0.9 ? "suspended" : roll > 0.72 ? "inactive" : "active",
    });
  }
  return list;
}

export const traders: Trader[] = build();

export const traderById = (id: string) => traders.find((t) => t.id === id);
