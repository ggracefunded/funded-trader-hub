import { defaultChallengeConfig } from "@/config/challenges";
import { challengeFee, paymentBreakdown } from "@/lib/rules";
import type { Order } from "@/types";

import { initialAccounts } from "./accounts";
import { DEMO_TRADER_ID } from "./traders";

/** MOCK DATA: one earlier order for each of the demo trader's sample accounts. */
export const initialOrders: Order[] = initialAccounts
  .filter((a) => a.traderId === DEMO_TRADER_ID)
  .map((a) => {
    const modelId = a.modelId ?? "two-step";
    const fee = challengeFee(defaultChallengeConfig, a.planId, a.size, modelId) ?? 0;
    const pay = paymentBreakdown(defaultChallengeConfig, fee, a.payLater);
    return {
      id: `ORD-${a.number.slice(3)}`,
      placedAt: a.createdAt,
      planId: a.planId,
      modelId,
      size: a.size,
      quantity: 1,
      payLater: a.payLater,
      listTotal: fee,
      discount: 0,
      promoCode: null,
      total: fee,
      paidNow: pay.dueNow,
      dueLater: pay.dueAfterPassing,
      accountNumbers: [a.number],
    };
  });
