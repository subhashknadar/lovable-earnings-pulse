export type Tier = "flash" | "summary" | "final";
export type Provider = "LSEG" | "S&P Capital IQ";

export interface QAThemePair {
  theme: string;
  analyst: string;
  analystName: string;
  response: string;
}

export interface FinancialRow {
  kpi: string;
  current: string;
  prior: string;
  yoy: string;
  drivers: string;
  source: Provider;
  positive?: boolean;
}

export interface StrategicGroup {
  theme: string;
  bullets: string[];
}

export interface ReportSections {
  execSummary: { performance: string; strategy: string };
  strategicDevelopments: StrategicGroup[];
  qaThemes: QAThemePair[];
  financialTable: FinancialRow[];
  outlook: string;
}

export interface Report {
  tier: Tier;
  generatedAt: string; // ISO
  sourceProvider: Provider;
  validationStatus: "unvalidated" | "validated";
  sections: ReportSections;
}

export interface BankQuarter {
  quarter: string; // "Q2 2026"
  callDate: string; // ISO
  reports: Partial<Record<Tier, Report>>;
  estimatedReady: Partial<Record<Tier, string>>;
}

export interface Bank {
  id: string;
  name: string;
  ticker: string;
  sector: string;
  color: string; // brand accent color for logo tile
  quarters: BankQuarter[];
}

const sharedStrategic: StrategicGroup[] = [
  {
    theme: "AI / GenAI",
    bullets: [
      "Deployed generative AI copilots across 40k+ front-office staff, driving measurable productivity uplift in wealth advisory workflows.",
      "Announced multi-year partnership with a foundation-model provider to embed AI in fraud detection and KYC.",
    ],
  },
  {
    theme: "Digital Assets",
    bullets: [
      "Expanded tokenized deposit pilots with three institutional clients; management called out regulatory clarity as a 2026 tailwind.",
    ],
  },
  {
    theme: "Tech Transformation",
    bullets: [
      "Public cloud migration now 71% complete; targeting 85% by year-end.",
      "Retired 220+ legacy applications YTD as part of the tech simplification agenda.",
    ],
  },
  {
    theme: "Revenue Diversification",
    bullets: [
      "Fee-based revenue grew 9% YoY, outpacing net interest income.",
      "Wealth & investment management AUM crossed a new record threshold.",
    ],
  },
  {
    theme: "Cost Transformation",
    bullets: [
      "Efficiency ratio improved 180 bps YoY; management reiterated mid-50s medium-term target.",
    ],
  },
  {
    theme: "Sustainability",
    bullets: [
      "Sustainable finance deployment reached $312B cumulative against the $1T-by-2030 pledge.",
    ],
  },
  {
    theme: "Workforce",
    bullets: [
      "Headcount down 2% YoY reflecting continued organizational simplification.",
      "AI-related hiring accelerated in engineering and risk.",
    ],
  },
  {
    theme: "Risk & Regs",
    bullets: [
      "CET1 ratio ended the quarter at 11.6%, well above regulatory minimums.",
      "Ongoing dialogue with regulators on Basel III endgame proposals.",
    ],
  },
];

const sharedQA: QAThemePair[] = [
  {
    theme: "Net Interest Income Outlook",
    analystName: "Mike Mayo — Wells Fargo Securities",
    analyst:
      "Can you frame the NII trajectory into 2H given the deposit repricing dynamics you're seeing?",
    response:
      "We continue to expect NII to trough in Q3 and inflect in Q4 as fixed-rate assets reprice higher. Deposit betas have stabilized around 55%.",
  },
  {
    theme: "Capital Return",
    analystName: "Betsy Graseck — Morgan Stanley",
    analyst:
      "With CET1 at 11.6%, how should we think about buyback pace over the next few quarters?",
    response:
      "We repurchased $3.5B this quarter and expect a similar cadence, subject to the SCB outcome and organic capital generation.",
  },
  {
    theme: "Credit Quality",
    analystName: "Erika Najarian — UBS",
    analyst: "Any pockets of stress in commercial real estate or card portfolios?",
    response:
      "Office CRE reserves remain conservative at 10.6% coverage. Card net charge-offs are normalizing in line with expectations.",
  },
  {
    theme: "AI Monetization",
    analystName: "Glenn Schorr — Evercore ISI",
    analyst: "How are you quantifying the return on the AI investment cycle?",
    response:
      "We're tracking productivity in hours saved per associate and expect $1B+ in cumulative efficiency benefits by 2027.",
  },
];

