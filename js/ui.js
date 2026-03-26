// js/ui.js — Main UI orchestrator

import { CRANE_TYPES, getAvailableOutriggers, getAvailableBoomLengths, findLoadChart } from './fleet-data.js';
import { calculate } from './calculator.js';
import { t, tLabel, getLang, setLang, applyTranslations } from './i18n.js';
import { renderLoadChart } from './load-chart.js';
import { loadCraneSvg, updateCraneView } from './crane-view.js';
import { printLiftPlan } from './pdf-export.js';

// --- State ---
let selectedTypeKey = null;
let selectedType = null;
let selectedAircraft = null;
let lastCalcResult = null;
let lastChartOpts = null;

// --- DOM refs ---
const typeSelector = document.getElementById('type-selector');
const fleetList = document.getElementById('fleet-list');
const selectOutriggers = document.getElementById('select-outriggers');
const selectBoomLength = document.getElementById('select-boom-length');
const displayCounterweight = document.getElementById('display-counterweight');
const selectWind = document.getElementById('select-wind');
const selectTerrain = document.getElementById('select-terrain');
const inputLoadWeight = document.getElementById('input-load-weight');
const inputRiggingWeight = document.getElementById('input-rigging-weight');
const inputWorkingRadius = document.getElementById('input-working-radius');
const inputHookHeight = document.getElementById('input-hook-height');
const displayTotalLift = document.getElementById('display-total-lift');
const displayMaxCapacity = document.getElementById('display-max-capacity');
const displayReduction = document.getElementById('display-reduction');
const displayEffectiveCapacity = document.getElementById('display-effective-capacity');
const displayUtilization = document.getElementById('display-utilization');
const warningBanner = document.getElementById('warning-banner');
const cardMaxCapacity = document.getElementById('card-max-capacity');
const cardTotalLift = document.getElementById('card-total-lift');
const cardUtilization = document.getElementById('card-utilization');
const cardMargin = document.getElementById('card-margin');
const loadChartCanvas = document.getElementById('load-chart-canvas');
const craneViewContainer = document.getElementById('crane-view-container');

// --- Formatting ---
function fmt(n) {
  return n != null && isFinite(n) ? n.toLocaleString('it-IT') : '—';
}

function utilizationClass(pct) {
  if (!isFinite(pct) || pct > 90) return 'status-error';
  if (pct > 75) return 'status-warn';
  return 'status-ok';
}

// --- Helpers: normalize entries from fleet-data format {r, cap} to chart format {radius, maxLoad} ---
function normalizeEntries(entries) {
  if (!entries || entries.length === 0) return [];
  // fleet-data uses {r, cap}; load-chart and calculator expect {radius, maxLoad}
  if (entries[0].radius !== undefined) return entries;
  return entries.map(e => ({ radius: e.r, maxLoad: e.cap }));
}

// --- Render: Type Selector ---
function renderTypeSelector() {
  typeSelector.innerHTML = '';
  for (const [key, crane] of Object.entries(CRANE_TYPES)) {
    const btn = document.createElement('button');
    btn.className = 'type-btn' + (key === selectedTypeKey ? ' active' : '');
    btn.textContent = tLabel(crane.label);
    btn.addEventListener('click', () => selectCraneType(key));
    typeSelector.appendChild(btn);
  }
}

// --- Render: Fleet List ---
function renderFleetList() {
  fleetList.innerHTML = '';
  if (!selectedType) return;

  for (const unit of selectedType.fleet) {
    const card = document.createElement('div');
    card.className = 'fleet-card' + (selectedAircraft === unit ? ' active' : '');
    // fleet-data uses unit.sn and unit.insp
    const serialNumber = unit.sn || unit.serialNumber || '—';
    const lastInspection = unit.insp || unit.lastInspection || '—';
    card.innerHTML = `
      <div class="fleet-plate">${unit.plate}</div>
      <div class="fleet-serial">${serialNumber}</div>
      <div class="fleet-inspection">${t('last_inspection')}: ${lastInspection}</div>
    `;
    card.addEventListener('click', () => selectFleetUnit(unit));
    fleetList.appendChild(card);
  }
}

