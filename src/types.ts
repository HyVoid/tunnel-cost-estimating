export type ActiveTab =
  | '01_project_inputs'
  | '02_eng_assumptions'
  | '03_rate_database'
  | '04_db_calc_engine'
  | '05_material_boq'
  | '06_equip_labour'
  | '07_cost_summary'
  | '08_scenario_analysis'
  | '09_dashboard';

export type RockClassId = 'I' | 'II' | 'III' | 'IV' | 'V';

export const ROCK_CLASSES: RockClassId[] = ['I', 'II', 'III', 'IV', 'V'];

export type ExcavationMethod = 'Full Face' | 'Heading & Bench';
export type ExplosiveMode = 'By Powder Factor' | 'By Charge per Hole';
export type MaterialCategory = 'Blasting' | 'Drilling' | 'Support' | 'Concrete';
export type EquipmentCostDriver = 'Cycle-Driven' | 'Duration-Driven';
export type OwnershipType = 'Owned' | 'Rented';
export type EquipmentRateUnit = 'hr' | 'day' | 'month';
export type PayBasis = 'Hourly' | 'Daily' | 'Monthly';
export type SiteOpUnit = 'Per Month' | 'Per Day' | 'Per m';
export type CycleActivityDriver =
  | 'drilling'
  | 'charging'
  | 'mucking'
  | 'support'
  | 'full_cycle'
  | 'duration';

export type BOQDriverKey =
  | 'explosives'
  | 'detonators'
  | 'drill_bits'
  | 'drill_rods'
  | 'shotcrete'
  | 'rock_bolts'
  | 'wire_mesh'
  | 'steel_arches'
  | 'lining_concrete'
  | 'manual';

// Sheet 01: 01_Project_Inputs
export interface ProjectInputs {
  projectName: string;
  projectCode: string;
  currencyCode: string;
  baseDate: string;
  sectionArea: number; // m²
  linedPerimeter: number; // m
  excavationMethod: ExcavationMethod;
  segmentLengths: Record<RockClassId, number>; // L1..L5 in m
  hoursPerShift: number;
  shiftsPerDay: number;
  workingDaysPerMonth: number;
  equipmentUtilization: number; // e.g., 0.85
  overheadRate: number; // e.g., 0.12
  contingencyRate: number; // e.g., 0.08
  profitMarginRate: number; // e.g., 0.15
}

// Sheet 02: 02_Eng_Assumptions (per Rock Class I-V)
export interface RockClassAssumption {
  rockClass: RockClassId;
  label: string;
  // Drill & Blast
  holeDepth: number; // m
  pullLength: number; // m/round
  holesPerRound: number;
  explosiveMode: ExplosiveMode;
  powderFactor: number; // kg/m³
  chargePerHole: number; // kg/hole
  detonatorsPerHole: number; // e.g., 1.03
  bitLifeMeters: number; // m/bit
  rodLifeMeters: number; // m/rod
  // Volume Factors
  overbreakRate: number; // e.g., 0.08
  swellFactor: number; // e.g., 1.55
  // Support Assumptions
  shotcreteThickness: number; // m
  reboundLossRate: number; // e.g., 0.18
  rockBoltLength: number; // m
  boltsPerRing: number; // No./ring
  boltLongSpacing: number; // m (0 = none)
  meshCoverageRate: number; // 0..1
  meshLapAllowance: number; // e.g., 0.15
  steelArchWeightPerSet: number; // kg/set
  steelArchSpacing: number; // m (0 = none)
  secondaryLiningThickness: number; // m (0 = excluded)
  // Cycle Time Breakdown (hours/cycle)
  timeMarkingPositioning: number;
  timeDrilling: number;
  timeChargingBlasting: number;
  timeVentilation: number;
  timeScalingMucking: number;
  timeSupportInstall: number;
  unforeseenDelayRate: number; // e.g., 0.10
}

// Sheet 03: 03_Rate_Database (4 structured tables)
export interface MaterialRateItem {
  itemCode: string;
  category: MaterialCategory;
  materialName: string;
  unit: string;
  unitRate: number;
  wastageRate: number;
  supplierRef: string;
  lastUpdated: string;
  boqDriverKey: BOQDriverKey;
  manualQty?: number;
}

