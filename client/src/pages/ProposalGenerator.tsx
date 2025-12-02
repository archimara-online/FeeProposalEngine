import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter,
  DialogTrigger 
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow,
  TableFooter
} from "@/components/ui/table";
import { 
  WORK_STAGES, 
  BUILDING_TYPES, 
  calculateBaseFee,
  type Complexity,
  type BuildingType
} from "@/lib/tariff-data";
import { 
  Calculator, 
  Building2, 
  Briefcase, 
  Download, 
  RotateCcw, 
  DollarSign, 
  Percent,
  Mail
} from "lucide-react";
import logoImage from "@assets/Archimara A4 Splash_1763669362793.png";
import { ConstructionCostEstimator, type CostBuildingType, type UnitBreakdown } from "@/components/ConstructionCostEstimator";
import { useToast } from "@/hooks/use-toast";

export default function ProposalGenerator() {
  const { toast } = useToast();
  // --- State ---
  const [clientName, setClientName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectAddress, setProjectAddress] = useState("");
  const [projectValue, setProjectValue] = useState<string>("2500000");
  
  const [buildingType, setBuildingType] = useState<BuildingType>("Residential");
  const [complexity, setComplexity] = useState<Complexity>("Medium");
  
  // New: Stage-specific discounts
  const [stageDiscounts, setStageDiscounts] = useState<Record<string, number>>({});
  const [globalDiscount, setGlobalDiscount] = useState<number>(0);
  
  const [selectedStages, setSelectedStages] = useState<string[]>(WORK_STAGES.map(s => s.id));

  // --- Estimator State ---
  const [estOpen, setEstOpen] = useState(false);
  
  const [appliedEstimation, setAppliedEstimation] = useState<{
      area: number, 
      rate: number, 
      category: string,
      unitBreakdown?: UnitBreakdown
  } | null>(null);

  const applyEstimation = (data: { area: number; rate: number; total: number; category: string; buildingType: string; unitBreakdown?: UnitBreakdown }) => {
    setProjectValue(data.total.toFixed(2));
    setAppliedEstimation({
      area: data.area,
      rate: data.rate,
      category: `${data.buildingType} - ${data.category}`,
      unitBreakdown: data.unitBreakdown
    });
    setEstOpen(false);
  };

  // Update complexity when building type changes
  useEffect(() => {
    setComplexity(BUILDING_TYPES[buildingType]);
  }, [buildingType]);

  // --- Calculations ---
  const calculations = useMemo(() => {
    const value = parseFloat(projectValue) || 0;
    
    // Get the raw breakdown
    const feeData = calculateBaseFee(value, complexity);
    
    const adjustedFee = feeData.totalBaseFee;
    
    // Calculate stages and their individual discounts
    const stageBreakdown = WORK_STAGES.map(stage => {
      const isSelected = selectedStages.includes(stage.id);
      const baseValue = isSelected ? adjustedFee * (stage.percentage / 100) : 0;
      
      const discountPercent = stageDiscounts[stage.id] || 0;
      const discountAmount = baseValue * (discountPercent / 100);
      const finalValue = baseValue - discountAmount;
      
      return {
        ...stage,
        baseValue,
        discountPercent,
        discountAmount,
        value: finalValue,
        isSelected
      };
    });

    const totalFee = stageBreakdown.reduce((acc, curr) => acc + curr.value, 0);
    const totalDiscountAmount = stageBreakdown.reduce((acc, curr) => acc + curr.discountAmount, 0);
    const totalGrossFee = stageBreakdown.reduce((acc, curr) => acc + curr.baseValue, 0);
    const effectiveDiscountPercent = totalGrossFee > 0 ? (totalDiscountAmount / totalGrossFee) * 100 : 0;

    return {
      ...feeData,
      adjustedFee,
      discountAmount: totalDiscountAmount,
      finalFee: totalFee,
      stageBreakdown,
      totalFee,
      effectiveDiscountPercent,
      complexityFactor: 1.0 
    };
  }, [projectValue, complexity, stageDiscounts, selectedStages]);

  // --- Handlers ---
  const toggleStage = (id: string) => {
    setSelectedStages(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };
  
  const updateStageDiscount = (id: string, val: number) => {
    setStageDiscounts(prev => ({
      ...prev,
      [id]: val
    }));
  };

  const updateGlobalDiscount = (val: number) => {
    setGlobalDiscount(val);
    // Apply to all stages
    const newDiscounts: Record<string, number> = {};
    WORK_STAGES.forEach(stage => {
      newDiscounts[stage.id] = val;
    });
    setStageDiscounts(newDiscounts);
  };

  // Precise formatting: No rounding, 2 decimals always
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-ZA', { 
      style: 'currency', 
      currency: 'ZAR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    }).format(val);
  };

  const formatPercent = (val: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 5
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-12 font-sans text-foreground">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: CONTROLS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 bg-primary text-primary-foreground rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <Calculator size={20} />
            </div>
            <div>
              <h1 className="font-sans text-xl font-bold leading-tight">Fee Architect</h1>
              <p className="text-xs text-muted-foreground">SACAP 2024/2025 Estimator</p>
            </div>
          </div>

          <Card className="border-none shadow-lg bg-card/50 backdrop-blur-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <Briefcase size={18} className="text-primary" /> Project Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="client">Client Name</Label>
                <Input 
                  id="client" 
                  placeholder="e.g. Dr. S. Khumalo" 
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="bg-background focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project">Project Name</Label>
                <Input 
                  id="project" 
                  placeholder="e.g. Sandton Extension" 
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="bg-background focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Project Location</Label>
                <Input 
                  id="location" 
                  placeholder="e.g. 123 Rivonia Road, Sandton" 
                  value={projectAddress}
                  onChange={(e) => setProjectAddress(e.target.value)}
                  className="bg-background focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-card/50 backdrop-blur-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <Building2 size={18} className="text-primary" /> Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Building Type</Label>
                <Select value={buildingType} onValueChange={(v) => setBuildingType(v as BuildingType)}>
                  <SelectTrigger className="bg-background focus:ring-primary/20 focus:border-primary">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(BUILDING_TYPES).map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="value">Estimated Project Value (ZAR)</Label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="value" 
                      type="number"
                      step="0.01"
                      value={projectValue}
                      onChange={(e) => setProjectValue(e.target.value)}
                      className="pl-9 bg-background font-mono focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  
                  <Dialog open={estOpen} onOpenChange={setEstOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon" title="Construction Cost Estimator">
                        <Calculator size={18} />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
                      <div className="p-6 bg-slate-50 border-b">
                        <DialogHeader>
                          <DialogTitle>Construction Cost Estimator</DialogTitle>
                          <DialogDescription>
                            Calculate estimated project value based on building type, quality category, and area (AECOM 2024/25).
                          </DialogDescription>
                        </DialogHeader>
                      </div>
                      
                      <div className="p-6">
                        <ConstructionCostEstimator 
                          onApply={applyEstimation} 
                          onClose={() => setEstOpen(false)}
                          initialArea={200}
                          fixedType={buildingType as CostBuildingType}
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <p className="text-[10px] text-muted-foreground">Enter exact value (e.g. 2500123.45) for precise calculation.</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Complexity Scale</Label>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium
                    ${complexity === 'Low' ? 'bg-green-100 text-green-700' : 
                      complexity === 'Medium' ? 'bg-blue-100 text-blue-700' : 
                      'bg-red-100 text-red-700'}`}
                  >
                    {complexity}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Low', 'Medium', 'High'] as Complexity[]).map((c) => (
                    <Button
                      key={c}
                      variant={complexity === c ? "default" : "outline"}
                      size="sm"
                      onClick={() => setComplexity(c)}
                      className={`w-full text-xs ${complexity === c ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      {c}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-card/50 backdrop-blur-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <Percent size={18} className="text-primary" /> Work Stages & Discounts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0 divide-y divide-border">
              {/* Global Discount Slider */}
              <div className="pb-6 px-2">
                 <div className="flex justify-between items-center mb-3">
                   <Label className="text-sm font-bold text-primary">Global Discount</Label>
                   <span className="text-xs font-bold text-primary">{globalDiscount}%</span>
                 </div>
                 <Slider 
                    value={[globalDiscount]} 
                    onValueChange={(val) => updateGlobalDiscount(val[0])} 
                    max={100} 
                    step={0.5}
                    className="py-2"
                  />
                  <p className="text-[10px] text-muted-foreground mt-2 italic">
                    Adjusting this slider applies the same discount to all stages.
                  </p>
              </div>
            
              {WORK_STAGES.map((stage) => {
                const isSelected = selectedStages.includes(stage.id);
                return (
                <div key={stage.id} className="py-4 hover:bg-muted/50 px-2 -mx-2 rounded transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <Checkbox 
                        id={`stage-${stage.id}`} 
                        checked={isSelected}
                        onCheckedChange={() => toggleStage(stage.id)}
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div className="space-y-0.5">
                        <Label htmlFor={`stage-${stage.id}`} className="text-sm font-medium cursor-pointer">
                          {stage.name}
                        </Label>
                        <p className="text-[10px] text-muted-foreground">{stage.description}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-medium text-muted-foreground">{stage.percentage}%</span>
                  </div>
                  
                  {isSelected && (
                    <div className="pl-8 pr-2 pt-1 space-y-1">
                       <div className="flex justify-between text-[10px] text-muted-foreground uppercase tracking-wider font-bold">
                         <span>Discount</span>
                         <span>{stageDiscounts[stage.id] || 0}%</span>
                       </div>
                       <Slider 
                        value={[stageDiscounts[stage.id] || 0]} 
                        onValueChange={(val) => updateStageDiscount(stage.id, val[0])} 
                        max={100} 
                        step={0.5}
                        className="py-2"
                      />
                    </div>
                  )}
                </div>
              )})}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: PROPOSAL PREVIEW */}
        <div className="lg:col-span-2">
          <div className="bg-white text-slate-900 shadow-2xl rounded-xl overflow-hidden min-h-[800px] flex flex-col relative print-preview">
            {/* Header - Updated for Banner Logo */}
            <div className="bg-white border-b-4 border-primary">
              <div className="w-full">
                 <img src={logoImage} alt="Arch Imara Header" className="w-full h-auto object-cover" />
              </div>
              <div className="flex justify-between items-end p-6 pt-4">
                 <div>
                   <h2 className="font-sans text-2xl font-bold text-slate-900">Fee Proposal</h2>
                   <p className="text-primary text-xs uppercase tracking-wider font-bold">Professional Architectural Services</p>
                 </div>
                 <div className="text-right text-xs text-slate-500">
                   <p>{new Date().toLocaleDateString()}</p>
                 </div>
              </div>
            </div>

            {/* Info Bar */}
            <div className="bg-slate-50 p-6 grid grid-cols-2 gap-8 border-b border-slate-200">
              <div>
                <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Client</h3>
                <p className="font-sans text-lg text-slate-900">{clientName || "Client Name"}</p>
                <p className="text-sm text-slate-600 mt-1">{projectAddress}</p>
              </div>
              <div className="text-right">
                <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Project</h3>
                <p className="font-sans text-lg text-slate-900">{projectName || "New Project"}</p>
                <p className="text-sm text-slate-600 mt-1 font-mono">{formatCurrency(parseFloat(projectValue))}</p>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 flex-grow">
              
              {appliedEstimation && (
                <div className="mb-8">
                  <h3 className="font-bold text-slate-900 text-lg mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    Construction Cost Estimate
                  </h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="bg-white p-4 rounded-md border border-slate-200 shadow-sm">
                       
                       <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                          <div className="text-slate-500">AECOM Category</div>
                          <div className="text-right font-medium text-slate-900">{appliedEstimation.category}</div>
                       </div>
                       <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                          <div className="text-slate-500">Total Building Area</div>
                          <div className="text-right font-mono">{appliedEstimation.area} m²</div>
                       </div>
                       <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                          <div className="text-slate-500">Rate per m²</div>
                          <div className="text-right font-mono">{formatCurrency(appliedEstimation.rate)}</div>
                       </div>
                       
                       {/* Multi-Unit Breakdown Table */}
                       {appliedEstimation.unitBreakdown && (
                         <div className="mt-4 mb-4 bg-slate-50 rounded border border-slate-100 overflow-hidden">
                           <Table>
                             <TableHeader className="bg-slate-100">
                               <TableRow className="border-b border-slate-200 h-8">
                                 <TableHead className="h-8 text-xs font-bold text-slate-700">Unit Type</TableHead>
                                 <TableHead className="h-8 text-xs font-bold text-slate-700 text-right w-16">Qty</TableHead>
                                 <TableHead className="h-8 text-xs font-bold text-slate-700 text-right w-20">Area (m²)</TableHead>
                                 <TableHead className="h-8 text-xs font-bold text-slate-700 text-right w-24">Total (m²)</TableHead>
                               </TableRow>
                             </TableHeader>
                             <TableBody>
                               {Object.entries(appliedEstimation.unitBreakdown).map(([key, val]) => {
                                 if (key === 'commonAreaFactor' || key === 'totalApartmentArea' || key === 'commonArea' || key === 'gba') return null;
                                 // @ts-ignore
                                 if (!val.qty && !val.area) return null;
                                 
                                 return (
                                   <TableRow key={key} className="border-b border-slate-100 h-8">
                                     <TableCell className="py-1 text-xs capitalize font-medium">{key.replace(/([A-Z])/g, ' $1').trim()}</TableCell>
                                     {/* @ts-ignore */}
                                     <TableCell className="py-1 text-xs text-right text-slate-500">{val.qty}</TableCell>
                                     {/* @ts-ignore */}
                                     <TableCell className="py-1 text-xs text-right text-slate-500">{val.area}</TableCell>
                                     {/* @ts-ignore */}
                                     <TableCell className="py-1 text-xs text-right font-mono">{((val.qty || 0) * (val.area || 0)).toFixed(0)}</TableCell>
                                   </TableRow>
                                 );
                               })}
                               <TableRow className="border-b border-slate-100 h-8 bg-slate-50/50">
                                 <TableCell className="py-1 text-xs font-medium text-slate-500" colSpan={3}>Common Areas ({appliedEstimation.unitBreakdown.commonAreaFactor}%)</TableCell>
                                 <TableCell className="py-1 text-xs text-right font-mono text-slate-500">{appliedEstimation.unitBreakdown.commonArea.toFixed(1)}</TableCell>
                               </TableRow>
                               <TableRow className="h-8 bg-slate-100 font-bold">
                                 <TableCell className="py-1 text-xs text-slate-900" colSpan={3}>Total GBA</TableCell>
                                 <TableCell className="py-1 text-xs text-right font-mono text-primary">{appliedEstimation.unitBreakdown.gba.toFixed(1)}</TableCell>
                               </TableRow>
                             </TableBody>
                           </Table>
                         </div>
                       )}

                       <Separator className="my-2"/>
                       <div className="grid grid-cols-2 gap-2 text-sm font-bold">
                          <div className="text-slate-900">Estimated Value</div>
                          <div className="text-right font-mono text-primary">
                            {formatCurrency(appliedEstimation.area * appliedEstimation.rate)}
                          </div>
                       </div>
                       
                       <div className="mt-4 text-[10px] text-slate-500 italic border-t border-slate-100 pt-2 text-justify">
                         <p className="mb-1">High-level, order-of-magnitude cost estimate for preliminary budgeting and professional fee calculation only.</p>
                         <p className="mb-1">Actual construction costs will vary depending on design development, materials, finishes, specifications, procurement strategy, market conditions, site conditions, and statutory requirements.</p>
                         <p>This is not a detailed Bill of Quantities and must be verified by a professional Quantity Surveyor once design information becomes available.</p>
                       </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mb-8">
                <h3 className="font-bold text-slate-900 text-lg mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  Fee Calculation
                </h3>
                
                <div className="grid grid-cols-1 gap-6">
                  {/* Base Calculation Block */}
                  <div className="bg-white p-4 rounded-md border border-slate-200 shadow-sm">
                     <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div className="text-slate-500">Project Value</div>
                        <div className="text-right font-mono">{formatCurrency(parseFloat(projectValue))}</div>
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div className="text-slate-500">Bracket Base</div>
                        <div className="text-right font-mono">{formatCurrency(calculations.bracketMin)}</div>
                     </div>
                     <Separator className="my-2"/>
                     
                     {/* Primary Fee */}
                     <div className="grid grid-cols-2 gap-2 text-sm mb-1">
                        <div className="text-slate-700 font-medium">Primary Fee (Base)</div>
                        <div className="text-right font-mono font-medium text-slate-700">{formatCurrency(calculations.primaryFee)}</div>
                     </div>
                     
                     {/* Secondary Fee */}
                     <div className="grid grid-cols-2 gap-2 text-sm mb-1">
                        <div className="text-slate-500">Secondary Fee Rate</div>
                        <div className="text-right font-mono text-slate-500">{formatPercent(calculations.bracketRate)}</div>
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div className="text-slate-700 font-medium">Secondary Fee (Calculated)</div>
                        <div className="text-right font-mono font-medium text-slate-700">{formatCurrency(calculations.secondaryFee)}</div>
                     </div>

                     <Separator className="my-2 bg-slate-200"/>
                     <div className="grid grid-cols-2 gap-2 text-sm font-bold">
                        <div className="text-slate-900">Total Base Fee</div>
                        <div className="text-right font-mono text-primary">{formatCurrency(calculations.totalBaseFee)}</div>
                     </div>
                  </div>

                  {/* Adjustments Block */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                       <p className="text-slate-500">Complexity</p>
                       <p className="text-slate-500">Total Discount Applied</p>
                    </div>
                    <div className="space-y-1 text-right">
                       <p className="font-mono">{complexity}</p>
                       <p className="font-mono text-red-600">
                         ({formatCurrency(calculations.discountAmount)}) 
                         <span className="text-xs ml-1">-{formatPercent(calculations.effectiveDiscountPercent / 100)}</span>
                       </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stage Breakdown Table */}
              <div className="mb-8">
                <h3 className="font-bold text-slate-900 text-lg mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  Stage Breakdown
                </h3>
                <div className="w-full overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b border-slate-200 hover:bg-muted/50">
                        <TableHead className="w-[40%] font-bold text-slate-900">Stage</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 no-print">Perc.</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 no-print">Gross</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 no-print">Disc.</TableHead>
                        <TableHead className="text-right font-bold text-slate-900">Net Fee</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {calculations.stageBreakdown.map((stage) => (
                        <TableRow 
                          key={stage.id} 
                          className={`border-b border-slate-100 last:border-0 ${!stage.isSelected ? 'opacity-50' : ''}`}
                        >
                          <TableCell className="font-medium text-slate-900 py-4">
                            {stage.name}
                            <div className="text-[10px] text-slate-500 font-normal">{stage.description}</div>
                          </TableCell>
                          <TableCell className="text-right text-slate-600 no-print">{stage.percentage}%</TableCell>
                          <TableCell className="text-right text-slate-600 no-print">{formatCurrency(stage.baseValue)}</TableCell>
                          <TableCell className="text-right text-red-500 text-xs no-print">
                            {stage.discountPercent > 0 ? `-${stage.discountPercent}%` : '-'}
                          </TableCell>
                          <TableCell className="text-right font-bold text-slate-900">{formatCurrency(stage.value)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter className="bg-primary/5 border-t-2 border-primary">
                      <TableRow className="no-print">
                        <TableCell colSpan={4} className="text-right font-bold text-primary">Total Net Fee (Excl. VAT)</TableCell>
                        <TableCell className="text-right font-bold font-mono text-lg text-primary">{formatCurrency(calculations.finalFee)}</TableCell>
                      </TableRow>
                      <TableRow className="hidden print:table-row">
                        <TableCell className="text-right font-bold text-primary">Total Net Fee (Excl. VAT)</TableCell>
                        <TableCell className="text-right font-bold font-mono text-lg text-primary">{formatCurrency(calculations.finalFee)}</TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>
              </div>
              
              <div className="hidden print:block mt-12 space-y-8">
                {/* Terms & Conditions */}
                <div>
                  <h3 className="font-bold text-slate-900 text-lg mb-3 border-b border-slate-200 pb-2">Terms & Conditions</h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                    <li>Fees are calculated in accordance with SACAP Board Notice 672 of 2024 for the selected work stages.</li>
                    <li>Payment terms: All Invoices are payable within 14 days of issue.</li>
                    <li>Design changes: Client-initiated design changes requested after Stage 3 approval and formal sign-off may incur additional fees.</li>
                    <li>Municipal Submission Requirement: All professional fees up to and including Stage 4.1 must be paid in full prior to submission of plans to the Municipality for approval.</li>
                    <li>Intellectual property: All designs, drawings, and documentation remain the intellectual property of the Archimara Consulting CC.</li>
                    <li>Validity: This proposal is valid for 30 days from the date of issue.</li>
                    <li>Agreement: A Client–Architect Agreement will be prepared for signature upon acceptance of this proposal.</li>
                  </ul>
                </div>

                {/* Exclusions */}
                <div>
                  <h3 className="font-bold text-slate-900 text-lg mb-3 border-b border-slate-200 pb-2">Exclusions</h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                    <li>Engineering, and other consultant and specialist fees.</li>
                    <li>Local Authority application fees & reimbursable expenses.</li>
                    <li>Travel beyond a 50 km radius from Archimara Offices.</li>
                  </ul>
                </div>

                {/* Acceptance Section */}
                <div className="break-inside-avoid pt-4">
                  <h3 className="font-bold text-slate-900 text-lg mb-4 border-b border-slate-200 pb-2 uppercase tracking-widest">Proposal Acceptance</h3>
                  
                  <div className="flex items-start gap-3 mb-6">
                    <div className="mt-0.5 h-5 w-5 border-2 border-slate-300 rounded flex items-center justify-center shrink-0"></div>
                    <p className="text-sm text-slate-700 font-medium">I / We accept this proposal and agree to the terms and conditions stated above.</p>
                  </div>

                  <p className="text-xs text-slate-500 mb-6 italic">A formal Client-Architect Agreement will be provided for signature.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-700 min-w-[100px]">Client Name:</span>
                        <div className="flex-grow border-b border-slate-300 h-4"></div>
                      </div>
                    </div>

                     <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-700 min-w-[100px]">Signature:</span>
                        <div className="flex-grow border-b border-slate-300 h-4"></div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-700 min-w-[100px]">ID / Reg No:</span>
                        <div className="flex-grow border-b border-slate-300 h-4"></div>
                      </div>
                    </div>

                     <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-700 min-w-[100px]">Company:</span>
                        <div className="flex-grow border-b border-slate-300 h-4"></div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-700 min-w-[100px]">Date:</span>
                        <div className="flex-grow border-b border-slate-300 h-4"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Print Footer */}
              <div className="mt-12 pt-8 flex justify-between items-center text-xs text-slate-400 print-footer">
                <p>Generated by Arch Imara Fee Architect</p>
                <p>SACAP 2024/2025 Tariff</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex justify-end gap-3 no-print">
            <Button 
              variant="outline"
              onClick={() => {
                toast({
                  title: "Opening email draft...",
                  description: "Please attach the downloaded PDF manually to your email.",
                  duration: 5000,
                });
                
                const subject = encodeURIComponent(`Fee Proposal - ${projectName || 'New Project'}`);
                const body = encodeURIComponent(`Please find attached the fee proposal for ${projectName || 'the project'}.\n\nRegards,`);
                window.location.href = `mailto:?subject=${subject}&body=${body}`;
              }} 
              className="border-slate-900 text-slate-900 hover:bg-slate-50"
            >
              <Mail className="mr-2 h-4 w-4" /> Email Proposal
            </Button>
            <Button 
              onClick={() => window.print()} 
              className="bg-slate-900 text-white hover:bg-slate-900/90"
            >
              <Download className="mr-2 h-4 w-4" /> Download PDF Proposal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}