// --- Render: Configuration Dropdowns ---
function renderConfigDropdowns() {
  if (!selectedType) return;

  // Outriggers
  const outriggers = getAvailableOutriggers(selectedType);
  const currentOutrigger = parseFloat(selectOutriggers.value);
  selectOutriggers.innerHTML = '';
  for (const o of outriggers) {
    const opt = document.createElement('option');
    opt.value = o;
    opt.textContent = o;
    selectOutriggers.appendChild(opt);
  }
  if (outriggers.includes(currentOutrigger)) {
    selectOutriggers.value = currentOutrigger;
  }

  // Boom lengths (depends on outrigger selection)
  updateBoomLengths();

  // Wind — reductions.wind is an array
  selectWind.innerHTML = '';
  for (const w of selectedType.reductions.wind) {
    const opt = document.createElement('option');
    opt.value = w.factor;
    opt.textContent = tLabel(w.label);
    selectWind.appendChild(opt);
  }

  // Terrain — reductions.terrain is an array
  selectTerrain.innerHTML = '';
  for (const ter of selectedType.reductions.terrain) {
    const opt = document.createElement('option');
    opt.value = ter.factor;
    opt.textContent = tLabel(ter.label);
    selectTerrain.appendChild(opt);
  }
}

function updateBoomLengths() {
  const outrigger = parseFloat(selectOutriggers.value);
  const boomLengths = getAvailableBoomLengths(selectedType, outrigger);
  const currentBoom = parseFloat(selectBoomLength.value);
  selectBoomLength.innerHTML = '';
  for (const bl of boomLengths) {
    const opt = document.createElement('option');
    opt.value = bl;
    opt.textContent = `${bl} m`;
    selectBoomLength.appendChild(opt);
  }
  if (boomLengths.includes(currentBoom)) {
    selectBoomLength.value = currentBoom;
  }
  updateCounterweight();
}

function updateCounterweight() {
  const chart = findLoadChart(
    selectedType,
    parseFloat(selectOutriggers.value),
    parseFloat(selectBoomLength.value)
  );
  // fleet-data uses chart.cw for counterweight
  const cw = chart ? (chart.cw !== undefined ? chart.cw : chart.counterweight) : null;
  displayCounterweight.textContent = cw != null ? `${fmt(cw)} kg` : '—';
}

// --- Selection Handlers ---
function selectCraneType(key) {
  selectedTypeKey = key;
  selectedType = CRANE_TYPES[key];
  selectedAircraft = selectedType.fleet[0] || null;

  renderTypeSelector();
  renderFleetList();
  renderConfigDropdowns();
  loadCraneSvg(craneViewContainer, selectedType.svgFile);
  recalculate();
}

function selectFleetUnit(unit) {
  selectedAircraft = unit;
  renderFleetList();
}

// --- Recalculate ---
function recalculate() {
  if (!selectedType) return;

  const loadWeight = parseFloat(inputLoadWeight.value) || 0;
  const riggingWeight = parseFloat(inputRiggingWeight.value) || 0;
  const workingRadius = parseFloat(inputWorkingRadius.value) || 0;
  const boomLength = parseFloat(selectBoomLength.value) || 0;
  const outriggers = parseFloat(selectOutriggers.value) || 0;
  const windFactor = parseFloat(selectWind.value) || 1.0;
  const terrainFactor = parseFloat(selectTerrain.value) || 1.0;

  // Normalize entries so calculator can use {radius, maxLoad}
  const typeWithNormalizedCharts = {
    ...selectedType,
    loadCharts: selectedType.loadCharts.map(c => ({
      ...c,
      entries: normalizeEntries(c.entries),
    })),
  };

  const result = calculate({
    loadWeight,
    riggingWeight,
    workingRadius,
    boomLength,
    outriggers,
    craneType: typeWithNormalizedCharts,
    windFactor,
    terrainFactor,
  });

  lastCalcResult = result;

  // Update calc table
  displayTotalLift.textContent = fmt(result.totalLift);
  displayMaxCapacity.textContent = fmt(result.maxCapacity);
  const reductionFactor = windFactor * terrainFactor;
  displayReduction.textContent = reductionFactor < 1.0 ? `x ${reductionFactor.toFixed(2)}` : '—';
  displayEffectiveCapacity.textContent = fmt(result.effectiveCapacity);
  displayUtilization.textContent = isFinite(result.utilization) ? `${result.utilization}%` : '—';

  // Update result cards
  cardMaxCapacity.textContent = fmt(result.effectiveCapacity);
  cardMaxCapacity.className = 'result-value';

  cardTotalLift.textContent = fmt(result.totalLift);
  cardTotalLift.className = 'result-value';

  cardUtilization.textContent = isFinite(result.utilization) ? `${result.utilization}%` : '—';
  cardUtilization.className = 'result-value ' + utilizationClass(result.utilization);

  cardMargin.textContent = fmt(result.margin);
  cardMargin.className = 'result-value ' + (result.margin >= 0 ? 'status-ok' : 'status-error');

  // Warning banner
  if (result.warnings.length > 0) {
    const warningTexts = result.warnings.map(w => {
      if (w === 'OVERLOAD') return t('overload');
      if (w === 'RADIUS_TOO_FAR') return t('radius_too_far');
      if (w === 'RADIUS_TOO_CLOSE') return t('radius_too_close');
      if (w === 'NO_TABLE_MATCH') return t('no_table');
      return w;
    });
    warningBanner.textContent = warningTexts.join(' | ');
    warningBanner.classList.remove('hidden');
  } else {
    warningBanner.classList.add('hidden');
  }

  // Update load chart
  const chart = findLoadChart(selectedType, outriggers, boomLength);
  if (chart) {
    lastChartOpts = {
      entries: normalizeEntries(chart.entries),
      workingRadius,
      totalLift: result.totalLift,
      effectiveCapacity: result.effectiveCapacity,
      windFactor,
      terrainFactor,
      isWithinLimits: result.isWithinLimits,
      riggingWeight,
    };
    renderLoadChart(loadChartCanvas, lastChartOpts);
  }

  // Update crane view
  updateCraneView(selectedType.id, workingRadius, boomLength);
}

