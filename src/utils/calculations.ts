import {
  TunnelProjectState,
  ROCK_CLASSES,
  RockClassId,
  SegmentEngineResult,
  ComputedEngine,
  ComputedBOQ,
  ComputedBOQRow,
  ComputedEquipLabour,
  ComputedEquipmentRow,
  ComputedLabourRow,
  ComputedCostSummary,
  ComputedSiteOpRow,
  HealthCheckItem,
  ScenarioPreset,
  ScenarioComparisonResult,
  SensitivityMatrix,
  MaterialCategory,
} from '../types';

export function computeEngineMetrics(state: TunnelProjectState): ComputedEngine {
  const { projectInputs, engAssumptions } = state;
  const area = Math.max(0, projectInputs.sectionArea || 0);
  const perimeter = Math.max(0, projectInputs.linedPerimeter || 0);
  const hoursPerDay = Math.max(0, (projectInputs.hoursPerShift || 0) * (projectInputs.shiftsPerDay || 0));
  const util = Math.max(0.01, Math.min(1, projectInputs.equipmentUtilization || 0.85));
  const effectiveHoursPerDay = hoursPerDay * util;
  const daysPerMonth = Math.max(1, projectInputs.workingDaysPerMonth || 26);

  const segments = {} as Record<RockClassId, SegmentEngineResult>;

  let totalLength = 0;
  let theoreticalVolume = 0;
  let actualExcavationVolume = 0;
  let looseMuckVolume = 0;
  let blastCycles = 0;
  let totalDrillingMeters = 0;
  let drillBitsQty = 0;
  let drillRodsQty = 0;
  let explosiveQtyKg = 0;
  let detonatorsQty = 0;
  let shotcreteVolume = 0;
  let rockBoltsQty = 0;
  let rockBoltsTotalLength = 0;
  let wireMeshArea = 0;
  let steelArchSets = 0;
  let steelArchWeightTon = 0;
  let secondaryLiningVolume = 0;
  let totalWorkingHours = 0;
  let totalWorkingDays = 0;
  let drillingHoursTotal = 0;
  let chargingHoursTotal = 0;
  let muckingHoursTotal = 0;
  let supportHoursTotal = 0;

  for (const rc of ROCK_CLASSES) {
    const segLen = Math.max(0, projectInputs.segmentLengths[rc] || 0);
    const a = engAssumptions[rc];

    const theoVol = area * segLen;
    const ob = Math.max(0, a.overbreakRate || 0);
    const actualVol = theoVol * (1 + ob);
    const swell = Math.max(1, a.swellFactor || 1.5);
    const looseVol = actualVol * swell;

    const pull = Math.max(0.01, a.pullLength || 0);
    const cycles = segLen > 0 ? Math.ceil(segLen / pull) : 0;
    const holeUtil = a.holeDepth > 0 ? a.pullLength / a.holeDepth : 0;

    const drillMeters = Math.max(0, a.holesPerRound) * Math.max(0, a.holeDepth) * cycles;
    const bits = a.bitLifeMeters > 0 && drillMeters > 0 ? Math.ceil(drillMeters / a.bitLifeMeters) : 0;
    const rods = a.rodLifeMeters > 0 && drillMeters > 0 ? Math.ceil(drillMeters / a.rodLifeMeters) : 0;

    const expKg =
      a.explosiveMode === 'By Powder Factor'
        ? actualVol * Math.max(0, a.powderFactor)
        : Math.max(0, a.holesPerRound) * Math.max(0, a.chargePerHole) * cycles;
    const impliedPF = actualVol > 0 ? expKg / actualVol : 0;

    const dets = cycles > 0 ? Math.ceil(Math.max(0, a.holesPerRound) * cycles * Math.max(0, a.detonatorsPerHole)) : 0;

    const shotVol =
      perimeter *
      Math.max(0, a.shotcreteThickness) *
      segLen *
      (1 + Math.max(0, a.reboundLossRate)) *
      (1 + ob);

    const boltsQty =
      segLen > 0 && a.boltLongSpacing > 0 && a.boltsPerRing > 0
        ? Math.round(a.boltsPerRing) * Math.ceil(segLen / a.boltLongSpacing)
        : 0;
    const boltsLen = boltsQty * Math.max(0, a.rockBoltLength);

    const meshArea =
      perimeter *
      segLen *
      Math.max(0, Math.min(1, a.meshCoverageRate)) *
      (1 + Math.max(0, a.meshLapAllowance));

    const archSets =
      segLen > 0 && a.steelArchSpacing > 0 && a.steelArchWeightPerSet > 0
        ? Math.ceil(segLen / a.steelArchSpacing)
        : 0;
    const archTon = (archSets * Math.max(0, a.steelArchWeightPerSet)) / 1000;

    const secLining = perimeter * Math.max(0, a.secondaryLiningThickness) * segLen;

    const baseCycleHr =
      Math.max(0, a.timeMarkingPositioning) +
      Math.max(0, a.timeDrilling) +
      Math.max(0, a.timeChargingBlasting) +
      Math.max(0, a.timeVentilation) +
      Math.max(0, a.timeScalingMucking) +
      Math.max(0, a.timeSupportInstall);

    const totalCycleHr = baseCycleHr * (1 + Math.max(0, a.unforeseenDelayRate));
    const segHours = cycles * totalCycleHr;
    const estDays = effectiveHoursPerDay > 0 ? segHours / effectiveHoursPerDay : 0;
    const advRate = estDays > 0 ? segLen / estDays : 0;

    const segDrillHr = Math.max(0, a.timeDrilling) * cycles;
    const segChargeHr = Math.max(0, a.timeChargingBlasting) * cycles;
    const segMuckHr = Math.max(0, a.timeScalingMucking) * cycles;
    const segSupportHr = Math.max(0, a.timeSupportInstall) * cycles;

    segments[rc] = {
      rockClass: rc,
      segmentLength: segLen,
      theoreticalVolume: theoVol,
      actualExcavationVolume: actualVol,
      looseMuckVolume: looseVol,
      blastCycles: cycles,
      holeUtilizationRate: holeUtil,
      totalDrillingMeters: drillMeters,
      drillBitsQty: bits,
      drillRodsQty: rods,
      explosiveQtyKg: expKg,
      impliedPowderFactor: impliedPF,
      detonatorsQty: dets,
      shotcreteVolume: shotVol,
      rockBoltsQty: boltsQty,
      rockBoltsTotalLength: boltsLen,
      wireMeshArea: meshArea,
      steelArchSets: archSets,
      steelArchWeightTon: archTon,
      secondaryLiningVolume: secLining,
      baseCycleTimeHours: baseCycleHr,
      totalCycleTimeHours: totalCycleHr,
      totalSegmentHours: segHours,
      estimatedWorkingDays: estDays,
      expectedAdvanceRateMPerDay: advRate,
      drillingHoursTotal: segDrillHr,
      chargingHoursTotal: segChargeHr,
      muckingHoursTotal: segMuckHr,
      supportHoursTotal: segSupportHr,
    };

    totalLength += segLen;
    theoreticalVolume += theoVol;
    actualExcavationVolume += actualVol;
    looseMuckVolume += looseVol;
    blastCycles += cycles;
    totalDrillingMeters += drillMeters;
    drillBitsQty += bits;
    drillRodsQty += rods;
    explosiveQtyKg += expKg;
    detonatorsQty += dets;
    shotcreteVolume += shotVol;
    rockBoltsQty += boltsQty;
    rockBoltsTotalLength += boltsLen;
    wireMeshArea += meshArea;
    steelArchSets += archSets;
    steelArchWeightTon += archTon;
    secondaryLiningVolume += secLining;
    totalWorkingHours += segHours;
    totalWorkingDays += estDays;
    drillingHoursTotal += segDrillHr;
    chargingHoursTotal += segChargeHr;
    muckingHoursTotal += segMuckHr;
    supportHoursTotal += segSupportHr;
  }

  const totalEstimatedMonths = totalWorkingDays / daysPerMonth;
  const avgAdvanceRateMPerDay = totalWorkingDays > 0 ? totalLength / totalWorkingDays : 0;
  const weightedOverbreakRate =
    theoreticalVolume > 0 ? actualExcavationVolume / theoreticalVolume - 1 : 0;
  const avgPowderFactor = actualExcavationVolume > 0 ? explosiveQtyKg / actualExcavationVolume : 0;
  const weightedAvgCycleTimeHours = blastCycles > 0 ? totalWorkingHours / blastCycles : 0;

  return {
    totalLength,
    effectiveHoursPerDay,
    segments,
    totals: {
      theoreticalVolume,
      actualExcavationVolume,
      looseMuckVolume,
      blastCycles,
      weightedOverbreakRate,
      totalDrillingMeters,
      drillBitsQty,
      drillRodsQty,
      explosiveQtyKg,
      avgPowderFactor,
      detonatorsQty,
      shotcreteVolume,
      rockBoltsQty,
      rockBoltsTotalLength,
      wireMeshArea,
      steelArchSets,
      steelArchWeightTon,
      secondaryLiningVolume,
      totalWorkingHours,
      totalWorkingDays,
      totalEstimatedMonths,
      avgAdvanceRateMPerDay,
      weightedAvgCycleTimeHours,
      drillingHoursTotal,
      chargingHoursTotal,
      muckingHoursTotal,
      supportHoursTotal,
    },
  };
}