export interface EquipmentRateItem {
  equipCode: string;
  equipmentName: string;
  costDriver: EquipmentCostDriver;
  ownershipType: OwnershipType;
  rateUnit: EquipmentRateUnit;
  baseRate: number;
  fuelPowerRate: number;
  maintRate: number;
}

export interface LabourRateItem {
  roleCode: string;
  roleTitle: string;
  payBasis: PayBasis;
  baseRate: number;
  burdenRate: number;
}

export interface SiteOperatingRateItem {
  opCode: string;
  item: string;
  unit: SiteOpUnit;
  unitRate: number;
}

export interface RateDatabase {
  materials: MaterialRateItem[];
  equipment: EquipmentRateItem[];
  labour: LabourRateItem[];
  siteOperating: SiteOperatingRateItem[];
}

// Sheet 06: Equipment & Labour Schedule configurations
export interface EquipmentScheduleItem {
  equipCode: string;
  fleetQty: number;
  cycleActivity: CycleActivityDriver;
  dailyRunHours: number;
}

export interface LabourScheduleItem {
  roleCode: string;
  crewPerShift: number;
}

export interface ResourceSchedule {
  equipment: EquipmentScheduleItem[];
  labour: LabourScheduleItem[];
}

// Sheet 08: Scenario Modifiers
export interface ScenarioPreset {
  id: 'adverse' | 'high_efficiency';
  name: string;
  subtitle: string;
  pullLengthMultiplier: number; // e.g., 0.80 or 1.15
  cycleTimeMultiplier: number; // e.g., 1.25 or 0.85
  overbreakDelta: number; // e.g., +0.05 or -0.02
  supportMultiplier: number; // e.g., 1.25 or 0.90
  materialPriceMultiplier: number; // e.g., 1.10 or 0.95
}

export interface TunnelProjectState {
  version: string;
  lastSaved: string;
  projectInputs: ProjectInputs;
  engAssumptions: Record<RockClassId, RockClassAssumption>;
  rateDatabase: RateDatabase;
  resourceSchedule: ResourceSchedule;
  scenarios: {
    adverse: ScenarioPreset;
    highEfficiency: ScenarioPreset;
  };
}

// Computed outputs (Sheet 04: 04_DB_Calc_Engine)
export interface SegmentEngineResult {
  rockClass: RockClassId;
  segmentLength: number;
  theoreticalVolume: number;
  actualExcavationVolume: number;
  looseMuckVolume: number;
  blastCycles: number;
  holeUtilizationRate: number; // L_pull / H_depth
  totalDrillingMeters: number;
  drillBitsQty: number;
  drillRodsQty: number;
  explosiveQtyKg: number;
  impliedPowderFactor: number;
  detonatorsQty: number;
  shotcreteVolume: number;
  rockBoltsQty: number;
  rockBoltsTotalLength: number;
  wireMeshArea: number;
  steelArchSets: number;
  steelArchWeightTon: number;
  secondaryLiningVolume: number;
  baseCycleTimeHours: number;
  totalCycleTimeHours: number;
  totalSegmentHours: number;
  estimatedWorkingDays: number;
  expectedAdvanceRateMPerDay: number;
  // Activity hour sums for cycle-driven equipment
  drillingHoursTotal: number;
  chargingHoursTotal: number;
  muckingHoursTotal: number;
  supportHoursTotal: number;
}

export interface ComputedEngine {
  totalLength: number;
  effectiveHoursPerDay: number;
  segments: Record<RockClassId, SegmentEngineResult>;
  totals: {
    theoreticalVolume: number;
    actualExcavationVolume: number;
    looseMuckVolume: number;
    blastCycles: number;
    weightedOverbreakRate: number;
    totalDrillingMeters: number;
    drillBitsQty: number;
    drillRodsQty: number;
    explosiveQtyKg: number;
    avgPowderFactor: number;
    detonatorsQty: number;
    shotcreteVolume: number;
    rockBoltsQty: number;
    rockBoltsTotalLength: number;
    wireMeshArea: number;
    steelArchSets: number;
    steelArchWeightTon: number;
    secondaryLiningVolume: number;
    totalWorkingHours: number;
    totalWorkingDays: number;
    totalEstimatedMonths: number;
    avgAdvanceRateMPerDay: number;
    weightedAvgCycleTimeHours: number;
    drillingHoursTotal: number;
    chargingHoursTotal: number;
    muckingHoursTotal: number;
    supportHoursTotal: number;
  };
}

