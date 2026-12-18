import type { Profile } from "@/types";

export const USERNAME_LOCK_DAYS = 30;
const DAY = 86400000;

/** Null when the username is acceptable, otherwise the reason it is not. */
export function validateUsername(input: string): string | null {
  const u = input.trim();
  if (u.length < 2 || u.length > 30) return "Use between 2 and 30 characters";
  if (!/^[A-Za-z0-9._]+$/.test(u)) return "Only English letters, numbers, periods and underscores";
  if (!/[A-Za-z]/.test(u)) return "Include at least one letter";
  return null;
}

/** "Alex Morgan" becomes "Alex M." */
export function shortName(full: string): string {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "Trader";
  const last = parts.length > 1 ? parts[parts.length - 1] : undefined;
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

/** The name shown on leaderboards, track record and share cards. */
export function publicName(profile: Pick<Profile, "username" | "publicNameMode">, realName: string): string {
  return profile.publicNameMode === "username" && profile.username ? profile.username : shortName(realName);
}

/** When the username may change again, or null when it can change now. */
export function usernameUnlocksAt(changedAt: string | null, now: number): Date | null {
  if (!changedAt) return null;
  const at = Date.parse(changedAt) + USERNAME_LOCK_DAYS * DAY;
  return at > now ? new Date(at) : null;
}