// --- Event Listeners ---

// Calculation inputs
[inputLoadWeight, inputRiggingWeight, inputWorkingRadius, inputHookHeight].forEach(input => {
  input.addEventListener('input', recalculate);
});

// Configuration dropdowns
selectOutriggers.addEventListener('change', () => {
  updateBoomLengths();
  recalculate();
});

selectBoomLength.addEventListener('change', () => {
  updateCounterweight();
  recalculate();
});

selectWind.addEventListener('change', recalculate);
selectTerrain.addEventListener('change', recalculate);

// Language toggle
document.getElementById('lang-it').addEventListener('click', () => {
  setLang('it');
  document.getElementById('lang-it').classList.add('active');
  document.getElementById('lang-en').classList.remove('active');
  renderUI();
});

document.getElementById('lang-en').addEventListener('click', () => {
  setLang('en');
  document.getElementById('lang-en').classList.add('active');
  document.getElementById('lang-it').classList.remove('active');
  renderUI();
});

// Print button
document.getElementById('btn-print').addEventListener('click', () => {
  if (!selectedType || !lastCalcResult) return;

  const windOpt = selectedType.reductions.wind.find(
    w => w.factor === parseFloat(selectWind.value)
  );
  const terrainOpt = selectedType.reductions.terrain.find(
    ter => ter.factor === parseFloat(selectTerrain.value)
  );
  const chart = findLoadChart(
    selectedType,
    parseFloat(selectOutriggers.value),
    parseFloat(selectBoomLength.value)
  );
  const cw = chart ? (chart.cw !== undefined ? chart.cw : chart.counterweight) : null;

  printLiftPlan({
    craneType: selectedType,
    aircraft: selectedAircraft,
    calcResult: lastCalcResult,
    config: {
      outriggers: selectOutriggers.value,
      boomLength: selectBoomLength.value,
      counterweight: cw,
      workingRadius: inputWorkingRadius.value,
      windLabel: windOpt ? tLabel(windOpt.label) : '—',
      terrainLabel: terrainOpt ? tLabel(terrainOpt.label) : '—',
    },
    liftInfo: {
      operator: document.getElementById('input-operator').value,
      supervisor: document.getElementById('input-supervisor').value,
      date: document.getElementById('input-date').value,
      site: document.getElementById('input-site').value,
    },
    chartOpts: lastChartOpts,
  });
});

// Resize handler — redraw chart
window.addEventListener('resize', () => {
  if (lastChartOpts) {
    renderLoadChart(loadChartCanvas, lastChartOpts);
  }
});

// --- Full UI Render ---
function renderUI() {
  renderTypeSelector();
  renderFleetList();
  renderConfigDropdowns();
  applyTranslations();
  recalculate();
}

// --- Init ---
function init() {
  // Set date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('input-date').value = today;

  // Set language toggle state
  const lang = getLang();
  document.getElementById(`lang-${lang}`).classList.add('active');
  document.getElementById(`lang-${lang === 'it' ? 'en' : 'it'}`).classList.remove('active');

  // Select first crane type
  const firstKey = Object.keys(CRANE_TYPES)[0];
  if (firstKey) {
    selectCraneType(firstKey);
  }

  applyTranslations();
}

init();
