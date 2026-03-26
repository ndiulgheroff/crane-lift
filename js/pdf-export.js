// js/pdf-export.js — Print setup and lift plan number generation

import { renderLoadChart } from './load-chart.js';
import { t, tLabel } from './i18n.js';

/**
 * Generate a lift plan number: LP-YYYYMMDD-HHmm
 * @returns {string}
 */
export function generatePlanNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `LP-${y}${m}${d}-${h}${min}`;
}

/**
 * Format a number with thousands separator.
 * @param {number} n
 * @returns {string}
 */
function fmt(n) {
  return n != null && isFinite(n) ? n.toLocaleString('it-IT') : '—';
}

/**
 * Populate the print section with current data and trigger print.
 * @param {object} opts
 * @param {object} opts.craneType - selected crane type config
 * @param {object} opts.aircraft - selected fleet unit
 * @param {object} opts.calcResult - calculator output
 * @param {object} opts.config - { outriggers, boomLength, windLabel, terrainLabel }
 * @param {object} opts.liftInfo - { operator, supervisor, date, site }
 * @param {object} opts.chartOpts - options for renderLoadChart
 */
export function printLiftPlan(opts) {
  const { craneType, aircraft, calcResult, config, liftInfo, chartOpts } = opts;

  // Plan number and meta
  document.getElementById('print-plan-number').textContent = generatePlanNumber();
  document.getElementById('print-date').textContent = liftInfo.date || '—';
  document.getElementById('print-site').textContent = liftInfo.site || '—';

  // Crane info
  document.getElementById('print-crane-details').innerHTML = `
    <p><strong>${t('crane_type')}:</strong> ${tLabel(craneType.label)}</p>
    <p><strong>${t('plate')}:</strong> ${aircraft?.plate || '—'} &nbsp; <strong>${t('serial_number')}:</strong> ${aircraft?.serialNumber || '—'}</p>
    <p><strong>${t('last_inspection')}:</strong> ${aircraft?.lastInspection || '—'}</p>
  `;

  // Configuration
  document.getElementById('print-config-details').innerHTML = `
    <p><strong>${t('boom_length')}:</strong> ${config.boomLength} m</p>
    <p><strong>${t('outriggers')}:</strong> ${config.outriggers}</p>
    <p><strong>${t('counterweight')}:</strong> ${fmt(config.counterweight)} kg</p>
    <p><strong>${t('wind')}:</strong> ${config.windLabel}</p>
    <p><strong>${t('terrain')}:</strong> ${config.terrainLabel}</p>
    <p><strong>${t('working_radius')}:</strong> ${config.workingRadius} m</p>
  `;

  // Load data
  document.getElementById('print-load-details').innerHTML = `
    <p><strong>${t('load_weight')}:</strong> ${fmt(calcResult.totalLift - (chartOpts?.riggingWeight || 0))} kg</p>
    <p><strong>${t('rigging_weight')}:</strong> ${fmt(chartOpts?.riggingWeight || 0)} kg</p>
    <p><strong>${t('total_lift')}:</strong> ${fmt(calcResult.totalLift)} kg</p>
    <p><strong>${t('max_capacity')}:</strong> ${fmt(calcResult.maxCapacity)} kg</p>
    <p><strong>${t('effective_capacity')}:</strong> ${fmt(calcResult.effectiveCapacity)} kg</p>
  `;

  // Result
  const statusText = calcResult.isWithinLimits ? t('within_limits') : t('overload');
  const statusColor = calcResult.isWithinLimits ? '#4CAF50' : '#f44336';
  document.getElementById('print-result-details').innerHTML = `
    <p><strong>${t('utilization')}:</strong> ${calcResult.utilization}%</p>
    <p><strong>${t('margin')}:</strong> ${fmt(calcResult.margin)} kg</p>
    <p style="color:${statusColor};font-weight:700;font-size:14px;">${statusText}</p>
  `;

  // Render print chart
  if (chartOpts) {
    const printCanvas = document.getElementById('print-chart-canvas');
    printCanvas.style.width = '100%';
    printCanvas.style.height = '200px';
    renderLoadChart(printCanvas, { ...chartOpts, printMode: true });
  }

  // Trigger print
  window.print();
}
