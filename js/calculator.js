// js/calculator.js — Pure calculation logic, no DOM dependencies

function interpolateCapacity(entries, radius) {
  if (entries.length === 0) {
    return { maxLoad: 0, warning: 'NO_TABLE_MATCH' };
  }

  const minRadius = entries[0].radius;
  const maxRadius = entries[entries.length - 1].radius;

  if (radius < minRadius) {
    return { maxLoad: 0, warning: 'RADIUS_TOO_CLOSE' };
  }
  if (radius > maxRadius) {
    return { maxLoad: 0, warning: 'RADIUS_TOO_FAR' };
  }

  // Exact match
  const exact = entries.find(e => e.radius === radius);
  if (exact) {
    return { maxLoad: exact.maxLoad, warning: null };
  }

  // Find bracketing entries
  let lower = entries[0];
  let upper = entries[1];
  for (let i = 0; i < entries.length - 1; i++) {
    if (entries[i].radius <= radius && entries[i + 1].radius >= radius) {
      lower = entries[i];
      upper = entries[i + 1];
      break;
    }
  }

  const t = (radius - lower.radius) / (upper.radius - lower.radius);
  const maxLoad = lower.maxLoad + t * (upper.maxLoad - lower.maxLoad);

  return { maxLoad: Math.round(maxLoad), warning: null };
}

export function calculate({
  loadWeight, riggingWeight, workingRadius, boomLength,
  outriggers, craneType, windFactor, terrainFactor,
}) {
  const warnings = [];

  // Step 1: Find matching table
  const table = craneType.loadCharts.find(
    c => c.outriggers === outriggers && c.boomLength === boomLength
  );

  if (!table) {
    warnings.push('NO_TABLE_MATCH');
    return {
      totalLift: loadWeight + riggingWeight,
      maxCapacity: 0, effectiveCapacity: 0,
      utilization: Infinity,
      margin: -(loadWeight + riggingWeight),
      isWithinLimits: false, warnings,
    };
  }

  // Step 2: Interpolate capacity
  const { maxLoad, warning } = interpolateCapacity(table.entries, workingRadius);
  if (warning) warnings.push(warning);

  const maxCapacity = maxLoad;

  // Step 3: Apply reductions
  const effectiveCapacity = maxCapacity * windFactor * terrainFactor;

  // Step 4: Compute results
  const totalLift = loadWeight + riggingWeight;
  const utilization = effectiveCapacity > 0
    ? Math.round((totalLift / effectiveCapacity) * 1000) / 10
    : Infinity;
  const margin = Math.round(effectiveCapacity - totalLift);
  const isWithinLimits = totalLift <= effectiveCapacity;

  if (!isWithinLimits && !warnings.includes('RADIUS_TOO_CLOSE') && !warnings.includes('RADIUS_TOO_FAR')) {
    warnings.push('OVERLOAD');
  }

  return { totalLift, maxCapacity, effectiveCapacity: Math.round(effectiveCapacity), utilization, margin, isWithinLimits, warnings };
}
