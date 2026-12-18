import { MOCK_NOW } from "@/config/brand";
import type { Ticket } from "@/types";

/** MOCK DATA: fictional support tickets. */
const H = 3600000;
const now = Date.parse(MOCK_NOW);
const h = (hours: number) => new Date(now - hours * H).toISOString();

export const supportCategories = ["Account & login", "Challenge rules", "Billing & Pay Later", "Rewards & payouts", "Trading platform", "Other"] as const;

export const initialTickets: Ticket[] = [
  { id: "TCK-1048", traderId: "trd-1001", subject: "When does the daily drawdown reset?", category: "Challenge rules", status: "open", priority: "medium", createdAt: h(3), messages: [{ from: "trader", body: "I closed a losing trade late last night. Does the daily limit reset at midnight in my timezone or UTC?", at: h(3) }] },
  { id: "TCK-1047", traderId: "trd-1004", subject: "Reward request still pending", category: "Rewards & payouts", status: "open", priority: "high", createdAt: h(7), messages: [{ from: "trader", body: "My reward request has shown as pending since yesterday. Can you confirm it was received?", at: h(7) }] },
  { id: "TCK-1045", traderId: "trd-1009", subject: "Pay Later balance — how do I pay it?", category: "Billing & Pay Later", status: "pending", priority: "medium", createdAt: h(20), messages: [{ from: "trader", body: "I passed Phase 2 on a Pay Later account. Where do I pay the remaining balance?", at: h(20) }, { from: "support", body: "Congratulations on passing. The balance can be paid from the account page under Payment required. Let us know if the button is not showing.", at: h(17) }] },
  { id: "TCK-1042", traderId: "trd-1012", subject: "Cannot see my Phase 2 credentials", category: "Account & login", status: "open", priority: "high", createdAt: h(28), messages: [{ from: "trader", body: "Phase 1 shows as passed but I have not received Phase 2 account details.", at: h(28) }] },
  { id: "TCK-1039", traderId: "trd-1015", subject: "Chart not loading on mobile", category: "Trading platform", status: "pending", priority: "low", createdAt: h(46), messages: [{ from: "trader", body: "The chart area is blank on my phone browser.", at: h(46) }, { from: "support", body: "Thanks for reporting. Which browser and phone are you using?", at: h(44) }] },
  { id: "TCK-1035", traderId: "trd-1019", subject: "Why was my reward request rejected?", category: "Rewards & payouts", status: "resolved", priority: "medium", createdAt: h(70), messages: [{ from: "trader", body: "My request was rejected without a reason.", at: h(70) }, { from: "support", body: "The request was below the minimum trading days for the cycle. You can request again once the requirement is met.", at: h(66) }] },
  { id: "TCK-1031", traderId: "trd-1022", subject: "Change of email address", category: "Account & login", status: "resolved", priority: "low", createdAt: h(96), messages: [{ from: "trader", body: "I would like to update the email on my profile.", at: h(96) }, { from: "support", body: "This has been updated. Please sign in with the new address.", at: h(90) }] },
  { id: "TCK-1027", traderId: "trd-1007", subject: "Is news trading allowed?", category: "Challenge rules", status: "resolved", priority: "low", createdAt: h(120), messages: [{ from: "trader", body: "Can I hold trades through high-impact news?", at: h(120) }, { from: "support", body: "Yes. News trading is allowed in the challenge and on funded accounts. Your drawdown limits still apply.", at: h(116) }] },
];
