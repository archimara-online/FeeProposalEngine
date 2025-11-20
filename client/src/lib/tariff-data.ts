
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

export interface TariffBracket {
  min: number;
  primary: number;
  rate: number; // stored as decimal (e.g. 17.53% = 0.1753)
}

// SACAP 2024-2025 Board Notice 672 of 2024
// Percentages are stored as decimals (17.53% -> 0.1753)

export const TARIFF_TABLES: Record<Complexity, TariffBracket[]> = {
  "Low": [
    { min: 1, primary: 11341.85, rate: 0.1753 },
    { min: 200001.00, primary: 46393.33, rate: 0.1685 },
    { min: 650001.00, primary: 122193.97, rate: 0.1243 },
    { min: 2000001.00, primary: 289927.74, rate: 0.1083 },
    { min: 4000001.00, primary: 506559.80, rate: 0.1055 },
    { min: 6500001.00, primary: 770251.28, rate: 0.0916 },
    { min: 13000001.00, primary: 1365321.64, rate: 0.0886 },
    { min: 40000001.00, primary: 3755421.23, rate: 0.0885 },
    { min: 130000001.00, primary: 11717437.86, rate: 0.0828 },
    { min: 260000001.00, primary: 22475739.42, rate: 0.0808 },
    { min: 520000001.00, primary: 43501431.14, rate: 0.0788 },
    { min: 1040000001.00, primary: 84483711.59, rate: 0.0728 },
  ],
  "Medium": [
    { min: 1, primary: 13570.07, rate: 0.2096 },
    { min: 200001.00, primary: 55507.74, rate: 0.2016 },
    { min: 650001.00, primary: 146200.15, rate: 0.1487 },
    { min: 2000001.00, primary: 346886.84, rate: 0.1296 },
    { min: 4000001.00, primary: 606078.35, rate: 0.1262 },
    { min: 6500001.00, primary: 921574.57, rate: 0.1095 },
    { min: 13000001.00, primary: 1633552.23, rate: 0.1060 },
    { min: 40000001.00, primary: 4493209.93, rate: 0.1059 },
    { min: 130000001.00, primary: 14019441.47, rate: 0.0991 },
    { min: 260000001.00, primary: 26891315.09, rate: 0.0968 },
    { min: 520000001.00, primary: 52047706.61, rate: 0.0943 },
    { min: 1040000001.00, primary: 101081351.13, rate: 0.0871 },
  ],
  "High": [
    { min: 1, primary: 15798.28, rate: 0.2441 },
    { min: 200001.00, primary: 64622.16, rate: 0.2347 },
    { min: 650001.00, primary: 170206.35, rate: 0.1731 },
    { min: 2000001.00, primary: 403845.93, rate: 0.1509 },
    { min: 4000001.00, primary: 705596.92, rate: 0.1469 },
    { min: 6500001.00, primary: 1072897.87, rate: 0.1276 },
    { min: 13000001.00, primary: 1901782.84, rate: 0.1233 },
    { min: 40000001.00, primary: 5230998.63, rate: 0.1233 },
    { min: 130000001.00, primary: 16321445.09, rate: 0.1152 },
    { min: 260000001.00, primary: 31306890.75, rate: 0.1126 },
    { min: 520000001.00, primary: 60593982.10, rate: 0.1098 },
    { min: 1040000001.00, primary: 117678990.65, rate: 0.1016 },
  ]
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

export function calculateBaseFee(costOfWorks: number, complexity: Complexity): FeeBreakdown {
  const brackets = TARIFF_TABLES[complexity];
  
  // Find the highest bracket where costOfWorks >= min
  let selectedBracket = brackets[0];
  
  for (let i = 0; i < brackets.length; i++) {
    if (costOfWorks >= brackets[i].min) {
      selectedBracket = brackets[i];
    } else {
      break;
    }
  }

  // From the PDF:
  // Calculated as (Applicable Value of Works minus Column E) x % in terms of Column D.
  // Column E in the table is the "min" value of the bracket (e.g., 200 001, 00).
  // Column D is the "rate" (e.g., 16.85%).
  // Primary Fee (C) is the base fee.
  
  const primaryFee = selectedBracket.primary;
  
  // For the first bracket (min 1), the "balance over" logic is slightly different in the table (it says "1").
  // Technically it's (Value - 1) * rate + primary. 
  // But usually for the first bracket, primary fee is for value 1? 
  // Table 1 Row 1: Value 1 - 200,000. Primary 11341.85. Add 17.53% on balance over 1.
  // So if value is 100,000. Fee = 11341.85 + (100,000 - 1) * 0.1753.
  
  const balance = costOfWorks - selectedBracket.min;
  const secondaryFee = balance * selectedBracket.rate;

  const totalBaseFee = primaryFee + secondaryFee;

  return {
    primaryFee,
    secondaryFee,
    totalBaseFee,
    bracketMin: selectedBracket.min,
    bracketRate: selectedBracket.rate
  };
}
