import { 
  Calculator, 
  ChevronRight, 
  ArrowLeft, 
  Info, 
  CheckCircle2, 
  Building2,
  RotateCcw,
  Home,
  Building
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

export interface UnitBreakdown {
  bachelor: { qty: number; area: number };
  oneBed: { qty: number; area: number };
  twoBed: { qty: number; area: number };
  threeBed: { qty: number; area: number };
  other: { qty: number; area: number };
  commonAreaFactor: number;
  totalApartmentArea: number;
  commonArea: number;
  gba: number;
}

// --- Data ---

export const BUILDING_COST_DATA: Record<string, BuildingTypeData> = {
  "Residential-Private": {
    label: "Private Dwelling Houses",
    minRate: 7000,
    maxRate: 38000,
    categories: [
      { name: "Economic Housing", minRate: 7000, maxRate: 9849, description: "Basic finishes" },
      { name: "Standard Residential", minRate: 9850, maxRate: 11829, description: "Standard finishes" },
      { name: "Middle Class Residential", minRate: 11830, maxRate: 16349, description: "Above average finishes" },
      { name: "Luxury Residential", minRate: 16350, maxRate: 26449, description: "Premium finishes" },
      { name: "Exclusive Residential", minRate: 26450, maxRate: 38000, description: "Top-tier luxury" }
    ]
  },
  "Residential-Multi": {
    label: "Multi-unit Residential",
    minRate: 3200,
    maxRate: 30000,
    categories: [
      { name: "RDP Housing", minRate: 3200, maxRate: 3999, description: "Subsidized housing" },
      { name: "Affordable Housing", minRate: 4000, maxRate: 7399, description: "Basic multi-unit" },
      { name: "Standard Apartments", minRate: 7400, maxRate: 14299, description: "Market related apartments" },
      { name: "Prestige Apartments", minRate: 14300, maxRate: 30000, description: "Luxury apartments" }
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
  onApply: (data: { area: number; rate: number; total: number; category: string; buildingType: string; unitBreakdown?: UnitBreakdown }) => void;
  onClose: () => void;
  initialArea?: number;
  fixedType?: CostBuildingType;
}

// --- Main Component ---

export function ConstructionCostEstimator({ onApply, onClose, initialArea = 200, fixedType }: ConstructionCostEstimatorProps) {
  // Step 1: Building Type (if not fixed)
  // Step 2: Sub-type selection (if Residential) -> Then Estimate
  // Step 3: Estimation
  
  const [step, setStep] = useState<1 | 2>(fixedType ? 2 : 1);
  
  const [selectedType, setSelectedType] = useState<string>(fixedType || "Residential");
  const [housingType, setHousingType] = useState<"Private" | "Multi">("Private");
  
  const [area, setArea] = useState<number>(initialArea);
  
  // Multi-unit state
  const [units, setUnits] = useState({
    bachelor: { qty: 0, area: 30 },
    oneBed: { qty: 0, area: 45 },
    twoBed: { qty: 0, area: 65 },
    threeBed: { qty: 0, area: 85 },
    other: { qty: 0, area: 0 }
  });
  const [commonAreaFactor, setCommonAreaFactor] = useState(15);

  // Calculate GBA for Multi-unit
  const multiUnitStats = useMemo(() => {
    const totalApartmentArea = 
      (units.bachelor.qty * units.bachelor.area) +
      (units.oneBed.qty * units.oneBed.area) +
      (units.twoBed.qty * units.twoBed.area) +
      (units.threeBed.qty * units.threeBed.area) +
      (units.other.qty * units.other.area);
    
    const commonArea = totalApartmentArea * (commonAreaFactor / 100);
    const gba = totalApartmentArea + commonArea;
    
    return { totalApartmentArea, commonArea, gba };
  }, [units, commonAreaFactor]);

  // Update main area when multi-unit stats change
  useEffect(() => {
    if (selectedType === "Residential" && housingType === "Multi") {
      setArea(Math.round(multiUnitStats.gba));
    }
  }, [multiUnitStats, selectedType, housingType]);

  // Determine effective data key
  const effectiveTypeKey = useMemo(() => {
    if (selectedType === "Residential") {
      return housingType === "Private" ? "Residential-Private" : "Residential-Multi";
    }
    return selectedType;
  }, [selectedType, housingType]);

  const [rate, setRate] = useState<number>(0);

  // Initialize rate when type changes
  useEffect(() => {
    const data = BUILDING_COST_DATA[effectiveTypeKey];
    if (data) {
        // Only reset if current rate is out of bounds or 0
        if (rate < data.minRate || rate > data.maxRate || rate === 0) {
             setRate(Math.round((data.minRate + data.maxRate) / 2));
        }
    }
  }, [effectiveTypeKey]);

  // Derived state: Find category
  const currentCategory = useMemo(() => {
    const data = BUILDING_COST_DATA[effectiveTypeKey];
    if (!data) return null;
    return data.categories.find(cat => rate >= cat.minRate && rate <= cat.maxRate) || 
           data.categories[data.categories.length - 1];
  }, [effectiveTypeKey, rate]);


  // Handlers
  const handleTypeSelect = (type: CostBuildingType) => {
    setSelectedType(type);
    setStep(2);
  };

  const handleBack = () => {
    if (fixedType && step === 2) return;
    if (step > 1) setStep(1);
  };
  
  const handleReset = () => {
    if (fixedType) {
      setStep(2);
      setSelectedType(fixedType);
    } else {
      setStep(1);
      setSelectedType("Residential");
    }
    setHousingType("Private");
    setArea(initialArea);
    
    // Reset units
    setUnits({
        bachelor: { qty: 0, area: 30 },
        oneBed: { qty: 0, area: 45 },
        twoBed: { qty: 0, area: 65 },
        threeBed: { qty: 0, area: 85 },
        other: { qty: 0, area: 0 }
    });
    setCommonAreaFactor(15);
  };

  const handleApply = () => {
    if (!currentCategory) return;
    
    const data = BUILDING_COST_DATA[effectiveTypeKey];
    
    onApply({
      area,
      rate,
      total: area * rate,
      category: currentCategory.name,
      buildingType: data.label,
      unitBreakdown: (selectedType === "Residential" && housingType === "Multi") ? {
          ...units,
          commonAreaFactor,
          ...multiUnitStats
      } : undefined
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
        {["Residential", "Commercial", "Industrial", "Education", "Healthcare", "Public"].map((type) => (
          <Button
            key={type}
            variant={selectedType === type ? "default" : "outline"}
            className={`h-auto py-4 justify-start text-left flex flex-col items-start gap-1 ${
              selectedType === type ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/20" : "hover:bg-slate-50"
            }`}
            onClick={() => handleTypeSelect(type as CostBuildingType)}
          >
            <div className="font-semibold text-base w-full flex justify-between items-center">
              {type}
              {selectedType === type && <CheckCircle2 size={16} />}
            </div>
          </Button>
        ))}
      </div>
    </div>
  );

  const renderMultiUnitCalculator = () => (
    <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
      <Label className="font-bold text-primary flex items-center gap-2">
        <Building size={16} />
        Unit Breakdown
      </Label>
      
      <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground mb-1">
         <div className="col-span-4">Type</div>
         <div className="col-span-3">Qty</div>
         <div className="col-span-3">Area (m²)</div>
         <div className="col-span-2 text-right">Total</div>
      </div>

      {Object.entries(units).map(([key, val]) => (
         <div key={key} className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-4 text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
            <div className="col-span-3">
               <Input 
                  type="number" 
                  min="0"
                  className="h-8 text-xs"
                  value={val.qty || ""}
                  onChange={(e) => setUnits({...units, [key]: { ...val, qty: parseInt(e.target.value) || 0 }})}
                  placeholder="Qty"
               />
            </div>
            <div className="col-span-3">
               <Input 
                  type="number" 
                  min="0"
                  className="h-8 text-xs"
                  value={val.area || ""}
                  onChange={(e) => setUnits({...units, [key]: { ...val, area: parseFloat(e.target.value) || 0 }})}
                  placeholder="m²"
               />
            </div>
            <div className="col-span-2 text-right text-xs font-mono pt-2">
               {(val.qty * val.area).toFixed(0)}
            </div>
         </div>
      ))}

      <Separator className="my-2"/>
      
      <div className="space-y-2">
         <div className="flex justify-between">
            <Label className="text-xs">Common Areas & Circulation ({commonAreaFactor}%)</Label>
            <span className="text-xs font-mono">{multiUnitStats.commonArea.toFixed(1)} m²</span>
         </div>
         <Slider 
            value={[commonAreaFactor]} 
            onValueChange={(v) => setCommonAreaFactor(v[0])} 
            min={10} 
            max={20} 
            step={1}
         />
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-slate-200">
         <Label className="font-bold">Total GBA</Label>
         <span className="font-bold font-mono text-lg">{multiUnitStats.gba.toFixed(1)} m²</span>
      </div>
    </div>
  );

  const renderStep2 = () => {
    const data = BUILDING_COST_DATA[effectiveTypeKey];
    if (!data) return null;
    
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        
        {/* Residential Sub-type Toggle */}
        {selectedType === "Residential" && (
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
            <button
               onClick={() => setHousingType("Private")}
               className={`flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
                 housingType === "Private" ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-slate-900"
               }`}
            >
               <Home size={16} /> Private House
            </button>
            <button
               onClick={() => setHousingType("Multi")}
               className={`flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
                 housingType === "Multi" ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-slate-900"
               }`}
            >
               <Building2 size={16} /> Multi-unit
            </button>
          </div>
        )}

        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
           <div className="flex justify-between mb-1">
             <span className="text-muted-foreground">Type:</span>
             <span className="font-medium">{data.label}</span>
           </div>
           <div className="flex justify-between">
             <span className="text-muted-foreground">Category:</span>
             <span className="font-medium text-primary">{currentCategory?.name}</span>
           </div>
        </div>

        <div className="space-y-6">
          
          {/* Multi-unit Calculator OR Simple Area Input */}
          {selectedType === "Residential" && housingType === "Multi" ? (
             renderMultiUnitCalculator()
          ) : (
             /* Standard Area Input */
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
          )}

          {/* Rate Slider */}
          <div className="space-y-4">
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
                        Move slider to adjust rate. Category updates automatically based on range.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <span className="text-xl font-mono font-bold text-primary">{formatCurrency(rate)}</span>
            </div>
            
            <Slider
              value={[rate]}
              onValueChange={(v) => setRate(v[0])}
              min={data.minRate}
              max={data.maxRate}
              step={100}
              className="py-4"
            />
            
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
              <span>{formatCurrency(data.minRate)}</span>
              <span>{formatCurrency(data.maxRate)}</span>
            </div>
          </div>

          {/* Category Indicator */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Current Category Range</Label>
            <div className="p-3 bg-white border rounded-md shadow-sm">
               <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-sm">{currentCategory?.name}</span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {formatCurrency(currentCategory?.minRate || 0)} - {formatCurrency(currentCategory?.maxRate || 0)}
                  </span>
               </div>
               <p className="text-xs text-muted-foreground">{currentCategory?.description}</p>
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
    <div className="flex flex-col h-full max-h-[700px]">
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
            Step {step} of 2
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
      </div>

      {/* Footer Actions */}
      {step === 2 && (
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