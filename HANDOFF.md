# GGFUNDED — handoff brief for any AI or developer

Read this whole file before writing code. It replaces the original "master project prompt" and
includes the owner's later decisions. Progress is tracked in `roadmap.md`.

## 0. Owner decisions, December 2026 (these override anything below that conflicts)
- Design and wording follow Goat Funded Trader, Atlas Funded and AquaFunded closely: same page structure,
  level of detail and phrasing style ("Get Funded", "Trade our capital", "Unlock capital / Trade / Earn").
- Never show those firms' names on the site. Keep GGFUNDED's own colours (navy, blue, orange call to action).
- Do not repeat "simulated" in page copy or labels. It is stated once, in the footer small print
  (`brand.riskDisclosure`), the way those firms do it.
- Do not copy their payout material: no payout guarantees, totals paid, payout lists, trader counts or reviews.
- The logo is a wordmark plus the eagle (`src/components/layout/Logo.tsx`) until the original artwork is supplied.
- Images are plain files inside the repo so the site works on any host: `public/brand/ggfunded-eagle.png`,
  `public/favicon.png`, `public/favicon.ico`. Do not use `.asset.json` pointers or `/__l5e/` URLs (Lovable-only).
- No "coming soon" / "to be confirmed" anywhere: every page is complete. Sizes $10K–$200K are priced, the trading
  period is unlimited, and leverage, news / weekend / EA rules, reward cycle and methods are set in
  `src/config/challenges.ts`. Values beyond the approved $5K table were proposed by the builder; the owner edits them there.
- Legal pages have full plain-language text in `src/data/legal.ts` (to be reviewed by counsel before launch).
- The home hero has a looping film clip (`HeroFilm.tsx`, files in `public/media/ggfunded-hero-film.mp4` and
  `-poster.jpg`) with a code-drawn moving chart on top (`HeroChart.tsx`). Never a carousel.
- Sections 3, 4 (logo paths) and 9 below are superseded where they conflict with the lines above.

## 1. What is being built
A premium, conversion-focused website for **GGFUNDED**, a proprietary trading firm that sells
**simulated trading evaluations**. Four parts, built in this order:

1. Public site: home, challenges/pricing (with comparison and mock checkout), how it works,
   about, searchable FAQ, contact, legal placeholders.
2. Trader dashboard (own layout).
3. Admin dashboard (own layout, operations feel, visibly different from the trader one).
4. Mock trading terminal (visual prototype).

Visual benchmark: FTMO, Goat Funded Trader, AquaFunded, FundedNext, Atlas Funded, FundingPips,
Maven Trading. Study their patterns; do not copy any one of them.

## 2. Hard boundaries (the owner was explicit)
- **Frontend only.** No real sign-in, payments, database, broker connection, order execution,
  payout processing, live market data or risk engine. Mock data and frontend state only.
- Do **not** add a backend, do not enable Lovable Cloud/Supabase, do not design the API.
  The owner has an existing Laravel backend (github.com/ggracefunded/ggracefunded — do not modify)
  and will link their own API and GoCharting later. Just leave clean seams (section 7).
- Build only what is asked. No extras.
- Brand name is **GGFUNDED**, never "GGrace Funded".
- Never invent: contact emails, social accounts, statistics, testimonials, company history,
  regulatory approvals, awards. Where something is unknown, show a clearly marked placeholder.
- The terminal must never look connected to a live market or broker. Label it as sample data;
  demo orders stay in the browser.

## 3. Business facts (source of truth)
**Approved pricing — $5,000 Two-Step only**

| Plan  | Fee | Daily drawdown | Max drawdown |
|-------|-----|----------------|--------------|
| ALPHA | $15 | 3%             | 6%           |
| DELTA | $18 | 4%             | 8%           |
| OMEGA | $20 | 5%             | 10%          |

Targets are the same on all three; the only difference is drawdown room.

**Working-draft rules (label as draft, not final):** Phase 1 target 8%, Phase 2 target 5%,
minimum 5 trading days, 80/20 funded split (simulated), daily reset 00:00 UTC, drawdown measured
from starting balance. Maximum trading period: not decided (show "To be confirmed").