export function computeMaterialBOQ(
  state: TunnelProjectState,
  engine: ComputedEngine
): ComputedBOQ {
  const t = engine.totals;

  const getDriverQty = (driverKey: string, manualQty?: number): number => {
    switch (driverKey) {
      case 'explosives':
        return t.explosiveQtyKg;
      case 'detonators':
        return t.detonatorsQty;
      case 'drill_bits':
        return t.drillBitsQty;
      case 'drill_rods':
        return t.drillRodsQty;
      case 'shotcrete':
        return t.shotcreteVolume;
      case 'rock_bolts':
        return t.rockBoltsQty;
      case 'wire_mesh':
        return t.wireMeshArea;
      case 'steel_arches':
        return t.steelArchWeightTon;
      case 'lining_concrete':
        return t.secondaryLiningVolume;
      default:
        return Math.max(0, manualQty || 0);
    }
  };

  const preliminaryRows = state.rateDatabase.materials.map((mat) => {
    const netQuantity = getDriverQty(mat.boqDriverKey, mat.manualQty);
    const wastage = Math.max(0, mat.wastageRate || 0);
    const procurementQty = netQuantity > 0 ? Math.ceil(netQuantity * (1 + wastage)) : 0;
    const unitRate = Math.max(0, mat.unitRate || 0);
    const totalAmount = procurementQty * unitRate;
    const costPerMeter = engine.totalLength > 0 ? totalAmount / engine.totalLength : 0;

    return {
      itemCode: mat.itemCode,
      category: mat.category,
      description: mat.materialName,
      unit: mat.unit,
      netQuantity,
      wastageRate: wastage,
      procurementQty,
      unitRate,
      totalAmount,
      costPerMeter,
      sharePercent: 0,
      missingRate: netQuantity > 0 && unitRate <= 0,
    };
  });

  const totalMaterialCost = preliminaryRows.reduce((sum, r) => sum + r.totalAmount, 0);

  const categoryTotals: Record<MaterialCategory, number> = {
    Blasting: 0,
    Drilling: 0,
    Support: 0,
    Concrete: 0,
  };

  const rows: ComputedBOQRow[] = preliminaryRows.map((r) => {
    categoryTotals[r.category] = (categoryTotals[r.category] || 0) + r.totalAmount;
    return {
      ...r,
      sharePercent: totalMaterialCost > 0 ? (r.totalAmount / totalMaterialCost) * 100 : 0,
    };
  });

  const blastingDrillingCost = categoryTotals.Blasting + categoryTotals.Drilling;
  const supportConcreteCost = categoryTotals.Support + categoryTotals.Concrete;

  return {
    rows,
    totalMaterialCost,
    blastingDrillingCost,
    supportConcreteCost,
    categoryTotals,
  };
}