function buildReports(
  base: {
    bankName: string;
    perfCurrent: { rev: string; eps: string; nii: string; roe: string };
    prior: { rev: string; eps: string; nii: string; roe: string };
    yoy: { rev: string; eps: string; nii: string; roe: string };
    outlook: string;
    performance: string;
    strategy: string;
    provider: Provider;
    flashAt: string;
    summaryAt: string;
    finalAt: string;
  }
): Partial<Record<Tier, Report>> {
  const financialTable: FinancialRow[] = [
    {
      kpi: "Total Revenue",
      current: base.perfCurrent.rev,
      prior: base.prior.rev,
      yoy: base.yoy.rev,
      drivers: "Higher NII, fee income growth in wealth management",
      source: base.provider,
      positive: true,
    },
    {
      kpi: "Diluted EPS",
      current: base.perfCurrent.eps,
      prior: base.prior.eps,
      yoy: base.yoy.eps,
      drivers: "Operating leverage, lower share count",
      source: base.provider,
      positive: true,
    },
    {
      kpi: "Net Interest Income",
      current: base.perfCurrent.nii,
      prior: base.prior.nii,
      yoy: base.yoy.nii,
      drivers: "Deposit repricing, modest loan growth",
      source: base.provider,
    },
    {
      kpi: "Return on Tangible Equity",
      current: base.perfCurrent.roe,
      prior: base.prior.roe,
      yoy: base.yoy.roe,
      drivers: "Improved efficiency, capital discipline",
      source: base.provider,
      positive: true,
    },
    {
      kpi: "Efficiency Ratio",
      current: "56.4%",
      prior: "58.2%",
      yoy: "-180 bps",
      drivers: "Cost transformation, headcount discipline",
      source: base.provider,
      positive: true,
    },
    {
      kpi: "CET1 Ratio",
      current: "11.6%",
      prior: "11.2%",
      yoy: "+40 bps",
      drivers: "Organic capital generation, RWA optimization",
      source: base.provider,
      positive: true,
    },
  ];

  const sections: ReportSections = {
    execSummary: { performance: base.performance, strategy: base.strategy },
    strategicDevelopments: sharedStrategic,
    qaThemes: sharedQA,
    financialTable,
    outlook: base.outlook,
  };

  return {
    flash: {
      tier: "flash",
      generatedAt: base.flashAt,
      sourceProvider: base.provider,
      validationStatus: "unvalidated",
      sections: {
        ...sections,
        strategicDevelopments: sections.strategicDevelopments.slice(0, 3),
        qaThemes: sections.qaThemes.slice(0, 1),
        financialTable: sections.financialTable.slice(0, 3),
      },
    },
    summary: {
      tier: "summary",
      generatedAt: base.summaryAt,
      sourceProvider: base.provider,
      validationStatus: "unvalidated",
      sections,
    },
    final: {
      tier: "final",
      generatedAt: base.finalAt,
      sourceProvider: base.provider,
      validationStatus: "validated",
      sections,
    },
  };
}