**Pay Later:** $5 non-refundable activation fee now; the balance of the fee is paid after passing,
to start the funded phase. (Assumption in code: balance = plan fee − $5. Confirm with owner.)

**Other sizes** $10k, $25k, $50k, $100k, $200k: not priced. Show as "Pricing to be announced"
placeholders, not purchasable, driven by `src/config/challenges.ts`.

**Account states:** Active evaluation, Pass under review, Payment required, Funded (simulated),
Breached, Suspended, Closed.

**Risk disclosure (show in footer, checkout, dashboards, terminal):** GGFUNDED provides simulated
trading evaluations. Account balances are simulated and are not owned by the trader. No result,
payout or funded status is guaranteed.

**Legal pages** (terms, privacy, refunds, risk, pay later, complaints): placeholders pending
legal counsel. **Contact:** no email or socials exist yet — contact page has a form UI only.
**Instruments:** final list not confirmed; the list in `src/config/brand.ts` is an indicative
placeholder and must be labelled so.

## 4. Brand
- Colours: background `#060B1F`, surfaces `#0D1533` / `#131D44`, lines `#26325F`, text `#EAF0FF`,
  muted `#A3AFCF`, blue `#4A78FF` (primary), orange `#FF7A1A` (accent/CTA highlight),
  green `#2DD4A0`, red `#FF6B7A`, amber `#FFB06B`. Dark theme only.
- Fonts: Inter (body), Space Grotesk (headings). Load with `<link>` in `__root.tsx` head, never CSS `@import`.
- Hero headline: "Trade with discipline. Progress with GGFUNDED."
- Logo: blue geometric eagle head with orange eye + GGFUNDED wordmark.
  - Full logo: `src/assets/ggfunded-logo.png.asset.json` (use `.url`)
  - Eagle only: `src/assets/ggfunded-eagle.png.asset.json`
  - Favicon: `public/favicon.png` (must be linked in `__root.tsx`, `/favicon.ico` is deleted)
- Tone: institutional fintech, clean, restrained. Avoid heavy gradients, glassmorphism,
  cartoon art, over-rounded cards, clutter.

## 5. Tech stack and rules
- TanStack Start v1 (React 19, TanStack Router file routes in `src/routes`), TypeScript strict,
  Tailwind CSS v4 (config in `src/styles.css`, no tailwind.config), shadcn/ui in
  `src/components/ui`, lucide-react, recharts, sonner for toasts, zod + react-hook-form.
  Package manager: bun. Tests: `bunx vitest run`.
- Not Next.js (owner agreed to React on this platform). No extra animation library needed;
  use CSS transitions.
- Styling: only semantic tokens (`bg-background`, `bg-surface`, `bg-surface-2`, `text-muted-foreground`,
  `text-primary`, `text-orange`, `text-success`, `text-danger`, `text-warning`, `border-border`).
  No hard-coded colour classes in components. Utilities defined: `font-display`, `tabular`,
  `shadow-card`, `shadow-glow`, `bg-grid`, `container-page`.
- TypeScript flags to respect: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noPropertyAccessFromIndexSignature`.
- Pages render on the server first: no `Math.random()`/`Date.now()` during render. All mock data
  is seeded and uses the fixed clock `MOCK_NOW` in `src/config/brand.ts`. Read `localStorage`
  only inside `useEffect`.
- Every route file sets its own `head()` title and description. Use `<Link>` for navigation.

## 6. Planned structure
```
src/config/      brand.ts, challenges.ts            (editable business config)  DONE
src/types/       index.ts                           (all shared types)          DONE
src/lib/         rules.ts (fees, objectives), format.ts                        DONE
src/test/        rules.test.ts                                                  DONE
src/data/        faq.ts, traders.ts, accounts.ts, trades.ts, payouts.ts,
                 certificates.ts, tickets.ts, market.ts (seeded candles), admin.ts
src/store/       app-state.tsx  (React context: session, challenge config,
                 accounts, payouts, tickets — admin edits change this state)
src/services/    auth.ts, checkout.ts, accounts.ts, market-data.ts, execution.ts
                 (interfaces + mock implementations — the only seam to a real API)