// Sheet 05: Computed BOQ row
export interface ComputedBOQRow {
  itemCode: string;
  category: MaterialCategory;
  description: string;
  unit: string;
  netQuantity: number;
  wastageRate: number;
  procurementQty: number;
  unitRate: number;
  totalAmount: number;
  costPerMeter: number;
  sharePercent: number;
  missingRate: boolean;
}

export interface ComputedBOQ {
  rows: ComputedBOQRow[];
  totalMaterialCost: number;
  blastingDrillingCost: number;
  supportConcreteCost: number;
  categoryTotals: Record<MaterialCategory, number>;
}

// Sheet 06: Computed Equipment & Labour
export interface ComputedEquipmentRow {
  equipCode: string;
  equipmentName: string;
  costDriver: EquipmentCostDriver;
  ownershipType: OwnershipType;
  rateUnit: EquipmentRateUnit;
  fleetQty: number;
  cycleActivity: CycleActivityDriver;
  dailyRunHours: number;
  requiredUnits: number;
  allInRate: number;
  totalCost: number;
  missingRate: boolean;
}

export interface ComputedLabourRow {
  roleCode: string;
  roleTitle: string;
  crewPerShift: number;
  shiftsPerDay: number;
  totalHeadcount: number;
  payBasis: PayBasis;
  durationUnits: number;
  durationUnitLabel: string;
  loadedRate: number;
  totalCost: number;
  missingRate: boolean;
}

export interface ComputedEquipLabour {
  equipmentRows: ComputedEquipmentRow[];
  labourRows: ComputedLabourRow[];
  cycleEquipmentCost: number;
  durationEquipmentCost: number;
  totalEquipmentCost: number;
  totalLabourCost: number;
  totalHeadcount: number;
  totalEquipmentHours: number;
}

// Sheet 07: Cost Summary
export interface ComputedSiteOpRow {
  opCode: string;
  item: string;
  unit: SiteOpUnit;
  quantity: number;
  unitRate: number;
  totalCost: number;
}

export interface ComputedCostSummary {
  blastingDrillingCost: number;
  supportConcreteCost: number;
  totalMaterialCost: number;
  labourCost: number;
  equipmentCost: number;
  directCostSubtotal: number;
  siteOperatingRows: ComputedSiteOpRow[];
  siteOperatingCost: number;
  totalConstructionCost: number;
  overheadCost: number;
  contingencyCost: number;
  profitMarginCost: number;
  totalProjectPrice: number;
  costPerMeter: number;
  costPerCubicMeter: number;
  reconciliationDiff: number;
  shares: {
    material: number;
    labour: number;
    equipment: number;
    siteOperating: number;
    commercial: number;
  };
  topCostDrivers: {
    name: string;
    group: string;
    amount: number;
    shareOfTotal: number;
  }[];
}

// Model Health Checks
export interface HealthCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'error';
  detail: string;
}

// Sheet 08: Scenario & Sensitivity results
export interface ScenarioComparisonResult {
  id: string;
  name: string;
  subtitle: string;
  durationMonths: number;
  totalProjectPrice: number;
  costPerMeter: number;
  costPerCubicMeter: number;
  explosiveQtyKg: number;
  shotcreteVolume: number;
  priceDeltaVsBase: number;
  priceDeltaPct: number;
  durationDeltaMonths: number;
}

export interface SensitivityMatrix {
  rowLabel: string;
  colLabel: string;
  rowHeaders: { label: string; value: number }[];
  colHeaders: { label: string; value: number }[];
  cells: number[][];
  baseRowIdx: number;
  baseColIdx: number;
}