export function computeEquipLabour(
  state: TunnelProjectState,
  engine: ComputedEngine
): ComputedEquipLabour {
  const equipMap = new Map(state.rateDatabase.equipment.map((e) => [e.equipCode, e]));
  const labourMap = new Map(state.rateDatabase.labour.map((l) => [l.roleCode, l]));
  const daysPerMonth = Math.max(1, state.projectInputs.workingDaysPerMonth || 26);
  const hoursPerShift = Math.max(1, state.projectInputs.hoursPerShift || 10);
  const shiftsPerDay = Math.max(1, state.projectInputs.shiftsPerDay || 2);

  let cycleEquipmentCost = 0;
  let durationEquipmentCost = 0;
  let totalEquipmentHours = 0;

  const equipmentRows: ComputedEquipmentRow[] = state.resourceSchedule.equipment.map((sched) => {
    const rate = equipMap.get(sched.equipCode);
    const allInRate = rate
      ? Math.max(0, rate.baseRate) + Math.max(0, rate.fuelPowerRate) + Math.max(0, rate.maintRate)
      : 0;
    const fleetQty = Math.max(0, sched.fleetQty || 0);

    let requiredUnits = 0;
    const costDriver = rate?.costDriver || 'Cycle-Driven';
    const rateUnit = rate?.rateUnit || 'hr';

    if (costDriver === 'Cycle-Driven') {
      let activityHours = 0;
      switch (sched.cycleActivity) {
        case 'drilling':
          activityHours = engine.totals.drillingHoursTotal;
          break;
        case 'charging':
          activityHours = engine.totals.chargingHoursTotal;
          break;
        case 'mucking':
          activityHours = engine.totals.muckingHoursTotal;
          break;
        case 'support':
          activityHours = engine.totals.supportHoursTotal;
          break;
        case 'full_cycle':
          activityHours = engine.totals.totalWorkingHours;
          break;
        default:
          activityHours = engine.totals.totalWorkingHours;
          break;
      }
      const totalHr = activityHours * fleetQty;
      totalEquipmentHours += totalHr;
      if (rateUnit === 'hr') {
        requiredUnits = totalHr;
      } else if (rateUnit === 'day') {
        requiredUnits = engine.effectiveHoursPerDay > 0 ? totalHr / engine.effectiveHoursPerDay : 0;
      } else {
        requiredUnits =
          engine.effectiveHoursPerDay > 0
            ? totalHr / (engine.effectiveHoursPerDay * daysPerMonth)
            : 0;
      }
    } else {
      // Duration-Driven
      if (rateUnit === 'month') {
        requiredUnits = engine.totals.totalEstimatedMonths * fleetQty;
        totalEquipmentHours +=
          engine.totals.totalWorkingDays * Math.max(0, sched.dailyRunHours || 16) * fleetQty;
      } else if (rateUnit === 'day') {
        requiredUnits = engine.totals.totalWorkingDays * fleetQty;
        totalEquipmentHours +=
          engine.totals.totalWorkingDays * Math.max(0, sched.dailyRunHours || 16) * fleetQty;
      } else {
        requiredUnits =
          engine.totals.totalWorkingDays * Math.max(0, sched.dailyRunHours || 16) * fleetQty;
        totalEquipmentHours += requiredUnits;
      }
    }

    const totalCost = requiredUnits * allInRate;
    if (costDriver === 'Cycle-Driven') {
      cycleEquipmentCost += totalCost;
    } else {
      durationEquipmentCost += totalCost;
    }

    return {
      equipCode: sched.equipCode,
      equipmentName: rate?.equipmentName || `Unmapped (${sched.equipCode})`,
      costDriver,
      ownershipType: rate?.ownershipType || 'Rented',
      rateUnit,
      fleetQty,
      cycleActivity: sched.cycleActivity,
      dailyRunHours: sched.dailyRunHours,
      requiredUnits,
      allInRate,
      totalCost,
      missingRate: fleetQty > 0 && (!rate || allInRate <= 0),
    };
  });

  let totalLabourCost = 0;
  let totalHeadcount = 0;

  const labourRows: ComputedLabourRow[] = state.resourceSchedule.labour.map((sched) => {
    const rate = labourMap.get(sched.roleCode);
    const loadedRate = rate ? Math.max(0, rate.baseRate) * (1 + Math.max(0, rate.burdenRate)) : 0;
    const crewPerShift = Math.max(0, sched.crewPerShift || 0);
    const headcount = crewPerShift * shiftsPerDay;
    const payBasis = rate?.payBasis || 'Hourly';

    let durationUnits = 0;
    let durationUnitLabel = 'hrs / person';
    if (payBasis === 'Hourly') {
      durationUnits = engine.totals.totalWorkingDays * hoursPerShift;
      durationUnitLabel = 'hrs / person';
    } else if (payBasis === 'Daily') {
      durationUnits = engine.totals.totalWorkingDays;
      durationUnitLabel = 'days / person';
    } else {
      durationUnits = engine.totals.totalEstimatedMonths;
      durationUnitLabel = 'months / person';
    }

    const totalCost = headcount * durationUnits * loadedRate;
    totalLabourCost += totalCost;
    totalHeadcount += headcount;

    return {
      roleCode: sched.roleCode,
      roleTitle: rate?.roleTitle || `Unmapped (${sched.roleCode})`,
      crewPerShift,
      shiftsPerDay,
      totalHeadcount: headcount,
      payBasis,
      durationUnits,
      durationUnitLabel,
      loadedRate,
      totalCost,
      missingRate: crewPerShift > 0 && (!rate || loadedRate <= 0),
    };
  });

  return {
    equipmentRows,
    labourRows,
    cycleEquipmentCost,
    durationEquipmentCost,
    totalEquipmentCost: cycleEquipmentCost + durationEquipmentCost,
    totalLabourCost,
    totalHeadcount,
    totalEquipmentHours,
  };
}

