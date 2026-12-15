
import type { VentureInput, Plan } from "../lib/types";

export type SampleVenture = {
  slug: string;
  founderName: string;
  venture: VentureInput;
  plan: Plan;
};

export const SAMPLE_VENTURES: SampleVenture[] = [
  // 1. Strong tailoring business
  {
    slug: "tailor",
    founderName: "Priya Kumar",

    venture: {
      name: "Community Tailoring",
      sector: "Fashion and tailoring",
      description:
        "A neighbourhood tailoring service offering clothing alterations, repairs and affordable custom garments.",
      customers:
        "Local families, students and residents who need affordable clothing alterations.",

      startupCost: 300_000,
      price: 2_500,
      unitCost: 500,
      monthlySales: 120,
      monthlyCosts: 60_000,
      funding: 450_000,
      repaymentMonths: 12,

      demandProof:
        "Existing customers regularly request alterations and have recommended the service to neighbours.",

      householdIncome: 200_000,
      jobs: 2,
      womenLed: true,
      underserved: true,
      benefit:
        "Provides affordable clothing repairs and trains women returning to employment.",
      sdgs: [1, 5, 8, 12],
    },

    plan: {
      targetCustomer:
        "Local residents seeking affordable, reliable alterations and clothing repairs.",

      risks: [
        "Demand may fluctuate during holiday periods.",
        "Sewing equipment may require unexpected repairs.",
        "New competitors may offer lower prices.",
      ],

      nextSteps: [
        "Purchase reliable sewing equipment.",
        "Promote services through neighbourhood groups.",
        "Develop a clear price list.",
        "Train helpers in basic alteration services.",
      ],
    },
  },

  // 2. Moderate-risk phone repair business
  {
    slug: "phone-repair",
    founderName: "Daniel Tan",

    venture: {
      name: "Neighbourhood Phone Repairs",
      sector: "Repairs and services",
      description:
        "A small repair stall offering screen replacements, battery repairs and basic phone maintenance.",
      customers:
        "Students and working adults looking for affordable alternatives to replacing their phones.",

      startupCost: 450_000,
      price: 5_000,
      unitCost: 2_000,
      monthlySales: 60,
      monthlyCosts: 100_000,
      funding: 600_000,
      repaymentMonths: 12,

      demandProof:
        "Previously repaired phones for friends and neighbours who expressed interest in a permanent repair service.",

      householdIncome: 250_000,
      jobs: 0,
      womenLed: false,
      underserved: false,
      benefit:
        "Extends the lifespan of electronic devices and reduces electronic waste.",
      sdgs: [12],
    },

    plan: {
      targetCustomer:
        "Budget-conscious phone owners seeking convenient and trustworthy repair services.",

      risks: [
        "Replacement parts may become more expensive.",
        "Incorrect repairs could damage customer trust.",
        "Demand may be affected by established repair shops.",
      ],

      nextSteps: [
        "Find reliable suppliers for replacement parts.",
        "Prepare clear repair and warranty policies.",
        "Advertise through local community channels.",
        "Maintain records of completed repairs.",
      ],
    },
  },

  // 3. Environmentally focused crafts business
  {
    slug: "green-crafts",
    founderName: "Mei Lin",

    venture: {
      name: "GreenCycle Crafts",
      sector: "Crafts",
      description:
        "Produces handmade accessories, decorations and gifts using recycled and reclaimed materials.",
      customers:
        "Environmentally conscious shoppers and customers seeking handmade gifts.",

      startupCost: 150_000,
      price: 1_500,
      unitCost: 400,
      monthlySales: 80,
      monthlyCosts: 25_000,
      funding: 250_000,
      repaymentMonths: 12,

      demandProof:
        "Sold handmade products at community markets and received repeat orders.",

      householdIncome: 180_000,
      jobs: 0,
      womenLed: true,
      underserved: false,
      benefit:
        "Reduces waste by turning discarded materials into reusable products.",
      sdgs: [12, 13],
    },

    plan: {
      targetCustomer:
        "Customers who value sustainable products, handmade gifts and environmentally responsible purchases.",

      risks: [
        "Reclaimed materials may be inconsistent in quality.",
        "Handmade production limits the ability to scale.",
        "Customer demand may vary between market events.",
      ],

      nextSteps: [
        "Establish reliable sources of reclaimed materials.",
        "Create a catalogue of popular products.",
        "Participate in local sustainability events.",
        "Collect feedback from repeat customers.",
      ],
    },
  },

  // 4. Financially weak juice business
  {
    slug: "juice-stall",
    founderName: "Marcus Lim",

    venture: {
      name: "FreshStart Juice Stall",
      sector: "Food and drink",
      description:
        "A small beverage stall selling freshly prepared fruit juices.",
      customers:
        "Office workers and residents looking for convenient refreshments.",

      startupCost: 750_000,
      price: 400,
      unitCost: 300,
      monthlySales: 300,
      monthlyCosts: 100_000,
      funding: 800_000,
      repaymentMonths: 12,

      demandProof: "",

      householdIncome: 220_000,
      jobs: 0,
      womenLed: false,
      underserved: false,
      benefit: "",
      sdgs: [],
    },

    plan: {
      targetCustomer:
        "Nearby workers and residents interested in convenient fresh beverages.",

      risks: [
        "Running expenses are high relative to expected sales.",
        "Fresh ingredients may spoil before being sold.",
        "Customer demand has not yet been established.",
      ],

      nextSteps: [
        "Test demand before committing to a permanent stall.",
        "Find ways to reduce fixed operating expenses.",
        "Review ingredient costs and selling prices.",
        "Consider a smaller launch with less equipment.",
      ],
    },
  },
];
