// All money fields are whole cents. Use lib/money.ts to convert and format them.

export type Role = "founder" | "investor";
export type RiskLevel = "low" | "medium" | "high";
export type Scenario = "best" | "normal" | "worst";

/** What the founder types into the intake form. */
export type VentureInput = {
  name: string;
  sector: string;
  description: string;
  customers: string;
  startupCost: number;
  price: number;
  unitCost: number;
  /** Units sold per month, not money. */
  monthlySales: number;
  monthlyCosts: number;
  funding: number;
  repaymentMonths: number;
  demandProof: string;
  /** Per month. */
  householdIncome: number;
  jobs: number;
  womenLed: boolean;
  underserved: boolean;
  /** Community or environmental benefit. */
  benefit: string;
  /** UN Sustainable Development Goal numbers, 1 to 17. */
  sdgs: number[];
};

export type Venture = VentureInput & {
  id: string;
  founderId: string;
  createdAt: string;
};

/** Text written by the AI. It never holds figures we calculate. */
export type Plan = {
  targetCustomer: string;
  risks: string[];
  nextSteps: string[];
};

/** Each array has 12 entries, one per month. */
export type Forecast = {
  salesFactor: number;
  revenue: number[];
  /** Operating costs, not including the startup cost or repayments. */
  costs: number[];
  /** Cash left at the end of the month, after the repayment. */
  cash: number[];
  /** null when the venture does not break even within 12 months. */
  breakevenMonth: number | null;
  canRepay: boolean;
};

export type Forecasts = Record<Scenario, Forecast>;

export type FundingScore = {
  score: number;
  checks: { label: string; passed: boolean; tip: string }[];
};

/** What an investor wants to fund. */
export type Preferences = {
  sectors: string[];
  fundingMin: number;
  fundingMax: number;
  maxRisk: RiskLevel;
  impactFocus: string[];
};
