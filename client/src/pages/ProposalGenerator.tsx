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
import { Calculator, Building2, Briefcase, Download, RotateCcw, DollarSign, Percent } from "lucide-react";
import logoImage from "@assets/Archimara A4 Splash_1763669362793.png";

export default function ProposalGenerator() {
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
  const [estArea, setEstArea] = useState<number>(200);
  const [estRate, setEstRate] = useState<number>(9300);
  const [estOpen, setEstOpen] = useState(false);
  
  const [appliedEstimation, setAppliedEstimation] = useState<{area: number, rate: number, category: string} | null>(null);

  const AECOM_RATES = [
    { label: 'RDP / Very Low Cost', value: 3200 },
    { label: 'Low Cost', value: 5500 },
    { label: 'Economic', value: 7400 },
    { label: 'Standard', value: 9300 },
    { label: 'Middle Class', value: 11200 },
    { label: 'Luxury', value: 15600 },
    { label: 'Exclusive', value: 25000 },
  ];

  const getAecomCategory = (rate: number) => {
    const closest = AECOM_RATES.reduce((prev, curr) => 
      Math.abs(curr.value - rate) < Math.abs(prev.value - rate) ? curr : prev
    );
    const isExact = Math.abs(closest.value - rate) < 100;
    return `${closest.label} ${!isExact ? '(approx)' : ''}`;
  };

  const estTotal = estArea * estRate;

  const applyEstimation = () => {
    setProjectValue(estTotal.toFixed(2));
    setAppliedEstimation({
      area: estArea,
      rate: estRate,
      category: getAecomCategory(estRate)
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
    
    // NO - In the new table structure, complexity is already baked into the tables.
    // So we DO NOT apply a separate complexity factor multiplier.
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
      complexityFactor: 1.0 // Complexity is intrinsic to the table selection now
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
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Construction Cost Estimator</DialogTitle>
                        <DialogDescription>
                          Calculate estimated project value based on area and construction rate (AECOM 2024/25).
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="grid gap-6 py-4">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label htmlFor="est-area">House Area (m²)</Label>
                            <span className="text-sm font-mono font-bold">{estArea} m²</span>
                          </div>
                          <Input
                            id="est-area"
                            type="number"
                            value={estArea}
                            onChange={(e) => setEstArea(Number(e.target.value))}
                            className="font-mono"
                          />
                        </div>

                        <div className="space-y-4">
                           <div className="space-y-2">
                             <div className="flex justify-between">
                               <Label htmlFor="est-rate">Construction Rate (R/m²)</Label>
                               <span className="text-sm font-mono font-bold">R {estRate.toLocaleString()}</span>
                             </div>
                             <Slider
                                value={[estRate]}
                                onValueChange={(v) => setEstRate(v[0])}
                                min={4500}
                                max={25000}
                                step={100}
                                className="py-2"
                              />
                           </div>
                           
                           <div className="flex items-center gap-2">
                             <Label htmlFor="est-rate-manual" className="text-xs text-muted-foreground w-24 shrink-0">Manual Rate:</Label>
                             <Input
                                id="est-rate-manual"
                                type="number"
                                value={estRate}
                                onChange={(e) => setEstRate(Number(e.target.value))}
                                className="h-8 font-mono text-xs"
                              />
                           </div>

                           <div className="bg-muted/50 p-3 rounded text-xs text-center">
                             <span className="text-muted-foreground">Category: </span>
                             <span className="font-bold text-primary">{getAecomCategory(estRate)}</span>
                           </div>
                        </div>

                        <Separator />

                        <div className="flex justify-between items-center">
                          <Label className="text-base">Total Estimated Cost</Label>
                          <span className="text-xl font-bold font-mono text-primary">
                            {formatCurrency(estTotal)}
                          </span>
                        </div>
                      </div>

                      <DialogFooter>
                        <Button variant="outline" onClick={() => setEstOpen(false)}>Cancel</Button>
                        <Button onClick={applyEstimation}>Apply to Project</Button>
                      </DialogFooter>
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
                          <div className="text-slate-500">House Area</div>
                          <div className="text-right font-mono">{appliedEstimation.area} m²</div>
                       </div>
                       <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                          <div className="text-slate-500">Rate per m²</div>
                          <div className="text-right font-mono">{formatCurrency(appliedEstimation.rate)}</div>
                       </div>
                       <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                          <div className="text-slate-500">AECOM Category</div>
                          <div className="text-right font-medium text-slate-900">{appliedEstimation.category}</div>
                       </div>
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

              <div className="mb-8">
                <h3 className="font-bold text-slate-900 text-lg mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  Stage Breakdown
                </h3>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-slate-200">
                      <TableHead className="text-slate-900 font-bold w-[40%]">Stage</TableHead>
                      <TableHead className="text-right text-slate-900 font-bold print:hidden">Perc.</TableHead>
                      <TableHead className="text-right text-slate-900 font-bold print:hidden">Gross</TableHead>
                      <TableHead className="text-right text-slate-900 font-bold print:hidden">Disc.</TableHead>
                      <TableHead className="text-right text-slate-900 font-bold">Net Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {calculations.stageBreakdown.map((stage) => (
                      <TableRow key={stage.id} className={`border-slate-100 ${!stage.isSelected ? "opacity-40 grayscale" : ""}`}>
                        <TableCell className="font-medium">
                          {stage.name}
                          {!stage.isSelected && <span className="ml-2 text-xs text-red-500 font-normal">(Excluded)</span>}
                        </TableCell>
                        <TableCell className="text-right text-slate-500 font-mono print:hidden">{stage.percentage}%</TableCell>
                        <TableCell className="text-right text-slate-500 font-mono text-xs print:hidden">
                          {stage.isSelected ? formatCurrency(stage.baseValue) : "-"}
                        </TableCell>
                        <TableCell className="text-right text-red-500 font-mono text-xs print:hidden">
                           {stage.isSelected && stage.discountPercent > 0 ? `-${stage.discountPercent}%` : "-"}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium">
                          {stage.isSelected ? formatCurrency(stage.value) : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter className="bg-primary/5 border-t-2 border-primary">
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={4} className="font-bold text-base text-primary print:hidden">Total Professional Fee</TableCell>
                      {/* Adjust colSpan for print view since columns 2, 3 & 4 are hidden */}
                      <TableCell colSpan={1} className="hidden print:table-cell font-bold text-base text-primary">Total Professional Fee</TableCell>
                      <TableCell className="text-right font-bold text-base text-primary font-mono">
                        {formatCurrency(calculations.totalFee)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm text-slate-600">
                <p className="font-bold mb-1 text-slate-900">Note on Tariffs</p>
                <p>This fee proposal is calculated in accordance with the SACAP 2024/2025 Board Notice. 
                   Base Fee = Primary Fee + Secondary Fee.
                   Fees are determined using the <strong>{complexity} Complexity</strong> tariff table for <strong>{buildingType}</strong> buildings.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-white border-t border-slate-100 text-slate-400 p-6 text-xs flex justify-between items-center mt-auto">
              <p>Arch Imara Consulting CC</p>
              <p>Where Vision Finds Structure</p>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end gap-4">
            <Button variant="outline" className="gap-2 hover:bg-primary/5 hover:text-primary hover:border-primary/30" onClick={() => {
               setClientName(""); setProjectName(""); setProjectValue("2500000");
               setStageDiscounts({});
               setGlobalDiscount(0);
               setAppliedEstimation(null);
            }}>
              <RotateCcw size={16} /> Reset
            </Button>
            <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25" onClick={() => window.print()}>
              <Download size={16} /> Download PDF / Print
            </Button>
          </div>
        </div>

      </div>
      
      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-preview, .print-preview * {
            visibility: visible;
          }
          .print-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            box-shadow: none;
            border-radius: 0;
            min-height: 100vh;
          }
          /* Hide scrollbars and inputs in print */
        }
      `}</style>
    </div>
  );
}