export const BANKS: Bank[] = [
  {
    id: "wfc",
    name: "Wells Fargo",
    ticker: "WFC",
    sector: "US Money Center Banks",
    color: "#D71E28",
    quarters: [
      {
        quarter: "Q2 2026",
        callDate: "2026-07-15T13:00:00Z",
        estimatedReady: {
          flash: "2026-07-15T17:00:00Z",
          summary: "2026-07-16T01:00:00Z",
          final: "2026-07-18T13:00:00Z",
        },
        reports: buildReports({
          bankName: "Wells Fargo",
          perfCurrent: { rev: "$20.9B", eps: "$1.42", nii: "$11.9B", roe: "13.8%" },
          prior: { rev: "$20.7B", eps: "$1.33", nii: "$12.5B", roe: "12.7%" },
          yoy: { rev: "+1.0%", eps: "+6.8%", nii: "-4.8%", roe: "+110 bps" },
          performance:
            "Wells Fargo delivered Q2 2026 revenue of $20.9B (+1% YoY) and diluted EPS of $1.42, ahead of consensus, driven by resilient fee income and disciplined expense management. Net interest income declined 4.8% YoY reflecting deposit mix shift, partially offset by higher securities yields.",
          strategy:
            "Management reiterated confidence in the multi-year efficiency roadmap, highlighting continued progress on the consent order remediation and a $2.5B share repurchase in the quarter. Investment in digital and AI-enabled advisor tooling remains a key priority.",
          outlook:
            "For full-year 2026, management guided NII to be down ~7-9% YoY with a Q3 trough and Q4 inflection. Non-interest expense is expected to be approximately $54B, reflecting continued efficiency actions offset by revenue-related and technology investments.",
          provider: "LSEG",
          flashAt: "2026-07-15T17:12:00Z",
          summaryAt: "2026-07-16T01:20:00Z",
          finalAt: "2026-07-18T13:45:00Z",
        }),
      },
    ],
  },
  {
    id: "jpm",
    name: "JPMorgan Chase",
    ticker: "JPM",
    sector: "US Money Center Banks",
    color: "#0033A0",
    quarters: [
      {
        quarter: "Q2 2026",
        callDate: "2026-07-14T12:30:00Z",
        estimatedReady: {
          flash: "2026-07-14T16:30:00Z",
          summary: "2026-07-15T00:30:00Z",
          final: "2026-07-17T12:30:00Z",
        },
        reports: buildReports({
          bankName: "JPMorgan Chase",
          perfCurrent: { rev: "$42.1B", eps: "$4.87", nii: "$23.0B", roe: "21.4%" },
          prior: { rev: "$41.3B", eps: "$4.44", nii: "$22.9B", roe: "20.1%" },
          yoy: { rev: "+1.9%", eps: "+9.7%", nii: "+0.4%", roe: "+130 bps" },
          performance:
            "JPMorgan Chase reported Q2 2026 revenue of $42.1B and diluted EPS of $4.87, both records for the second quarter. Growth was broad-based across CIB, AWM, and consumer banking, with markets revenue up 8% YoY on strength in fixed income.",
          strategy:
            "Jamie Dimon emphasized continued investment in technology and talent, with $17B in annual tech spend and a rapidly scaling AI portfolio now touching every line of business. Capital return remained robust with $6B of buybacks and a dividend increase to $1.35.",
          outlook:
            "Management raised its 2026 NII ex-Markets guidance to ~$91B and reiterated adjusted expense guidance of ~$92B. Card net charge-offs expected in the ~3.4% range for 2026.",
          provider: "S&P Capital IQ",
          flashAt: "2026-07-14T16:22:00Z",
          summaryAt: "2026-07-15T00:15:00Z",
          finalAt: "2026-07-17T12:55:00Z",
        }),
      },
    ],
  },
  {
    id: "c",
    name: "Citigroup",
    ticker: "C",
    sector: "US Money Center Banks",
    color: "#003B70",
    quarters: [
      {
        quarter: "Q2 2026",
        callDate: "2026-07-16T14:00:00Z",
        estimatedReady: {
          flash: "2026-07-16T18:00:00Z",
          summary: "2026-07-17T02:00:00Z",
          final: "2026-07-19T14:00:00Z",
        },
        reports: (() => {
          const built = buildReports({
            bankName: "Citigroup",
            perfCurrent: { rev: "$20.8B", eps: "$1.61", nii: "$13.9B", roe: "8.4%" },
            prior: { rev: "$20.1B", eps: "$1.52", nii: "$13.5B", roe: "7.2%" },
            yoy: { rev: "+3.5%", eps: "+5.9%", nii: "+3.0%", roe: "+120 bps" },
            performance:
              "Citigroup delivered Q2 2026 revenue of $20.8B (+3.5% YoY), with each of the five reporting segments contributing to top-line growth. Diluted EPS of $1.61 reflected disciplined expense execution and continued progress on the transformation program.",
            strategy:
              "CEO Jane Fraser highlighted the completion of the organizational simplification, with all five business heads now reporting directly to her. Services revenue was a standout at +9% YoY, reinforcing its position as a strategic differentiator.",
            outlook:
              "Full-year 2026 revenue guided to the higher end of the $83.5-$84.5B range. Expenses expected to be slightly below $53.5B. RoTCE target of 11-12% by 2027 reaffirmed.",
            provider: "LSEG",
            flashAt: "2026-07-16T18:08:00Z",
            summaryAt: "2026-07-17T02:10:00Z",
            finalAt: "",
          });
          delete built.final;
          return built;
        })(),
      },
    ],
  },
  {
    id: "bac",
    name: "Bank of America",
    ticker: "BAC",
    sector: "US Money Center Banks",
    color: "#012169",
    quarters: [
      {
        quarter: "Q2 2026",
        callDate: "2026-07-17T14:30:00Z",
        estimatedReady: {
          flash: "2026-07-17T18:30:00Z",
          summary: "2026-07-18T02:30:00Z",
          final: "2026-07-20T14:30:00Z",
        },
        reports: (() => {
          const built = buildReports({
            bankName: "Bank of America",
            perfCurrent: { rev: "$26.8B", eps: "$0.94", nii: "$14.6B", roe: "13.6%" },
            prior: { rev: "$25.4B", eps: "$0.83", nii: "$13.9B", roe: "12.6%" },
            yoy: { rev: "+5.5%", eps: "+13.3%", nii: "+5.0%", roe: "+100 bps" },
            performance:
              "Bank of America reported Q2 2026 revenue of $26.8B, up 5.5% YoY on strong NII expansion and record wealth management fees. Diluted EPS of $0.94 came in ahead of consensus, with all four business segments delivering YoY revenue growth.",
            strategy:
              "Brian Moynihan reiterated the responsible growth framework, calling out organic client acquisition of 250k+ net new consumer checking accounts and continued momentum in the Merrill and Private Bank franchises.",
            outlook:
              "Q3 NII guided to $15.0-$15.2B, implying a strong reacceleration. Full-year expenses expected to grow ~2% YoY as investments in technology and bankers continue.",
            provider: "S&P Capital IQ",
            flashAt: "2026-07-17T18:14:00Z",
            summaryAt: "",
            finalAt: "",
          });
          delete built.summary;
          delete built.final;
          return built;
        })(),
      },
    ],
  },
];

