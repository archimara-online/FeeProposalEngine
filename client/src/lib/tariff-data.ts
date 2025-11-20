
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

// Simplified SACAP-style tariff brackets (Mock Data)
// In reality, this is a complex table. We use a simplified curve here.
export const TARIFF_BRACKETS = [
  { limit: 600000, base: 10000, rate: 0.125 }, 
  { limit: 1000000, base: 35000, rate: 0.12 },
  { limit: 4000000, base: 75000, rate: 0.11 },
  { limit: 8000000, base: 350000, rate: 0.10 },
  { limit: 16000000, base: 750000, rate: 0.095 },
  { limit: 32000000, base: 1400000, rate: 0.09 },
  { limit: 64000000, base: 2600000, rate: 0.085 },
  { limit: 130000000, base: 5000000, rate: 0.08 },
  { limit: 250000000, base: 9500000, rate: 0.075 },
  { limit: 500000000, base: 17000000, rate: 0.07 },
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

export function calculateBaseFee(costOfWorks: number): number {
  // Find the bracket
  let bracket = TARIFF_BRACKETS[0];
  for (let i = 0; i < TARIFF_BRACKETS.length; i++) {
    if (costOfWorks <= TARIFF_BRACKETS[i].limit) {
      bracket = TARIFF_BRACKETS[i];
      break;
    }
    // If it's the last one or exceeds all limits, use the last one logic (simplified)
    if (i === TARIFF_BRACKETS.length - 1) {
      bracket = TARIFF_BRACKETS[i];
    }
  }

  // Simplified linear interpolation for the prototype
  // Real SACAP formula: Primary Fee + (Cost - BracketBase) * %
  // We'll just do a straight percentage curve for simplicity in this prototype
  // unless we want to be super precise. Let's use a slightly better approx.
  
  // Actually, let's use the bracket logic properly.
  // If cost is 2m. It falls in 1m-4m bracket.
  // Fee = Base of previous bracket + (Cost - Previous Limit) * Rate
  
  let previousLimit = 0;
  let applicableBase = 0;
  let applicableRate = bracket.rate;

  // Find the bracket that this cost falls INTO, not below.
  // TARIFF_BRACKETS are "Up to X".
  
  let selectedBracketIndex = TARIFF_BRACKETS.findIndex(b => costOfWorks <= b.limit);
  if (selectedBracketIndex === -1) selectedBracketIndex = TARIFF_BRACKETS.length - 1;
  
  const selectedBracket = TARIFF_BRACKETS[selectedBracketIndex];
  
  // Calculate
  // This is a mock algorithm to simulate the curve.
  return costOfWorks * selectedBracket.rate; 
}