src/components/  layout/ marketing/ dashboard/ admin/ trading/ shared/ ui/
src/routes/
  index.tsx                      home
  challenges.tsx                 plans, size picker, comparison
  checkout.tsx                   mock checkout (?plan=&size=&pay=)
  how-it-works.tsx  about.tsx  faq.tsx  contact.tsx
  legal.$slug.tsx                terms|privacy|refunds|risk|pay-later|complaints
  login.tsx  register.tsx        mock sign-in (trader / admin demo)
  dashboard.tsx                  trader layout with <Outlet/>
    dashboard.index.tsx, dashboard.accounts.index.tsx, dashboard.accounts.$accountId.tsx,
    dashboard.objectives.tsx, dashboard.history.tsx, dashboard.payouts.tsx,
    dashboard.certificates.tsx, dashboard.settings.tsx
  admin.tsx                      admin layout with <Outlet/>
    admin.index.tsx, admin.traders.index.tsx, admin.traders.$traderId.tsx,
    admin.challenges.tsx, admin.accounts.tsx, admin.payouts.tsx, admin.support.tsx
  trading.tsx                    terminal (full screen)
```

## 7. Integration seams (for the owner's later API + GoCharting work)
- Pages never import mock data directly for actions; they call `src/services/*`. Swapping a mock
  implementation for a real HTTP client must not require page changes.
- The chart is one component, `components/trading/ChartPanel`, that takes
  `{ symbol, timeframe, candles }`. Replacing it with GoCharting's widget should touch that file only.
- Trading components (`components/trading`) stay separate from account-management components.
- Make no assumption about which execution provider will be used.

## 8. Page requirements (short form)
**Home:** nav, hero (headline above, CTAs "Start Challenge" and "Explore Challenges"), plan cards,
account-size strip, how it works, why GGFUNDED, instruments, trading conditions, profit split,
payout information, trader stories (honest placeholder — no fake quotes), FAQ preview, footer.
**Challenges:** size selector (only $5K active), three plan cards with fee, targets, drawdowns,
split, min days, max period, type; side-by-side comparison table; Pay Later explained; CTA to checkout.
**Checkout:** order summary, pay in full or Pay Later, details form with validation, terms tick-box,
clear "demo — no payment is taken" notice, success state. No card-number fields.
**How it works:** 8 steps (select, purchase, receive simulated credentials, trade by rules, hit
objectives, pass, next stage, eligible rewards per terms).
**About:** intro, mission, vision, values, why GGFUNDED exists — no invented history.
**FAQ:** search + categories; must include the 10 questions from the original brief.
**Contact:** form UI with validation, support categories, FAQ links; no invented email/socials.
**Trader dashboard:** overview (balance, equity, P/L, daily and max drawdown, target progress,
trading days, status, recent trades, equity chart); my accounts; account details (summary,
positions, closed trades, statistics, drawdown, objectives, activity); objectives; trading history
(search, sort, filter, pagination); rewards and payouts (illustrative); certificates (preview +
download UI); profile and settings (personal, password UI, notifications, preferences, security).
**Admin:** overview KPIs + revenue chart + recent registrations/activity; traders (search, filters,
profile); challenge editor (updates frontend state, reflected on the pricing page); accounts
(change status); payouts (pending/approved/completed/rejected, approve/reject); support tickets
(list, category, status, priority, detail view, reply).
**Terminal:** instrument selector, candlestick chart, timeframes, chart toolbar, buy/sell ticket
with volume, stop loss, take profit, balance, equity, open positions, pending orders, history,
P/L summary. "Sample data — not connected" always visible.
**Everywhere:** responsive, mobile nav, sidebars, tabs, modals, toasts, form validation, loading /
empty / error states. No button that does nothing.

## 9. Open questions for the owner
1. Pay Later balance: is it plan fee − $5, or the full fee on top of the $5?
2. Maximum trading period (or none)?
3. Final instrument list and trading conditions (leverage, weekend holding, news trading, EAs).
4. Payout cadence and methods for the funded (simulated) stage.
5. Prices for $10k–$200k.
6. Public contact email and social accounts.
7. Final legal text from counsel.
