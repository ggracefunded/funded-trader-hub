import { z } from "zod";

/** First message per field from a failed zod parse. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

/** Shared URL state for pages that show one selected account. */
export const accountSearch = z.object({ account: z.string().optional().catch(undefined) });
