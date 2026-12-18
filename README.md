# GGFUNDED Trading Hub

Build the GGFUNDED prop trading firm website following the attached master project prompt, with these decisions applied:

- Frontend only. Leave backend totally: no real auth, payments, database, broker connections or order execution. Use realistic mock data and frontend state, with clean integration boundaries for later (the existing Laravel backend and GoCharting may be connected in future).
- Use React (this platform's stack), not Next.js.
- Brand name: GGFUNDED (not "GGrace Funded").
- Logo: use the attached eagle logo (blue geometric eagle head with orange eye beside the GGFUNDED name) as the site logo, and use the eagle head as the favicon.
- Scope: everything in the brief. Public site first and polished (home, challenges/pricing with comparison and mock checkout, how it works, about, searchable FAQ, contact), then trader dashboard, admin dashboard, and mock trading terminal.

Brand and business facts from the existing GGFUNDED repo (https://github.com/ggracefunded/ggracefunded — a Laravel app, not to be modified):
- Colours: background #060B1F, surfaces #0D1533 / #131D44, lines #26325F, text #EAF0FF, muted #A3AFCF, blue #4A78FF, orange #FF7A1A, green #2DD4A0, red #FF6B7A, amber #FFB06B. Fonts: Inter (body) and Space Grotesk (headings).
- Existing hero headline: "Trade with discipline. Progress with GGFUNDED."
- Approved pricing, $5,000 Two-Step only: ALPHA $15 (3% daily / 6% max drawdown), DELTA $18 (4% / 8%), OMEGA $20 (5% / 10%). Same targets across all three; the difference is drawdown room.
- Working-draft rules (not final): Phase 1 target 8%, Phase 2 target 5%, minimum 5 trading days, 80/20 funded split (simulated), daily reset UTC, drawdown measured from starting balance.
- Pay Later option: $5 non-refundable activation fee, pay the balance after passing to start the funded phase.
- Account states: Active evaluation, Pass under review, Payment required, Funded (simulated), Breached, Suspended, Closed.
- Risk disclosure: GGFUNDED provides simulated trading evaluations; balances are simulated and not owned by the trader; no result is guaranteed.
- Legal pages (terms, privacy, refunds, risk, pay later, complaints) are placeholders pending legal counsel.
- No contact email or social accounts exist yet — don't invent them.
- Other account sizes ($10k–$200k) are not priced yet: show them as clearly marked placeholders in an editable config file.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/445ce9eb-1508-4b04-b2f2-9a6176698422).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