export function findBank(id: string): Bank | undefined {
  return BANKS.find((b) => b.id === id);
}

export function findQuarter(bank: Bank, quarter: string): BankQuarter | undefined {
  return bank.quarters.find((q) => q.quarter.replace(" ", "-") === quarter || q.quarter === quarter);
}

export function latestTier(q: BankQuarter): Tier | null {
  if (q.reports.final) return "final";
  if (q.reports.summary) return "summary";
  if (q.reports.flash) return "flash";
  return null;
}

export function tierLabel(t: Tier): string {
  return t === "flash" ? "Flash Draft" : t === "summary" ? "Earnings Summary" : "Final Report";
}

export function hoursSince(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.round(diff / 36e5);
  if (hours < 0) return `in ${Math.abs(hours)}h`;
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export interface NotificationItem {
  id: string;
  bankId: string;
  bankName: string;
  quarter: string;
  tier: Tier;
  message: string;
  time: string;
  unread: boolean;
}

export const NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    bankId: "bac",
    bankName: "Bank of America",
    quarter: "Q2 2026",
    tier: "flash",
    message: "Flash Draft ready — 4 hrs after call",
    time: "2026-07-17T18:14:00Z",
    unread: true,
  },
  {
    id: "n2",
    bankId: "c",
    bankName: "Citigroup",
    quarter: "Q2 2026",
    tier: "summary",
    message: "Earnings Summary ready — awaiting financials for Final",
    time: "2026-07-17T02:10:00Z",
    unread: true,
  },
  {
    id: "n3",
    bankId: "jpm",
    bankName: "JPMorgan Chase",
    quarter: "Q2 2026",
    tier: "final",
    message: "Final Report published — analyst validated",
    time: "2026-07-17T12:55:00Z",
    unread: false,
  },
  {
    id: "n4",
    bankId: "wfc",
    bankName: "Wells Fargo",
    quarter: "Q2 2026",
    tier: "final",
    message: "Final Report published — analyst validated",
    time: "2026-07-18T13:45:00Z",
    unread: false,
  },
];
