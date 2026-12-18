/**
 * Legal documents shown at /legal/$slug. Plain-language terms that match the rules in
 * src/config/challenges.ts. Have them reviewed by legal counsel before launch.
 */
export interface LegalSection {
  heading: string;
  body: string[];
}

export const legalUpdated = "December 2026";

export const legalIntro: Record<string, string> = {
  terms: "The agreement between you and GGFUNDED when you buy a challenge or trade a funded account.",
  privacy: "What we collect, why we collect it and the choices you have.",
  refunds: "When a challenge fee can be refunded and how to ask for it.",
  risk: "What you should understand before you buy a challenge.",
  "pay-later": "How starting for $5 works and when the rest of the fee is due.",
  complaints: "How to tell us something went wrong and how we handle it.",
};

export const legalDocs: Record<string, LegalSection[]> = {
  terms: [
    { heading: "1. About these terms", body: ["These terms apply to every GGFUNDED account, challenge and funded account. By creating an account or buying a challenge you agree to them, together with our Privacy Policy, Refund Policy, Risk Disclosure and, where you use it, the Pay Later Terms.", "GGFUNDED is a prop firm. We are not a broker, we do not accept deposits and we do not give investment advice."] },
    { heading: "2. Who can use GGFUNDED", body: ["You must be at least 18 years old and legally allowed to use our services where you live. You must give us accurate details and keep them up to date.", "One person, one profile. You may hold several challenges at once, but an account may only be traded by the person who bought it."] },
    { heading: "3. The challenge", body: ["Every challenge has two phases. You pass a phase by reaching its profit target, completing the minimum trading days and staying inside the daily and maximum loss limits of your account. There is no time limit.", "The fee, targets, loss limits and trading days shown on the pricing page when you buy are the ones that apply to your account. They do not change after you pay."] },
    { heading: "4. Trading rules", body: ["News trading, overnight and weekend holding and Expert Advisors are allowed. There is no consistency rule.", "The maximum daily loss is measured from the starting balance and resets at 00:00 UTC. The maximum loss is static and measured from the starting balance. If either limit is reached, the account is breached and closed.", "You may not exploit the platform instead of trading the market. This includes latency or data-feed arbitrage, tick scalping, hedging the same position across accounts, copying another person's trades, and sharing, selling or lending your account."] },
    { heading: "5. Funded accounts and rewards", body: ["When both phases are passed we review the trading against these rules. Once it is approved, and any Pay Later balance is paid, your funded account is unlocked with the same loss limits as your challenge.", "You keep 80% of the profit made on a funded account. You can request a reward every 14 days from your dashboard. Each request is reviewed against the rules and we may ask you to verify your identity before the first reward is sent."] },
    { heading: "6. Fees", body: ["Challenge fees are one-time fees. There are no subscriptions or recurring costs. Refunds are covered by the Refund Policy."] },
    { heading: "7. Breaches, suspension and closure", body: ["If a loss limit is reached the account ends and cannot be traded again. You are never liable for losses on an account beyond the fee you paid.", "We may suspend an account while we look into a possible rule breach, and close it if the breach is confirmed. Profit made by breaking the rules is not eligible for a reward."] },
    { heading: "8. The platform", body: ["We work to keep the dashboard and terminal available, but we do not promise they will be free of interruptions. Where a platform error affects your account, tell us and we will correct the account fairly."] },
    { heading: "9. Changes to these terms", body: ["We may update these terms. A change never alters the rules of a challenge you have already bought. The current version is always on this page."] },
    { heading: "10. Contact", body: ["Questions about these terms can be sent through the contact page or a support ticket in your dashboard."] },
  ],
  privacy: [
    { heading: "1. What we collect", body: ["Account details you give us: your name, email address and country of residence.", "Order details: the challenge you bought, the amount and the payment status. Card and wallet details are handled by our payment provider and are not stored by us.", "Trading activity on your accounts, messages you send to support, and basic technical data such as device type and pages visited."] },
    { heading: "2. How we use it", body: ["To open and run your accounts, apply the trading rules, review passes and reward requests, answer your messages, prevent abuse of the platform, and meet our legal obligations.", "We send service emails about your account. Marketing emails are only sent if you choose to receive them, and you can stop them at any time."] },
    { heading: "3. Who we share it with", body: ["Service providers who help us run GGFUNDED, such as payment, identity verification, hosting and email providers. They may only use your data to provide their service to us.", "Authorities, where the law requires it. We do not sell your personal data."] },
    { heading: "4. How long we keep it", body: ["For as long as your profile is open, and afterwards for as long as we need it for legal, tax and dispute purposes."] },
    { heading: "5. Your choices", body: ["You can ask to see, correct or delete your personal data, or object to how we use it. Send the request through the contact page and we will reply to the email address on your profile."] },
    { heading: "6. Cookies", body: ["We use cookies that are needed to keep you logged in and remember your preferences. Any analytics or advertising cookies are only set with your consent."] },
    { heading: "7. Security", body: ["Your data is encrypted in transit and access is limited to the people who need it to do their job. Keep your password private and tell us straight away if you think someone else has used your account."] },
  ],
  refunds: [
    { heading: "1. One-time fees", body: ["Every challenge fee is a one-time fee for access to that challenge. There are no recurring charges."] },
    { heading: "2. When you can get a refund", body: ["You can ask for a full refund within 14 days of purchase, as long as no trade has been placed on the account."] },
    { heading: "3. When a fee is not refundable", body: ["Once a trade has been placed on the account, or 14 days have passed since purchase.", "When the account has been breached or closed for breaking the rules.", "The $5 Pay Later activation fee is non-refundable in every case."] },
    { heading: "4. How to ask", body: ["Send a message through the contact page or a support ticket in your dashboard with your account number. Approved refunds are returned to the payment method you used."] },
    { heading: "5. Duplicate or mistaken payments", body: ["If you were charged twice or charged the wrong amount, tell us and we will correct it."] },
  ],
  risk: [
    { heading: "1. What a GGFUNDED account is", body: ["GGFUNDED is not a broker and does not accept deposits. Challenge and funded accounts are demo accounts with virtual funds in a simulated trading environment. Rewards are based on your performance in that environment under our terms."] },
    { heading: "2. No guarantee", body: ["Passing a challenge, receiving a funded account and earning a reward all depend on your trading and on following the rules. None of them is guaranteed. Most traders do not pass on every attempt."] },
    { heading: "3. What you can lose", body: ["The most you can lose is the fee you paid for the challenge. You are not liable for losses on the account itself."] },
    { heading: "4. Trading is risky", body: ["Forex, metals, indices and crypto are volatile and leverage magnifies both gains and losses. Past performance, including your own in a challenge, does not predict future results."] },
    { heading: "5. No advice", body: ["Nothing on this site is investment, tax or legal advice. Decide for yourself whether a challenge suits you, and only pay a fee you can afford to spend."] },
  ],
  "pay-later": [
    { heading: "1. How Pay Later works", body: ["Pay Later lets you start any challenge by paying a $5 activation fee instead of the full fee. Your challenge has exactly the same targets and loss limits as one paid in full."] },
    { heading: "2. The activation fee", body: ["The $5 activation fee is charged when you start and is non-refundable."] },
    { heading: "3. When the rest is due", body: ["The balance is the challenge fee shown at checkout minus the $5 you already paid. It is due only after you pass both phases, and it unlocks your funded account.", "If you do not pass, nothing more is due. The $5 is all you ever spend on that challenge."] },
    { heading: "4. If the balance is not paid", body: ["Your account stays at \"Payment required\" and the funded account is not unlocked until the balance is paid. If it is not paid within 14 days of passing, the account is closed."] },
    { heading: "5. Other terms", body: ["Everything else in the Terms & Conditions applies to Pay Later challenges in the same way."] },
  ],
  complaints: [
    { heading: "1. Tell us first", body: ["If something went wrong, send a message through the contact page or a support ticket in your dashboard and choose the topic that fits. Include your account number and what happened."] },
    { heading: "2. What happens next", body: ["We confirm that we received your complaint, look into it with the records of your account, and reply with our decision and the reasons for it."] },
    { heading: "3. If you disagree", body: ["Reply to our decision and ask for a review. A different member of the team will look at it again and send you a final answer."] },
    { heading: "4. Account status while we look", body: ["An open complaint does not pause the trading rules. If your complaint is upheld, we correct the account."] },
  ],
};
