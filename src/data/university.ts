/** Lessons for the University page. Plain text; each lesson ends with its key points. */
export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  body: string[];
  takeaways: string[];
}

export interface Course {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  about: string;
  lessons: Lesson[];
}

export const courses: Course[] = [
  {
    id: "foundations",
    title: "Passing the challenge",
    level: "Beginner",
    about: "How a challenge is scored and what actually ends most accounts.",
    lessons: [
      {
        id: "how-scored",
        title: "How your account is scored",
        minutes: 4,
        body: [
          "A challenge has three numbers that matter: the profit target, the daily drawdown and the maximum drawdown. You pass by reaching the target while never touching either drawdown limit, and by trading on the minimum number of days.",
          "Drawdown is measured from your starting balance. On a $5,000 account with a 6% maximum drawdown, your equity must stay above $4,700 at all times. That floor does not move up when you make money.",
          "The daily limit resets at 00:00 UTC. It counts closed losses and open losses together, so a trade that is deep in the red counts against today even before you close it.",
        ],
        takeaways: ["Target, daily drawdown, maximum drawdown and minimum days decide everything.", "Equity counts, not just closed trades.", "The daily limit resets at 00:00 UTC."],
      },
      {
        id: "why-fail",
        title: "Why most accounts are lost",
        minutes: 5,
        body: [
          "Very few accounts fail because the trader could not find winning trades. Most fail on a single day: a loss, a larger trade to win it back, and then the daily limit.",
          "Decide your largest daily loss before the day starts and make it smaller than the limit. If your account allows 3% a day, stopping at 1.5% means one bad day never ends the challenge.",
          "There is no time limit on a challenge, so there is nothing to gain from rushing. A slow pass and a fast pass unlock the same funded account.",
        ],
        takeaways: ["Set a personal daily stop at half the allowed limit.", "Never increase size to recover a loss.", "No time limit means no reason to rush."],
      },
      {
        id: "plan-choice",
        title: "Choosing a type, plan and size",
        minutes: 4,
        body: [
          "Two-Step has the lowest fee and the lowest targets, split across two phases. One-Step has a single, higher target. Instant Funding skips the challenge and costs more.",
          "ALPHA, DELTA and OMEGA share the same targets. What changes is the drawdown room. If your strategy holds trades through wide swings, the extra room is worth more than the difference in fee.",
          "Start with a size where a 1% risk per trade is an amount you can lose calmly. Passing a small account teaches you more than breaching a large one.",
        ],
        takeaways: ["Lower targets or one phase: pick what suits your pace.", "More drawdown room suits wider stops.", "Size the account to your nerves, not your ambition."],
      },
    ],
  },
  {
    id: "risk",
    title: "Risk management",
    level: "Intermediate",
    about: "Position sizing, reward to risk and surviving a losing streak.",
    lessons: [
      {
        id: "position-size",
        title: "Sizing a position from your stop",
        minutes: 6,
        body: [
          "Size comes last. First find where the trade is wrong and put the stop there. Then choose how much of the account you are willing to lose if it is hit. Only then work out the lots.",
          "Lots = money at risk ÷ (stop distance in pips × pip value per lot). On EURUSD one pip on one lot is $10. Risking $50 with a 20 pip stop gives 0.25 lots.",
          "The position size calculator under All Tools does this for every instrument. Use it before every order until the numbers are second nature.",
        ],
        takeaways: ["Stop first, risk second, size last.", "Risk the same share of the account on every trade.", "Use the calculator in All Tools."],
      },
      {
        id: "reward-risk",
        title: "Reward to risk and win rate",
        minutes: 5,
        body: [
          "A trade that aims for twice what it risks only needs to win one time in three to break even. A trade that aims for half of what it risks needs to win two times in three.",
          "Neither is better on its own. What matters is that your real win rate is above the break-even rate for the reward to risk you actually take.",
          "My Stats shows your average win, average loss and win rate per account. If your average loss is larger than your average win, your win rate has to carry the difference.",
        ],
        takeaways: ["Break-even win rate = 1 ÷ (1 + reward to risk).", "Compare it with your real win rate in My Stats.", "Cutting winners early quietly raises the win rate you need."],
      },
      {
        id: "streaks",
        title: "Planning for a losing streak",
        minutes: 4,
        body: [
          "With a 50% win rate, five losses in a row will happen several times a year. It is not a sign that the strategy stopped working.",
          "Check what five losses in a row cost at your risk per trade. At 1% a trade it is about 5%, which already breaches an ALPHA account in one stretch. At 0.5% it is a bad week and nothing more.",
          "Lower your risk after two losses in a day rather than raising it. The goal of the next trade is to trade well, not to get back to zero.",
        ],
        takeaways: ["Losing streaks are normal; plan for five.", "Your risk per trade must survive that streak inside the drawdown.", "Reduce size after losses."],
      },
    ],
  },
  {
    id: "funded",
    title: "Trading a funded account",
    level: "Advanced",
    about: "Rewards, the review, and keeping the account for the long run.",
    lessons: [
      {
        id: "rewards",
        title: "How rewards work",
        minutes: 4,
        body: [
          "On a funded account you can request a reward every 14 days. You keep 80% of the profit above the starting balance.",
          "Each request is reviewed against the rules before it is approved. Follow the request on the Withdrawal page from pending to approved to completed.",
          "A reward does not close the account. The drawdown limits stay measured from the starting balance, so leaving some profit in the account gives you more room.",
        ],
        takeaways: ["Request every 14 days; you keep 80%.", "Every request is reviewed first.", "Profit left in the account is extra drawdown room."],
      },
      {
        id: "review",
        title: "What the review looks at",
        minutes: 3,
        body: [
          "When you pass, your trades are reviewed before the funded account is unlocked. The review checks the drawdown limits, the minimum trading days and whether the trading was your own.",
          "News trading, holding over the weekend and expert advisors are all allowed. What is not allowed is trading that only works in a demo environment, such as exploiting price errors.",
          "If you used Pay Later, the balance of the fee is due once the review is approved. Your funded account opens as soon as it is paid.",
        ],
        takeaways: ["A pass is reviewed before funding.", "News, weekends and EAs are allowed.", "A Pay Later balance is due after approval."],
      },
      {
        id: "longevity",
        title: "Keeping the account",
        minutes: 4,
        body: [
          "A funded account pays you for as long as it stays inside its limits. The traders who keep theirs treat the first reward as the start, not the finish.",
          "Trade the same size you passed with. The plan that got you funded has already been tested against the same rules.",
          "Use the weekly recap to look at what you did, not just what you made. One oversized trade in a good week is a warning even when it won.",
        ],
        takeaways: ["Same plan, same size after funding.", "Review the week's behaviour, not only the result.", "The account is worth more than any single reward."],
      },
    ],
  },
];

export const allLessons = courses.flatMap((c) => c.lessons);