export function computeCostSummary(
  state: TunnelProjectState,
  engine: ComputedEngine,
  boq: ComputedBOQ,
  equipLabour: ComputedEquipLabour
): ComputedCostSummary {
  const { projectInputs } = state;

  const blastingDrillingCost = boq.blastingDrillingCost;
  const supportConcreteCost = boq.supportConcreteCost;
  const totalMaterialCost = boq.totalMaterialCost;
  const labourCost = equipLabour.totalLabourCost;
  const equipmentCost = equipLabour.totalEquipmentCost;

  const directCostSubtotal =
    blastingDrillingCost + supportConcreteCost + labourCost + equipmentCost;

  const siteOperatingRows: ComputedSiteOpRow[] = state.rateDatabase.siteOperating.map((op) => {
    let quantity = 0;
    if (op.unit === 'Per Month') {
      quantity = engine.totals.totalEstimatedMonths;
    } else if (op.unit === 'Per Day') {
      quantity = engine.totals.totalWorkingDays;
    } else {
      quantity = engine.totalLength;
    }
    const unitRate = Math.max(0, op.unitRate || 0);
    return {
      opCode: op.opCode,
      item: op.item,
      unit: op.unit,
      quantity,
      unitRate,
      totalCost: quantity * unitRate,
    };
  });

  const siteOperatingCost = siteOperatingRows.reduce((s, r) => s + r.totalCost, 0);
  const totalConstructionCost = directCostSubtotal + siteOperatingCost;

  const overheadCost = totalConstructionCost * Math.max(0, projectInputs.overheadRate || 0);
  const contingencyCost = totalConstructionCost * Math.max(0, projectInputs.contingencyRate || 0);
  const profitMarginCost =
    (totalConstructionCost + overheadCost + contingencyCost) *
    Math.max(0, projectInputs.profitMarginRate || 0);

  const totalProjectPrice =
    totalConstructionCost + overheadCost + contingencyCost + profitMarginCost;

  const costPerMeter = engine.totalLength > 0 ? totalProjectPrice / engine.totalLength : 0;
  const costPerCubicMeter =
    engine.totals.actualExcavationVolume > 0
      ? totalProjectPrice / engine.totals.actualExcavationVolume
      : 0;

  const reconciliationDiff = Math.abs(
    totalMaterialCost + equipmentCost + labourCost - directCostSubtotal
  );

  const safeDiv = (num: number) => (totalProjectPrice > 0 ? (num / totalProjectPrice) * 100 : 0);

  // Top 5 individual cost drivers across materials, equipment, labour, site ops
  const allDrivers: { name: string; group: string; amount: number }[] = [
    ...boq.rows.map((r) => ({ name: r.description, group: 'Material', amount: r.totalAmount })),
    ...equipLabour.equipmentRows.map((e) => ({
      name: e.equipmentName,
      group: 'Equipment',
      amount: e.totalCost,
    })),
    ...equipLabour.labourRows.map((l) => ({
      name: l.roleTitle,
      group: 'Labour',
      amount: l.totalCost,
    })),
    ...siteOperatingRows.map((o) => ({
      name: o.item,
      group: 'Site Operating',
      amount: o.totalCost,
    })),
  ];

  const topCostDrivers = allDrivers
    .filter((d) => d.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map((d) => ({
      ...d,
      shareOfTotal: safeDiv(d.amount),
    }));

  return {
    blastingDrillingCost,
    supportConcreteCost,
    totalMaterialCost,
    labourCost,
    equipmentCost,
    directCostSubtotal,
    siteOperatingRows,
    siteOperatingCost,
    totalConstructionCost,
    overheadCost,
    contingencyCost,
    profitMarginCost,
    totalProjectPrice,
    costPerMeter,
    costPerCubicMeter,
    reconciliationDiff,
    shares: {
      material: safeDiv(totalMaterialCost),
      labour: safeDiv(labourCost),
      equipment: safeDiv(equipmentCost),
      siteOperating: safeDiv(siteOperatingCost),
      commercial: safeDiv(overheadCost + contingencyCost + profitMarginCost),
    },
    topCostDrivers,
  };
}

export function computeHealthChecks(
  state: TunnelProjectState,
  engine: ComputedEngine,
  boq: ComputedBOQ,
  equipLabour: ComputedEquipLabour,
  costSummary: ComputedCostSummary
): HealthCheckItem[] {
  const checks: HealthCheckItem[] = [];

  // 1. Tunnel length check
  const segSum = ROCK_CLASSES.reduce(
    (sum, rc) => sum + Math.max(0, state.projectInputs.segmentLengths[rc] || 0),
    0
  );
  if (engine.totalLength <= 0 || Math.abs(segSum - engine.totalLength) > 0.001) {
    checks.push({
      id: 'length',
      label: 'Tunnel Length & Segment Balance',
      status: 'error',
      detail: 'Total tunnel length must be greater than 0 m across Rock Classes I–V.',
    });
  } else {
    checks.push({
      id: 'length',
      label: 'Tunnel Length & Segment Balance',
      status: 'pass',
      detail: `${formatNumber(engine.totalLength, 0)} m reconciled across active geological zones.`,
    });
  }

  // 2. Missing rate check
  const missingMat = boq.rows.filter((r) => r.missingRate).length;
  const missingEq = equipLabour.equipmentRows.filter((e) => e.missingRate).length;
  const missingLab = equipLabour.labourRows.filter((l) => l.missingRate).length;
  const totalMissing = missingMat + missingEq + missingLab;
  if (totalMissing > 0) {
    checks.push({
      id: 'rates',
      label: 'Rate Database Lookup Integrity',
      status: 'error',
      detail: `${totalMissing} active line item(s) have a zero or unmapped rate in Sheet 03.`,
    });
  } else {
    checks.push({
      id: 'rates',
      label: 'Rate Database Lookup Integrity',
      status: 'pass',
      detail: 'All active BOQ, equipment, and labour items resolved cleanly via code lookup.',
    });
  }

  // 3. Direct cost reconciliation
  if (costSummary.reconciliationDiff >= 0.01) {
    checks.push({
      id: 'reconcile',
      label: 'Direct Cost Reconciliation',
      status: 'error',
      detail: `Variance of ${costSummary.reconciliationDiff.toFixed(2)} detected between BOQ/Resources and Summary.`,
    });
  } else {
    checks.push({
      id: 'reconcile',
      label: 'Direct Cost Reconciliation',
      status: 'pass',
      detail: 'Material BOQ + Equipment + Labour equals Cost Summary Direct Cost (< 0.01 diff).',
    });
  }

  // 4. Drill hole utilization (L_pull / H_depth)
  const activeSegments = ROCK_CLASSES.filter((rc) => engine.segments[rc].segmentLength > 0);
  const invalidPull = activeSegments.filter(
    (rc) => engine.segments[rc].holeUtilizationRate > 1.0
  );
  const lowPull = activeSegments.filter(
    (rc) =>
      engine.segments[rc].holeUtilizationRate > 0 &&
      engine.segments[rc].holeUtilizationRate < 0.7
  );
  if (invalidPull.length > 0) {
    checks.push({
      id: 'hole_util',
      label: 'Pull / Hole Depth Utilization',
      status: 'error',
      detail: `Class ${invalidPull.join(', ')}: pull length exceeds drilled hole depth (> 100%).`,
    });
  } else if (lowPull.length > 0) {
    checks.push({
      id: 'hole_util',
      label: 'Pull / Hole Depth Utilization',
      status: 'warn',
      detail: `Class ${lowPull.join(', ')}: hole utilization is below 70%. Verify blast efficiency.`,
    });
  } else {
    checks.push({
      id: 'hole_util',
      label: 'Pull / Hole Depth Utilization',
      status: 'pass',
      detail: 'All active zones operate within normal pull-to-hole-depth efficiency.',
    });
  }

  // 5. Implied Powder Factor sanity check (0.5 - 3.5 kg/m³)
  const abnormalPF = activeSegments.filter((rc) => {
    const pf = engine.segments[rc].impliedPowderFactor;
    return pf < 0.5 || pf > 3.5;
  });
  if (abnormalPF.length > 0) {
    checks.push({
      id: 'powder_factor',
      label: 'Implied Powder Factor Sanity',
      status: 'warn',
      detail: `Class ${abnormalPF.join(', ')}: implied PF outside typical 0.5–3.5 kg/m³ tunnel range.`,
    });
  } else {
    checks.push({
      id: 'powder_factor',
      label: 'Implied Powder Factor Sanity',
      status: 'pass',
      detail: `Average powder factor ${formatNumber(engine.totals.avgPowderFactor, 2)} kg/m³ is within normal bounds.`,
    });
  }

  // 6. Shotcrete rebound check
  const zeroRebound = activeSegments.filter((rc) => {
    const a = state.engAssumptions[rc];
    return a.shotcreteThickness > 0 && a.reboundLossRate <= 0;
  });
  if (zeroRebound.length > 0) {
    checks.push({
      id: 'rebound',
      label: 'Shotcrete Rebound Allowance',
      status: 'warn',
      detail: `Class ${zeroRebound.join(', ')}: shotcrete rebound loss is set to 0%. Verify spray loss.`,
    });
  } else {
    checks.push({
      id: 'rebound',
      label: 'Shotcrete Rebound Allowance',
      status: 'pass',
      detail: 'Rebound allowances are populated for all zones requiring shotcrete support.',
    });
  }

  return checks;
}

export function evaluateFullPipeline(state: TunnelProjectState) {
  const engine = computeEngineMetrics(state);
  const boq = computeMaterialBOQ(state, engine);
  const equipLabour = computeEquipLabour(state, engine);
  const costSummary = computeCostSummary(state, engine, boq, equipLabour);
  return { engine, boq, equipLabour, costSummary };
}

function applyScenarioModifiers(
  baseState: TunnelProjectState,
  preset: ScenarioPreset
): TunnelProjectState {
  const newAssumptions = { ...baseState.engAssumptions };
  for (const rc of ROCK_CLASSES) {
    const orig = baseState.engAssumptions[rc];
    const scaledPull = Math.max(0.4, orig.pullLength * preset.pullLengthMultiplier);
    const scaledHoleDepth = Math.max(scaledPull * 1.08, orig.holeDepth * preset.pullLengthMultiplier);
    newAssumptions[rc] = {
      ...orig,
      pullLength: scaledPull,
      holeDepth: scaledHoleDepth,
      overbreakRate: Math.max(0.02, orig.overbreakRate + preset.overbreakDelta),
      shotcreteThickness: orig.shotcreteThickness * preset.supportMultiplier,
      boltsPerRing: Math.round(orig.boltsPerRing * preset.supportMultiplier),
      steelArchWeightPerSet: orig.steelArchWeightPerSet * preset.supportMultiplier,
      timeMarkingPositioning: orig.timeMarkingPositioning * preset.cycleTimeMultiplier,
      timeDrilling: orig.timeDrilling * preset.cycleTimeMultiplier,
      timeChargingBlasting: orig.timeChargingBlasting * preset.cycleTimeMultiplier,
      timeVentilation: orig.timeVentilation * preset.cycleTimeMultiplier,
      timeScalingMucking: orig.timeScalingMucking * preset.cycleTimeMultiplier,
      timeSupportInstall: orig.timeSupportInstall * preset.cycleTimeMultiplier,
    };
  }

  const newMaterials = baseState.rateDatabase.materials.map((m) => ({
    ...m,
    unitRate: m.unitRate * preset.materialPriceMultiplier,
  }));

  return {
    ...baseState,
    engAssumptions: newAssumptions,
    rateDatabase: {
      ...baseState.rateDatabase,
      materials: newMaterials,
    },
  };
}

export function computeScenarioComparisons(
  baseState: TunnelProjectState
): ScenarioComparisonResult[] {
  const baseRes = evaluateFullPipeline(baseState);

  const buildRow = (
    id: string,
    name: string,
    subtitle: string,
    res: ReturnType<typeof evaluateFullPipeline>
  ): ScenarioComparisonResult => {
    const delta = res.costSummary.totalProjectPrice - baseRes.costSummary.totalProjectPrice;
    const deltaPct =
      baseRes.costSummary.totalProjectPrice > 0
        ? (delta / baseRes.costSummary.totalProjectPrice) * 100
        : 0;
    return {
      id,
      name,
      subtitle,
      durationMonths: res.engine.totals.totalEstimatedMonths,
      totalProjectPrice: res.costSummary.totalProjectPrice,
      costPerMeter: res.costSummary.costPerMeter,
      costPerCubicMeter: res.costSummary.costPerCubicMeter,
      explosiveQtyKg: res.engine.totals.explosiveQtyKg,
      shotcreteVolume: res.engine.totals.shotcreteVolume,
      priceDeltaVsBase: delta,
      priceDeltaPct: deltaPct,
      durationDeltaMonths:
        res.engine.totals.totalEstimatedMonths - baseRes.engine.totals.totalEstimatedMonths,
    };
  };

  const adverseState = applyScenarioModifiers(baseState, baseState.scenarios.adverse);
  const highEffState = applyScenarioModifiers(baseState, baseState.scenarios.highEfficiency);

  return [
    buildRow(
      'base',
      'Base Case',
      'Current Sheet 01–06 engineering assumptions and commercial rates',
      baseRes
    ),
    buildRow(
      'adverse',
      baseState.scenarios.adverse.name,
      baseState.scenarios.adverse.subtitle,
      evaluateFullPipeline(adverseState)
    ),
    buildRow(
      'high_efficiency',
      baseState.scenarios.highEfficiency.name,
      baseState.scenarios.highEfficiency.subtitle,
      evaluateFullPipeline(highEffState)
    ),
  ];
}

// Matrix 1: Pull Length (-20% to +20%) vs Cycle Time (-15% to +25%) -> Cost per Meter
export function computePullVsCycleMatrix(baseState: TunnelProjectState): SensitivityMatrix {
  const pullSteps = [
    { label: '-20% Pull', value: 0.8 },
    { label: '-10% Pull', value: 0.9 },
    { label: 'Base Pull', value: 1.0 },
    { label: '+10% Pull', value: 1.1 },
    { label: '+20% Pull', value: 1.2 },
  ];
  const cycleSteps = [
    { label: '-15% Time', value: 0.85 },
    { label: '-5% Time', value: 0.95 },
    { label: 'Base Time', value: 1.0 },
    { label: '+10% Time', value: 1.1 },
    { label: '+25% Time', value: 1.25 },
  ];

  const cells = pullSteps.map((pStep) =>
    cycleSteps.map((cStep) => {
      const mod = applyScenarioModifiers(baseState, {
        id: 'adverse',
        name: 'temp',
        subtitle: '',
        pullLengthMultiplier: pStep.value,
        cycleTimeMultiplier: cStep.value,
        overbreakDelta: 0,
        supportMultiplier: 1,
        materialPriceMultiplier: 1,
      });
      return evaluateFullPipeline(mod).costSummary.costPerMeter;
    })
  );

  return {
    rowLabel: 'Pull Length Variation',
    colLabel: 'Cycle Time Variation',
    rowHeaders: pullSteps,
    colHeaders: cycleSteps,
    cells,
    baseRowIdx: 2,
    baseColIdx: 2,
  };
}

// Matrix 2: Material Price (-10% to +20%) vs Overbreak Shift (-3% to +12%) -> Effective Margin %
// Under fixed-price tender assumption (Base Bid Price fixed), shows actual realized profit margin %
export function computePriceVsOverbreakMarginMatrix(
  baseState: TunnelProjectState
): SensitivityMatrix {
  const baseEval = evaluateFullPipeline(baseState);
  const fixedBidPrice = baseEval.costSummary.totalProjectPrice;

  const priceSteps = [
    { label: '-10% Mat', value: 0.9 },
    { label: '-5% Mat', value: 0.95 },
    { label: 'Base Mat', value: 1.0 },
    { label: '+10% Mat', value: 1.1 },
    { label: '+20% Mat', value: 1.2 },
  ];
  const obSteps = [
    { label: '-3% OB', value: -0.03 },
    { label: 'Base OB', value: 0.0 },
    { label: '+4% OB', value: 0.04 },
    { label: '+8% OB', value: 0.08 },
    { label: '+12% OB', value: 0.12 },
  ];

  const cells = priceSteps.map((pStep) =>
    obSteps.map((obStep) => {
      const mod = applyScenarioModifiers(baseState, {
        id: 'adverse',
        name: 'temp',
        subtitle: '',
        pullLengthMultiplier: 1,
        cycleTimeMultiplier: 1,
        overbreakDelta: obStep.value,
        supportMultiplier: 1,
        materialPriceMultiplier: pStep.value,
      });
      const res = evaluateFullPipeline(mod);
      const costBeforeProfit =
        res.costSummary.totalConstructionCost +
        res.costSummary.overheadCost +
        res.costSummary.contingencyCost;
      if (fixedBidPrice <= 0) return 0;
      return ((fixedBidPrice - costBeforeProfit) / fixedBidPrice) * 100;
    })
  );

  return {
    rowLabel: 'Material Price Shift',
    colLabel: 'Overbreak Rate Shift',
    rowHeaders: priceSteps,
    colHeaders: obSteps,
    cells,
    baseRowIdx: 2,
    baseColIdx: 1,
  };
}

// Formatting utilities (strictly en-US locale)
export function formatNumber(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '0';
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrency(val: number, currency = '$', decimals = 0): string {
  if (!Number.isFinite(val)) return `${currency}0`;
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${currency}${formatted}`;
}

export function formatPercent(ratio: number, decimals = 1): string {
  if (!Number.isFinite(ratio)) return '0.0%';
  return `${(ratio * 100).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}
