import { 
  Calculator, 
  ChevronRight, 
  ArrowLeft, 
  Info, 
  CheckCircle2, 
  Building2,
  RotateCcw
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";

// --- Types ---

export type CostBuildingType = 
  | "Residential" 
  | "Commercial" 
  | "Industrial" 
  | "Education" 
  | "Healthcare" 
  | "Public";

export interface CostCategory {
  name: string;
  minRate: number;
  maxRate: number;
  description?: string;
}

export interface BuildingTypeData {
  label: string;
  minRate: number;
  maxRate: number;
  categories: CostCategory[];
}

// --- Data ---

export const BUILDING_COST_DATA: Record<CostBuildingType, BuildingTypeData> = {
  Residential: {
    label: "Residential",
    minRate: 8000,
    maxRate: 25000,
    categories: [
      { name: "Basic/Economy Housing", minRate: 8000, maxRate: 10000, description: "Simple finishes, basic amenities" },
      { name: "Standard Residential", minRate: 10000, maxRate: 14000, description: "Average finishes, standard fittings" },
      { name: "Good Quality Residential", minRate: 14000, maxRate: 18000, description: "Above average finishes, quality fittings" },
      { name: "High Quality Residential", minRate: 18000, maxRate: 22000, description: "Premium finishes, luxury features" },
      { name: "Luxury/Premium Residential", minRate: 22000, maxRate: 25000, description: "Top-tier finishes, bespoke design" }
    ]
  },
  Commercial: {
    label: "Commercial (Offices, Retail)",
    minRate: 10000,
    maxRate: 28000,
    categories: [
      { name: "Basic Commercial Fitout", minRate: 10000, maxRate: 13000, description: "Shell and core with basic fitout" },
      { name: "Standard Office/Retail", minRate: 13000, maxRate: 16000, description: "Standard corporate specification" },
      { name: "Good Quality Commercial", minRate: 16000, maxRate: 20000, description: "High quality corporate environment" },
      { name: "Premium Office/Retail", minRate: 20000, maxRate: 24000, description: "Premium location standard" },
      { name: "High-End Commercial", minRate: 24000, maxRate: 28000, description: "Iconic/Flagship standard" }
    ]
  },
  Industrial: {
    label: "Industrial (Warehouses, Factories)",
    minRate: 6000,
    maxRate: 16000,
    categories: [
      { name: "Basic Warehouse", minRate: 6000, maxRate: 8000, description: "Simple storage, minimal services" },
      { name: "Standard Industrial", minRate: 8000, maxRate: 10000, description: "Standard manufacturing/storage" },
      { name: "Industrial with Services", minRate: 10000, maxRate: 13000, description: "Additional offices or specialized services" },
      { name: "Specialized Industrial", minRate: 13000, maxRate: 16000, description: "High-tech or specialized manufacturing" }
    ]
  },
  Education: {
    label: "Educational (Schools, Universities)",
    minRate: 12000,
    maxRate: 22000,
    categories: [
      { name: "Basic Educational Facilities", minRate: 12000, maxRate: 14000, description: "Standard classrooms, basic amenities" },
      { name: "Standard School/College", minRate: 14000, maxRate: 17000, description: "Full facilities, labs, sports" },
      { name: "Quality Educational Facility", minRate: 17000, maxRate: 20000, description: "University standard, specialized labs" },
      { name: "Premium Educational/University", minRate: 20000, maxRate: 22000, description: "Research centers, premium campus" }
    ]
  },
  Healthcare: {
    label: "Healthcare (Hospitals, Clinics)",
    minRate: 16000,
    maxRate: 35000,
    categories: [
      { name: "Basic Clinic", minRate: 16000, maxRate: 20000, description: "Primary care, consulting rooms" },
      { name: "Standard Medical Facility", minRate: 20000, maxRate: 25000, description: "General hospital standard" },
      { name: "Hospital/Specialized Healthcare", minRate: 25000, maxRate: 30000, description: "Specialized units, surgery" },
      { name: "Advanced Medical Facility", minRate: 30000, maxRate: 35000, description: "Tertiary care, advanced technology" }
    ]
  },
  Public: {
    label: "Public/Institutional",
    minRate: 14000,
    maxRate: 30000,
    categories: [
      { name: "Basic Government Building", minRate: 14000, maxRate: 18000, description: "Standard administrative offices" },
      { name: "Standard Institutional", minRate: 18000, maxRate: 22000, description: "Libraries, community centers" },
      { name: "Quality Public Facility", minRate: 22000, maxRate: 26000, description: "Courts, museums, civic centers" },
      { name: "Premium Civic Building", minRate: 26000, maxRate: 30000, description: "Parliamentary, iconic public structures" }
    ]
  }
};

// --- Component Props ---

interface ConstructionCostEstimatorProps {
  onApply: (data: { area: number; rate: number; total: number; category: string; buildingType: string }) => void;
  onClose: () => void;
  initialArea?: number;
  fixedType?: CostBuildingType;
}

// --- Main Component ---

export function ConstructionCostEstimator({ onApply, onClose, initialArea = 200, fixedType }: ConstructionCostEstimatorProps) {
  // Step 1: Building Type
  // Step 2: Category Selection & Rate Refinement
  // Step 3: Area & Calculation
  
  // If fixedType is provided, start at step 2 and set selectedType
  const [step, setStep] = useState<1 | 2 | 3>(fixedType ? 2 : 1);
  
  const [selectedType, setSelectedType] = useState<CostBuildingType>(fixedType || "Residential");
  const [selectedCategory, setSelectedCategory] = useState<CostCategory | null>(null);
  
  const [area, setArea] = useState<number>(initialArea);
  const [rate, setRate] = useState<number>(9000);
  
  // When category changes, set the rate to the middle of that category's range
  useEffect(() => {
    if (selectedCategory) {
      const midRate = Math.round((selectedCategory.minRate + selectedCategory.maxRate) / 2);
      setRate(midRate);
    }
  }, [selectedCategory]);

  // If fixedType changes prop, update internal state
  useEffect(() => {
    if (fixedType) {
      setSelectedType(fixedType);
      setStep(2);
      setSelectedCategory(null);
    }
  }, [fixedType]);

  // Handlers
  const handleTypeSelect = (type: CostBuildingType) => {
    setSelectedType(type);
    setSelectedCategory(null); // Reset category
    setStep(2);
  };

  const handleCategorySelect = (category: CostCategory) => {
    setSelectedCategory(category);
    setStep(3);
  };

  const handleBack = () => {
    // If we have a fixedType, we can't go back to Step 1 (Type Selection)
    if (fixedType && step === 2) return;
    
    if (step > 1) setStep((s) => (s - 1) as 1 | 2 | 3);
  };
  
  const handleReset = () => {
    if (fixedType) {
      setStep(2);
      setSelectedType(fixedType);
    } else {
      setStep(1);
      setSelectedType("Residential");
    }
    setSelectedCategory(null);
    setArea(initialArea);
    setRate(9000);
  };

  const handleApply = () => {
    if (!selectedCategory) return;
    
    onApply({
      area,
      rate,
      total: area * rate,
      category: selectedCategory.name,
      buildingType: BUILDING_COST_DATA[selectedType].label
    });
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-ZA', { 
      style: 'currency', 
      currency: 'ZAR',
      maximumFractionDigits: 0 
    }).format(val);
  };

  // --- Render Steps ---

  const renderStep1 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="text-center mb-6">
        <h3 className="text-lg font-medium text-slate-900">Select Building Type</h3>
        <p className="text-sm text-muted-foreground">Choose the type of project you are estimating for.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(Object.keys(BUILDING_COST_DATA) as CostBuildingType[]).map((type) => (
          <Button
            key={type}
            variant={selectedType === type ? "default" : "outline"}
            className={`h-auto py-4 justify-start text-left flex flex-col items-start gap-1 ${
              selectedType === type ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "hover:bg-slate-50"
            }`}
            onClick={() => handleTypeSelect(type)}
          >
            <div className="font-semibold text-base w-full flex justify-between items-center">
              {type}
              {selectedType === type && <CheckCircle2 size={16} />}
            </div>
            <span className="text-xs opacity-80 font-normal">
              {formatCurrency(BUILDING_COST_DATA[type].minRate)} - {formatCurrency(BUILDING_COST_DATA[type].maxRate)} / m²
            </span>
          </Button>
        ))}
      </div>
    </div>
  );

  const renderStep2 = () => {
    const data = BUILDING_COST_DATA[selectedType];
    
    return (
      <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="text-center mb-6">
          <h3 className="text-lg font-medium text-slate-900">Select Quality / Category</h3>
          <p className="text-sm text-muted-foreground">Select the quality level for {data.label}.</p>
        </div>

        <div className="space-y-2">
          {data.categories.map((cat, idx) => (
            <div 
              key={idx}
              onClick={() => handleCategorySelect(cat)}
              className={`
                relative p-4 rounded-lg border cursor-pointer transition-all group hover:shadow-md
                ${selectedCategory?.name === cat.name 
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20" 
                  : "border-slate-200 bg-white hover:border-primary/50"}
              `}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-slate-900">{cat.name}</span>
                <span className="font-mono text-sm font-bold text-primary">
                  {formatCurrency(cat.minRate)} - {formatCurrency(cat.maxRate)}
                </span>
              </div>
              <div className="flex justify-between items-end">
                 <p className="text-xs text-muted-foreground">{cat.description}</p>
                 <ChevronRight size={16} className="text-slate-300 group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep3 = () => {
    if (!selectedCategory) return null;

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
           <div className="flex justify-between mb-1">
             <span className="text-muted-foreground">Type:</span>
             <span className="font-medium">{selectedType}</span>
           </div>
           <div className="flex justify-between">
             <span className="text-muted-foreground">Category:</span>
             <span className="font-medium">{selectedCategory.name}</span>
           </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="est-area">Total Building Area (m²)</Label>
              <span className="text-sm font-mono font-bold">{area} m²</span>
            </div>
            <Input
              id="est-area"
              type="number"
              value={area}
              onChange={(e) => setArea(Number(e.target.value))}
              className="font-mono"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="est-rate" className="flex items-center gap-2">
                Construction Rate (R/m²)
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info size={14} className="text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-[200px] text-xs">
                        Adjust within the range for {selectedCategory.name} based on specific finishes and complexity.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <span className="text-sm font-mono font-bold">{formatCurrency(rate)}</span>
            </div>
            
            <Slider
              value={[rate]}
              onValueChange={(v) => setRate(v[0])}
              min={selectedCategory.minRate}
              max={selectedCategory.maxRate}
              step={100}
              className="py-4"
            />
            
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
              <span>{formatCurrency(selectedCategory.minRate)}</span>
              <span>{formatCurrency(selectedCategory.maxRate)}</span>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex justify-between items-center bg-primary/5 p-4 rounded-lg border border-primary/10">
          <Label className="text-base text-slate-900">Total Estimate</Label>
          <span className="text-xl font-bold font-mono text-primary">
            {formatCurrency(area * rate)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full max-h-[600px]">
      {/* Header with Back/Reset */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b sticky top-0 bg-background z-10">
        <div className="flex items-center gap-2">
          {/* Show Back button if step > 1 AND not (fixedType AND step == 2) */}
          {step > 1 && !(fixedType && step === 2) ? (
             <Button variant="ghost" size="icon" onClick={handleBack} className="h-8 w-8 -ml-2">
               <ArrowLeft size={16} />
             </Button>
          ) : (
             <div className="h-8 w-2" /> // Spacer
          )}
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Step {step} of 3
          </span>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleReset}
          className="text-xs h-8 text-muted-foreground hover:text-foreground"
          title="Reset Calculator"
        >
          <RotateCcw size={14} className="mr-1" /> Reset
        </Button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-grow overflow-y-auto px-1 pb-4">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>

      {/* Footer Actions */}
      {step === 3 && (
        <div className="pt-4 border-t mt-auto sticky bottom-0 bg-background z-10 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleApply} className="bg-primary text-primary-foreground hover:bg-primary/90">
            Apply Estimate
          </Button>
        </div>
      )}
    </div>
  );
}