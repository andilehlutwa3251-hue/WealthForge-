import type { Course, LearningPath } from '../types/academy';

// ─────────────────────────────────────────────────────────────────────
//  STARTER BAND (0–250)
// ─────────────────────────────────────────────────────────────────────

export const BUDGETING_FOUNDATIONS: Course = {
  id:          'budgeting-foundations',
  title:       'SA Budgeting Foundations',
  slug:        'budgeting-foundations',
  tagline:     'Build the habit that changes everything.',
  description: 'Master the 50/30/20 rule adapted for South African realities — load shedding, transport costs, stokvels, and a volatile ZAR.',
  category:    'budgeting',
  targetBand:  ['STARTER', 'BUILDER'],
  difficulty:  'foundation',
  // totalLessons / totalMins omitted → computed from modules.
  scoreImpact: 40,
  icon:        '📊',
  featured:    true,
  saRelevant:  true,
  tags:        ['budget', 'ZAR', 'stokvel', 'cashflow'],
  prerequisites: [],
  modules: [
    {
      id:          'budgeting-foundations-m1',
      courseId:    'budgeting-foundations',
      title:       'Know Your Numbers',
      description: 'Where your money actually goes vs where you think it goes.',
      order:       1,
      lessons: [
        {
          id:           'bf-l1',
          courseId:     'budgeting-foundations',
          title:        'The SA 50/30/20 Rule',
          slug:         'sa-50-30-20',
          description:  'Why the standard rule fails South Africans — and how to fix it.',
          type:         'article',
          durationMins: 12,
          scoreImpact:  5,
          order:        1,
          content: {
            body: `## Why 50/30/20 Needs a SA Remix

The original rule: 50% needs, 30% wants, 20% savings.

**The SA reality:** Transport alone can eat 20% for township commuters. Load shedding adds R400–R800/month in generator/candle costs. Stokvels are savings *and* social contracts — you can't just skip them.

### The Adjusted SA Split
| Category | Standard | SA Adjusted |
|---|---|---|
| Needs (rent, food, transport, prepaid) | 50% | 55% |
| Savings + Stokvel | 20% | 20% |
| Wants | 30% | 25% |

### Step 1: Calculate your real take-home
Your gross salary minus: PAYE, UIF (1%), medical aid, pension fund deduction. That's your number — not your CTC.`,
            keyTakeaways: [
              'Work from net pay (after tax + UIF), not CTC',
              'Load shedding costs are a need, not a want',
              'Stokvel contributions count as savings',
              'Transport in SA can legitimately consume 15–20% for township commuters',
            ],
            saContext: 'SARS deducts PAYE monthly via your employer. Check your IRP5 or payslip to find your actual take-home. The SARS mobile app (SARS eFiling) shows your tax deductions.',
          },
          quiz: {
            passMark: 70,
            questions: [
              {
                id:       'bf-l1-q1',
                question: 'Which figure should you budget from — CTC or net pay?',
                options:  ['CTC (cost to company)', 'Net pay (after all deductions)', 'Gross salary', 'Annual salary ÷ 12'],
                correct:  1,
                explain:  'CTC includes employer contributions you never see. Budget from net pay — what actually hits your account.',
              },
              {
                id:       'bf-l1-q2',
                question: 'A R500/month stokvel contribution should be categorised as:',
                options:  ['Want', 'Need', 'Savings', 'Debt repayment'],
                correct:  2,
                explain:  'Stokvel contributions are disciplined savings — they build community capital and return to you. Count them in your 20% savings bucket.',
              },
            ],
          },
          action: {
            title:       'Build your first real budget',
            description: 'List every deduction on your payslip and calculate your true take-home.',
            steps: [
              'Get your most recent payslip',
              'Write down your net pay (bottom line after all deductions)',
              'List every fixed monthly expense (rent, transport, data, stokvels)',
              'Calculate what percentage each uses',
              'Note your biggest surprise',
            ],
            verifyHint:  'Screenshot your completed budget breakdown',
            scoreBonus:  5,
          },
        },
        {
          id:           'bf-l2',
          courseId:     'budgeting-foundations',
          title:        'Track Every Rand for 30 Days',
          slug:         'track-every-rand',
          description:  'The data-driven approach to finding your leaks.',
          type:         'action',
          durationMins: 15,
          scoreImpact:  8,
          order:        2,
          content: {
            body: `## The 30-Day Clarity Challenge

You cannot optimise what you don't measure.

### Method
Use your bank's transaction history — most SA banks (FNB, Standard Bank, Capitec, ABSA, Nedbank) let you download 3 months of statements as CSV.

### Categories to track
- **Survival:** Rent/bond, food, transport, prepaid electricity, water
- **Debt:** Credit card, personal loan, clothing accounts (Edgars, Jet, etc.)
- **Savings:** Stokvel, TFSA, retirement annuity
- **Lifestyle:** Airtime/data, subscriptions (Netflix, Showmax), eating out
- **Random:** Cash withdrawals (often the biggest leak)

### The Clothing Account Trap
Edgars, Jet, Ackermans accounts often charge 21–25% interest. These are debt, not convenience.`,
            keyTakeaways: [
              'Download 3 months of bank statements — the pattern emerges',
              'Cash withdrawals are almost always the leak',
              'SA clothing accounts are high-interest debt disguised as shopping',
              'Airtime and data costs compound — R20/day = R600/month',
            ],
            saContext: "Capitec, FNB, and Standard Bank all have built-in categorisation in their apps. Capitec's app is particularly good for this — it auto-categorises transactions.",
            tools: [
              { name: 'Capitec App', url: 'https://www.capitecbank.co.za/personal/banking-app', note: 'Best free SA transaction tracker' },
              { name: 'FNB App',     url: 'https://www.fnb.co.za/mobile-banking/index.html',    note: 'Smart categorisation built in' },
            ],
          },
          quiz: {
            passMark: 60,
            questions: [
              {
                id:       'bf-l2-q1',
                question: 'What is the typical interest rate on SA clothing store accounts?',
                options:  ['5–10%', '10–15%', '21–25%', 'It varies monthly'],
                correct:  2,
                explain:  'Most SA clothing store accounts charge 21–25% per year — significantly higher than even credit cards. Pay these off first.',
              },
            ],
          },
          action: {
            title:       'Download and categorise your last 3 months',
            description: 'Export your bank statement and categorise every transaction.',
            steps: [
              'Log in to your bank app or website',
              'Download statements for the last 3 months as CSV or PDF',
              'Create 5 columns: Survival, Debt, Savings, Lifestyle, Random',
              'Total each column',
              'Calculate what % of net income each represents',
            ],
            verifyHint:  'Share your category totals with the AI coach for personalised feedback',
            scoreBonus:  8,
          },
        },
      ],
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────
//  BUILDER BAND (251–500)
// ─────────────────────────────────────────────────────────────────────

export const DEBT_ELIMINATION: Course = {
  id:          'debt-elimination',
  title:       'Debt Elimination: SA Edition',
  slug:        'debt-elimination',
  tagline:     'Snowball your way out. Permanently.',
  description: 'From clothing accounts to personal loans — a systematic, ZAR-specific plan to eliminate all consumer debt using avalanche and snowball methods.',
  category:    'debt',
  targetBand:  ['STARTER', 'BUILDER'],
  difficulty:  'foundation',
  scoreImpact: 60,
  icon:        '🧸',
  featured:    true,
  saRelevant:  true,
  tags:        ['debt', 'clothing accounts', 'personal loan', 'credit card', 'snowball'],
  prerequisites: ['budgeting-foundations'],
  modules: [
    {
      id:          'debt-elimination-m1',
      courseId:    'debt-elimination',
      title:       'Map Your Debt',
      description: 'Know exactly what you owe, to whom, and at what rate.',
      order:       1,
      lessons: [
        {
          id:           'de-l1',
          courseId:     'debt-elimination',
          title:        'The SA Debt Trap Map',
          slug:         'sa-debt-trap-map',
          description:  'Why South Africans are over-indebted and the specific products causing it.',
          type:         'article',
          durationMins: 15,
          scoreImpact:  10,
          order:        1,
          content: {
            body: `## South Africa's Debt Crisis

South Africa has one of the highest household debt-to-income ratios in the world. Over 40% of credit-active South Africans have impaired credit records.

### The Stack — worst to least bad
1. **Mashonisa/loan sharks** — 50–100%+ p/a. Illegal. Get out immediately.
2. **Micro-lenders (Wonga, Boodle, Lime)** — up to 5% per month = 60% p/a effective
3. **Clothing accounts (Edgars, Jet, Truworths)** — 21–24.5% p/a
4. **Store cards (Woolworths, Pick n Pay)** — 20–22% p/a
5. **Credit cards (Big 5 banks)** — 15–22% p/a (prime + 10–15%)
6. **Personal loans** — 12–27.5% p/a (NCA caps at repo + 21%)
7. **Vehicle finance** — 11–18% p/a
8. **Home loan** — 8–13% p/a (best debt to have)

### NCA Protection
The National Credit Act caps interest rates. If a lender charges more than:
- 5% per month on short-term credit
- Repo rate + 21% on unsecured credit
...they are breaking the law. Report to the NCR (National Credit Regulator).`,
            keyTakeaways: [
              'Clothing accounts at 24.5% are legal loan sharks',
              'The NCA caps interest — know your rights',
              'Mashonisa debt is illegal and unenforceable — seek debt counselling immediately',
              'Your home loan is the best debt to have — never sacrifice it for unsecured debt',
            ],
            saContext: 'The National Credit Regulator (NCR) handles complaints: 0860 627 627 or ncr.org.za. Debt counselling under the NCA can restructure your debt legally — creditors MUST accept the restructured payments.',
            tools: [
              { name: 'NCR Complaint Portal', url: 'https://www.ncr.org.za', note: 'Report illegal interest rates here' },
              { name: 'Debt Counselling SA',  url: 'https://www.debtcounselling.co.za', note: 'Legal debt restructuring under NCA' },
            ],
          },
          quiz: {
            passMark: 70,
            questions: [
              {
                id:       'de-l1-q1',
                question: 'Under the National Credit Act, the maximum interest on unsecured personal loans is:',
                options:  ['15% per year', 'Repo rate + 21% per year', '5% per month', 'Prime + 10%'],
                correct:  1,
                explain:  'The NCA caps unsecured credit at the repo rate + 21% per year. Any lender charging more is in breach of law.',
              },
              {
                id:       'de-l1-q2',
                question: 'Which debt should you eliminate FIRST using the avalanche method?',
                options:  ['Home loan (largest balance)', 'Clothing account (highest interest)', 'Vehicle finance (middle balance)', 'Personal loan (fixed term)'],
                correct:  1,
                explain:  'Avalanche = highest interest rate first. Clothing accounts at 24.5% cost the most per rand borrowed.',
              },
            ],
          },
          action: {
            title:       'Build your debt stack',
            description: 'List every debt with balance, interest rate, and minimum payment.',
            steps: [
              'Log into every credit account (bank, clothing stores, vehicle finance)',
              'Note: current balance, interest rate, minimum monthly payment',
              'Order them from highest interest rate to lowest',
              "Calculate how much you're paying in interest this month alone",
            ],
            verifyHint:  'Enter your debt stack into the WealthForge debt tracker',
            scoreBonus:  10,
          },
        },
      ],
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────
//  FORGER BAND (501–750)
// ─────────────────────────────────────────────────────────────────────

export const JSE_INVESTING: Course = {
  id:          'jse-investing',
  title:       'Investing on the JSE',
  slug:        'jse-investing',
  tagline:     "Own a piece of Africa's largest economy.",
  description: 'From ETFs to individual shares — how to start investing on the Johannesburg Stock Exchange with as little as R500/month, tax-efficiently via TFSA.',
  category:    'investing',
  targetBand:  ['BUILDER', 'FORGER'],
  difficulty:  'intermediate',
  scoreImpact: 80,
  icon:        '📈',
  featured:    true,
  saRelevant:  true,
  tags:        ['JSE', 'ETF', 'TFSA', 'Satrix', 'EasyEquities', 'investing'],
  prerequisites: ['debt-elimination'],
  modules: [
    {
      id:          'jse-investing-m1',
      courseId:    'jse-investing',
      title:       'Start with ETFs',
      description: 'The lowest-risk, lowest-cost entry to the JSE.',
      order:       1,
      lessons: [
        {
          id:           'jse-l1',
          courseId:     'jse-investing',
          title:        'ETFs Explained for South Africans',
          slug:         'etfs-for-south-africans',
          description:  'Why ETFs are the best starting point for SA investors and which ones to consider.',
          type:         'article',
          durationMins: 20,
          scoreImpact:  12,
          order:        1,
          content: {
            body: `## Exchange-Traded Funds: Your JSE Entry Point

An ETF tracks an index (like the JSE Top 40) and trades like a share. You buy a slice of 40+ companies in one transaction.

### Why ETFs first?
- **Low cost:** Satrix ETFs charge 0.10–0.45% per year vs active funds at 1–2%
- **Instant diversification:** One purchase = exposure to top SA companies
- **Tax-efficient:** Hold inside a TFSA (Tax-Free Savings Account) — zero capital gains, zero dividends tax
- **Start small:** EasyEquities lets you buy fractional shares from R10

### The TFSA Advantage
- R36,000 per year contribution limit (2024)
- R500,000 lifetime limit
- All growth, dividends, and capital gains: ZERO TAX
- Best used for long-term investing (10+ years)

### Popular SA ETFs to Research
| ETF | What it tracks | Annual fee |
|---|---|---|
| Satrix 40 (STX40) | JSE Top 40 | 0.10% |
| Satrix MSCI World | Global developed markets | 0.35% |
| Satrix Property (STXPRO) | SA listed property | 0.35% |
| Ashburton 1200 | Global 1200 shares | 0.27% |

> ⚠️ This is education, not advice. Consult a FAIS-registered financial adviser before investing. Past performance does not guarantee future returns.`,
            keyTakeaways: [
              'ETFs give instant diversification from R10',
              'TFSA is the most tax-efficient investment vehicle in SA',
              'Satrix ETFs are among the lowest-cost options on the JSE',
              'Always research any investment — this is education, not a buy signal',
            ],
            saContext: 'SARS allows R36,000 per tax year (1 March–28 Feb) into a TFSA. Any bank or licensed provider can open one. EasyEquities, FNB Share Investing, and Capitec Invest offer TFSA accounts. FAIS Act requires all financial advisers to be registered — verify at fsca.co.za.',
            tools: [
              { name: 'EasyEquities',  url: 'https://www.easyequities.co.za', note: 'Fractional shares from R10, TFSA available' },
              { name: 'Satrix',        url: 'https://www.satrix.co.za',        note: 'JSE ETF provider, lowest fees' },
              { name: 'FSCA Register', url: 'https://www.fsca.co.za',          note: 'Verify your adviser is licensed' },
            ],
          },
          quiz: {
            passMark: 70,
            questions: [
              {
                id:       'jse-l1-q1',
                question: 'What is the annual TFSA contribution limit for 2024?',
                options:  ['R30,000', 'R36,000', 'R50,000', 'R500,000'],
                correct:  1,
                explain:  'R36,000 per tax year. The lifetime limit is R500,000. Contributions above these limits are taxed at 40%.',
              },
              {
                id:       'jse-l1-q2',
                question: 'A Satrix 40 ETF gives you exposure to:',
                options:  ['The top 40 shares globally', 'The 40 largest JSE-listed companies', '40 property funds', 'Government bonds only'],
                correct:  1,
                explain:  'STX40 tracks the FTSE/JSE Top 40 Index — the 40 largest companies listed on the Johannesburg Stock Exchange by market capitalisation.',
              },
            ],
          },
          action: {
            title:       'Open a TFSA',
            description: 'Open your Tax-Free Savings Account — the best investment decision you can make this week.',
            steps: [
              'Compare providers: EasyEquities, FNB, Capitec Invest, Old Mutual',
              'Choose one and open a TFSA account (takes 10–15 minutes online)',
              'Set up a debit order of any amount — even R100/month to start',
              'Select a JSE-listed ETF (research first using Satrix.co.za)',
            ],
            verifyHint:  'Share a screenshot of your TFSA confirmation or debit order setup',
            scoreBonus:  15,
          },
        },
      ],
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────
//  ELITE BAND (751–1000)
// ─────────────────────────────────────────────────────────────────────

export const SARS_TAX_MASTERY: Course = {
  id:          'sars-tax-mastery',
  title:       'SARS Tax Mastery',
  slug:        'sars-tax-mastery',
  tagline:     'Keep more of what you earn — legally.',
  description: 'PAYE, provisional tax, deductions, rental income, capital gains, and how to file your return correctly. Built for SA entrepreneurs, salaried earners, and investors.',
  category:    'tax',
  targetBand:  ['FORGER', 'ELITE'],
  difficulty:  'advanced',
  scoreImpact: 90,
  icon:        '🧾',
  featured:    true,
  saRelevant:  true,
  tags:        ['SARS', 'tax', 'PAYE', 'RA', 'retirement annuity', 'CGT', 'section 11F'],
  prerequisites: ['jse-investing'],
  modules: [
    {
      id:          'sars-tax-mastery-m1',
      courseId:    'sars-tax-mastery',
      title:       'Legal Tax Reduction',
      description: "Every deduction and contribution you're probably not using.",
      order:       1,
      lessons: [
        {
          id:           'tax-l1',
          courseId:     'sars-tax-mastery',
          title:        'Retirement Annuity: The R350k Tax Break',
          slug:         'retirement-annuity-tax-break',
          description:  'How Section 11F turns RA contributions into immediate tax savings.',
          type:         'article',
          durationMins: 18,
          scoreImpact:  15,
          order:        1,
          content: {
            body: `## Section 11F: SARS Pays Part of Your Retirement

Under Section 11F of the Income Tax Act, you can deduct retirement annuity (RA) contributions from your taxable income — up to 27.5% of the higher of taxable income or remuneration, capped at R350,000 per year.

### How the maths works
**Example: R600,000/year salary (40% tax bracket)**

| Without RA | With R100k RA | Saving |
|---|---|---|
| Taxable income: R600k | Taxable income: R500k | – |
| Tax: ~R196k | Tax: ~R155k | **R41,000 saved** |

SARS effectively contributes R41,000 to your retirement. The RA provider invests it. You pay tax when you draw down at retirement — but typically at a lower rate.

### Rules
- Max deduction: 27.5% of income or R350,000 (whichever is lower)
- Unused contributions roll forward to next tax year
- Tax-free lump sum at retirement: R550,000 (one-time, lifetime)
- Access before age 55: generally not allowed (retirement purposes only)

### RA vs TFSA
- **RA:** Reduces taxable income NOW. Tax deferred to retirement.
- **TFSA:** No tax reduction now. But ALL growth permanently tax-free.
- **Best strategy:** Max TFSA first (R36k), then RA for the 27.5% deduction.`,
            keyTakeaways: [
              'Section 11F lets you deduct up to R350,000/year in RA contributions',
              'In a 40% tax bracket, a R100k RA contribution saves ~R40k in tax',
              'TFSA first (R36k/year), then RA for income over R200k',
              "RA funds are locked until 55 — only commit money you don't need before then",
            ],
            saContext: 'South African RA providers include Old Mutual, Discovery, Momentum, Allan Gray, and Ninety One. Compare total investment charges (TIC) — it should be below 1.5% per year. SARS eFiling auto-populates your RA contributions via your IRP5 if your employer deducts them.',
            tools: [
              { name: 'SARS eFiling',      url: 'https://efiling.sars.gov.za', note: 'File your return, check deductions' },
              { name: 'Allan Gray RA Calc', url: 'https://www.allangray.co.za', note: 'Independent RA with strong track record' },
            ],
          },
          quiz: {
            passMark: 75,
            questions: [
              {
                id:       'tax-l1-q1',
                question: 'What is the maximum RA deduction allowed under Section 11F?',
                options:  ['R36,000', 'R150,000', '27.5% of income up to R350,000', 'R500,000'],
                correct:  2,
                explain:  '27.5% of the higher of your taxable income or remuneration, capped at R350,000 per tax year.',
              },
              {
                id:       'tax-l1-q2',
                question: 'For someone earning R400k/year, which should come first?',
                options:  ['Maximise RA (up to R110k)', 'Maximise TFSA (R36k) then RA', 'Buy property first', 'Pay off all debt before any investing'],
                correct:  1,
                explain:  'TFSA contributions grow permanently tax-free. After maxing the R36k TFSA, use RA contributions to reduce taxable income via Section 11F.',
              },
            ],
          },
          action: {
            title:       'Calculate your RA tax saving',
            description: 'Find out exactly how much SARS would rebate you if you increased your RA contribution.',
            steps: [
              'Find your current taxable income (last IRP5 or payslip)',
              'Identify your current tax bracket (SARS website has the table)',
              'Calculate 27.5% of your income',
              'Estimate tax saving at your marginal rate',
              'Compare current RA contribution to the maximum allowed',
            ],
            verifyHint:  'Enter your income into the WealthForge tax calculator for personalised projection',
            scoreBonus:  15,
          },
        },
      ],
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────
//  COURSE REGISTRY
//  Totals are computed at module load so declared counts can never drift
//  from the actual lesson data.
// ─────────────────────────────────────────────────────────────────────

const RAW_COURSES: Course[] = [
  BUDGETING_FOUNDATIONS,
  DEBT_ELIMINATION,
  JSE_INVESTING,
  SARS_TAX_MASTERY,
];

// Resolve computed totals once.
export const ALL_COURSES: Course[] = RAW_COURSES.map(c => {
  const lessons = c.modules.flatMap(m => m.lessons);
  return {
    ...c,
    totalLessons: c.totalLessons ?? lessons.length,
    totalMins:    c.totalMins    ?? lessons.reduce((a, l) => a + l.durationMins, 0),
  };
});

export const COURSES_BY_ID: Record<string, Course> = Object.fromEntries(
  ALL_COURSES.map(c => [c.id, c])
);

// ─────────────────────────────────────────────────────────────────────
//  LEARNING PATHS — one per band
// ─────────────────────────────────────────────────────────────────────

export const LEARNING_PATHS: LearningPath[] = [
  {
    band:        'STARTER',
    title:       'Financial Foundation',
    description: 'Build the base. Know your numbers. Stop the bleeding.',
    courses:     ['budgeting-foundations', 'debt-elimination'],
    unlockScore: 0,
  },
  {
    band:        'BUILDER',
    title:       'Momentum Builder',
    description: 'Eliminate debt. Build savings. Start investing.',
    courses:     ['debt-elimination', 'jse-investing'],
    unlockScore: 251,
  },
  {
    band:        'FORGER',
    title:       'Wealth Forge',
    description: 'Invest in the JSE. Master SARS. Build multiple income streams.',
    courses:     ['jse-investing', 'sars-tax-mastery'],
    unlockScore: 501,
  },
  {
    band:        'ELITE',
    title:       'Legacy Builder',
    description: 'Generational wealth. Estate planning. Offshore diversification.',
    courses:     ['sars-tax-mastery'],
    unlockScore: 751,
  },
];
