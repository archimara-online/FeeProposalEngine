
export type Complexity = "Low" | "Medium" | "High";

export type BuildingType = 
  | "Residential" 
  | "Commercial" 
  | "Industrial" 
  | "Education" 
  | "Healthcare" 
  | "Public";

export interface WorkStage {
  id: string;
  name: string;
  percentage: number;
  description: string;
}

export const WORK_STAGES: WorkStage[] = [
  { id: "1", name: "Stage 1: Inception", percentage: 2, description: "Client requirements, site rights, budget." },
  { id: "2", name: "Stage 2: Concept & Viability", percentage: 15, description: "Concept design, schedule, budget estimate." },
  { id: "3", name: "Stage 3: Design Development", percentage: 20, description: "Detailed design, statutory approval." },
  { id: "4.1", name: "Stage 4.1: Documentation", percentage: 10, description: "Construction documentation." },
  { id: "4.2", name: "Stage 4.2: Procurement", percentage: 20, description: "Tendering and contract preparation." },
  { id: "5", name: "Stage 5: Construction", percentage: 30, description: "Contract administration and inspection." },
  { id: "6", name: "Stage 6: Close Out", percentage: 3, description: "Final delivery and handover." },
];

// Updated to reflect a cumulative structure for Primary/Secondary calculation
// Each bracket applies to the value EXCEEDING the previous limit.
// min: Start of the bracket
// primary: The base fee for reaching this bracket (The "Primary Fee")
// rate: The percentage applied to the amount above the 'min' (The "Secondary Fee" rate)
export const TARIFF_BRACKETS = [
  { min: 0,         primary: 0,         rate: 0.1250 }, // Up to 600k
  { min: 600000,    primary: 75000,     rate: 0.1200 }, // 600k - 1m
  { min: 1000000,   primary: 123000,    rate: 0.1100 }, // 1m - 4m
  { min: 4000000,   primary: 453000,    rate: 0.1000 }, // 4m - 8m
  { min: 8000000,   primary: 853000,    rate: 0.0950 }, // 8m - 16m
  { min: 16000000,  primary: 1613000,   rate: 0.0900 }, // 16m - 32m
  { min: 32000000,  primary: 3053000,   rate: 0.0850 }, // 32m - 64m
  { min: 64000000,  primary: 5773000,   rate: 0.0800 }, // 64m - 130m
  { min: 130000000, primary: 11053000,  rate: 0.0750 }, // 130m - 250m
  { min: 250000000, primary: 20053000,  rate: 0.0700 }, // 250m+
];

export const COMPLEXITY_MULTIPLIERS: Record<Complexity, number> = {
  "Low": 0.85,
  "Medium": 1.0,
  "High": 1.15,
};

export const BUILDING_TYPES: Record<BuildingType, Complexity> = {
  "Residential": "Medium",
  "Commercial": "High",
  "Industrial": "Low",
  "Education": "High",
  "Healthcare": "High",
  "Public": "Medium",
};

export interface FeeBreakdown {
  primaryFee: number;
  secondaryFee: number;
  totalBaseFee: number;
  bracketMin: number;
  bracketRate: number;
}

export function calculateBaseFee(costOfWorks: number): FeeBreakdown {
  // 1. Find the correct bracket
  // We look for the highest bracket where costOfWorks >= min
  let selectedBracket = TARIFF_BRACKETS[0];
  
  for (let i = 0; i < TARIFF_BRACKETS.length; i++) {
    if (costOfWorks >= TARIFF_BRACKETS[i].min) {
      selectedBracket = TARIFF_BRACKETS[i];
    } else {
      break; // We've gone past our bracket
    }
  }

  // 2. Calculate Primary Fee (Fixed Base)
  const primaryFee = selectedBracket.primary;

  // 3. Calculate Secondary Fee (Rate * Balance)
  const balance = costOfWorks - selectedBracket.min;
  const secondaryFee = balance * selectedBracket.rate;

  // 4. Total
  const totalBaseFee = primaryFee + secondaryFee;

  return {
    primaryFee,
    secondaryFee,
    totalBaseFee,
    bracketMin: selectedBracket.min,
    bracketRate: selectedBracket.rate
  };
}
