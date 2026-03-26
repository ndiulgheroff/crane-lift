# Crane Lift Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static web app that replaces paper crane load charts with a digital lift planning calculator for crane fleet companies.

**Architecture:** Vanilla JS with ES modules, CSS Grid 3-column layout, Canvas chart rendering, SVG crane visualization. No frameworks, no build step, no backend. Architecture follows the urbe-wb pattern: pure calculator module, data module, UI orchestrator, canvas renderer, i18n, and print handler.

**Tech Stack:** HTML5, CSS3 (Grid, Variables, Print), JavaScript (ES Modules), Canvas 2D API, SVG

---

## File Map

| File | Responsibility |
|------|---------------|
| `js/fleet-data.js` | Crane type definitions, load charts, fleet roster — data only, no logic |
| `js/calculator.js` | Pure calculation: table lookup, linear interpolation, utilization math |
| `js/calculator.test.html` | Test suite for calculator — runs in browser, no dependencies |
| `js/i18n.js` | Translation strings (IT/EN), `t()` function, `applyTranslations()` |
| `js/load-chart.js` | Canvas rendering: capacity curve, effective curve, planned lift point |
| `js/crane-view.js` | SVG crane visualization: load SVG, rotate boom, update dimension lines |
| `js/ui.js` | DOM orchestration: renders panels, handles events, calls calculator + renderers |
| `js/pdf-export.js` | Print setup: `beforeprint` handler, plan number generation |
| `css/style.css` | Dark theme, 3-column grid, responsive breakpoints, print overrides |
| `index.html` | Page structure: top bar, 3-panel grid, canvas/SVG containers |
| `start.bat` | Local dev server launcher |
| `img/ltm1100.svg` | Liebherr LTM 1100-4.2 detailed side-view SVG |
| `img/ltm1060.svg` | Liebherr LTM 1060-3.1 detailed side-view SVG |
| `img/gr1000xl.svg` | Tadano GR-1000XL detailed side-view SVG |

---

### Task 1: Fleet Data Module

**Files:**
- Create: `js/fleet-data.js`

This task creates the complete data layer with 3 crane types, realistic load charts (multiple outrigger × boom length combinations), reduction factors, and fleet rosters.

- [ ] **Step 1: Create fleet-data.js with Liebherr LTM 1100-4.2**

Create `js/fleet-data.js`:

```js
// js/fleet-data.js — Crane fleet data
// Each loadCharts entry = one page from the manufacturer's load chart manual
// Lookup: filter by outriggers + boomLength → get entries → interpolate by radius

export const CRANE_TYPES = {
  LIEBHERR_LTM1100: {
    id: 'LTM1100',
    label: { it: 'Liebherr LTM 1100-4.2', en: 'Liebherr LTM 1100-4.2' },
    maxBoomLength: 60,
    svgFile: 'img/ltm1100.svg',

    loadCharts: [
      // --- Outriggers 100% ---
      {
        outriggers: '100%',
        boomLength: 13,
        counterweight: 20000,
        entries: [
          { radius: 3, maxLoad: 100000 },
          { radius: 4, maxLoad: 80000 },
          { radius: 5, maxLoad: 65000 },
          { radius: 6, maxLoad: 55000 },
          { radius: 7, maxLoad: 48000 },
          { radius: 8, maxLoad: 42000 },
          { radius: 9, maxLoad: 37000 },
          { radius: 10, maxLoad: 33000 },
          { radius: 12, maxLoad: 27000 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 30,
        counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 60000 },
          { radius: 6, maxLoad: 52000 },
          { radius: 7, maxLoad: 46000 },
          { radius: 8, maxLoad: 40000 },
          { radius: 10, maxLoad: 33000 },
          { radius: 12, maxLoad: 27500 },
          { radius: 14, maxLoad: 23000 },
          { radius: 16, maxLoad: 19500 },
          { radius: 18, maxLoad: 17000 },
          { radius: 20, maxLoad: 15000 },
          { radius: 24, maxLoad: 11500 },
          { radius: 28, maxLoad: 9000 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 50,
        counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 55000 },
          { radius: 7, maxLoad: 42000 },
          { radius: 10, maxLoad: 30000 },
          { radius: 12, maxLoad: 25000 },
          { radius: 14, maxLoad: 21000 },
          { radius: 16, maxLoad: 18000 },
          { radius: 18, maxLoad: 15500 },
          { radius: 20, maxLoad: 13500 },
          { radius: 24, maxLoad: 10500 },
          { radius: 28, maxLoad: 8200 },
          { radius: 32, maxLoad: 6500 },
          { radius: 36, maxLoad: 5200 },
          { radius: 40, maxLoad: 4200 },
          { radius: 44, maxLoad: 3400 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 60,
        counterweight: 20000,
        entries: [
          { radius: 7, maxLoad: 38000 },
          { radius: 10, maxLoad: 27000 },
          { radius: 12, maxLoad: 22000 },
          { radius: 14, maxLoad: 18500 },
          { radius: 16, maxLoad: 15800 },
          { radius: 18, maxLoad: 13500 },
          { radius: 20, maxLoad: 11800 },
          { radius: 24, maxLoad: 9000 },
          { radius: 28, maxLoad: 7000 },
          { radius: 32, maxLoad: 5600 },
          { radius: 36, maxLoad: 4500 },
          { radius: 40, maxLoad: 3600 },
          { radius: 44, maxLoad: 2900 },
          { radius: 48, maxLoad: 2300 },
          { radius: 52, maxLoad: 1900 },
        ],
      },
      // --- Outriggers 75% ---
      {
        outriggers: '75%',
        boomLength: 13,
        counterweight: 20000,
        entries: [
          { radius: 3, maxLoad: 72000 },
          { radius: 4, maxLoad: 60000 },
          { radius: 5, maxLoad: 50000 },
          { radius: 6, maxLoad: 43000 },
          { radius: 7, maxLoad: 37000 },
          { radius: 8, maxLoad: 32500 },
          { radius: 9, maxLoad: 29000 },
          { radius: 10, maxLoad: 26000 },
        ],
      },
      {
        outriggers: '75%',
        boomLength: 30,
        counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 45000 },
          { radius: 7, maxLoad: 35000 },
          { radius: 10, maxLoad: 25000 },
          { radius: 12, maxLoad: 20500 },
          { radius: 14, maxLoad: 17000 },
          { radius: 16, maxLoad: 14500 },
          { radius: 18, maxLoad: 12500 },
          { radius: 20, maxLoad: 10800 },
        ],
      },
      {
        outriggers: '75%',
        boomLength: 50,
        counterweight: 20000,
        entries: [
          { radius: 7, maxLoad: 32000 },
          { radius: 10, maxLoad: 22000 },
          { radius: 12, maxLoad: 18000 },
          { radius: 14, maxLoad: 15000 },
          { radius: 16, maxLoad: 13000 },
          { radius: 18, maxLoad: 11200 },
          { radius: 20, maxLoad: 9800 },
          { radius: 24, maxLoad: 7500 },
          { radius: 28, maxLoad: 5800 },
          { radius: 32, maxLoad: 4600 },
        ],
      },
      // --- Outriggers 50% ---
      {
        outriggers: '50%',
        boomLength: 13,
        counterweight: 20000,
        entries: [
          { radius: 3, maxLoad: 55000 },
          { radius: 4, maxLoad: 45000 },
          { radius: 5, maxLoad: 38000 },
          { radius: 6, maxLoad: 33000 },
          { radius: 7, maxLoad: 28500 },
          { radius: 8, maxLoad: 25000 },
        ],
      },
      {
        outriggers: '50%',
        boomLength: 30,
        counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 34000 },
          { radius: 7, maxLoad: 26000 },
          { radius: 10, maxLoad: 19000 },
          { radius: 12, maxLoad: 15500 },
          { radius: 14, maxLoad: 13000 },
          { radius: 16, maxLoad: 11000 },
        ],
      },
    ],

    reductions: {
      wind: {
        label: { it: 'Vento', en: 'Wind' },
        values: [
          { id: 'calm', factor: 1.0, label: { it: '< 20 km/h', en: '< 20 km/h' } },
          { id: 'moderate', factor: 0.85, label: { it: '20-40 km/h', en: '20-40 km/h' } },
          { id: 'strong', factor: 0.70, label: { it: '40-60 km/h', en: '40-60 km/h' } },
        ],
      },
      terrain: {
        label: { it: 'Terreno', en: 'Terrain' },
        values: [
          { id: 'firm', factor: 1.0, label: { it: 'Solido/piastre', en: 'Firm/mats' } },
          { id: 'soft', factor: 0.85, label: { it: 'Terreno morbido', en: 'Soft ground' } },
        ],
      },
    },

    fleet: [
      { plate: 'AB123CD', serialNumber: 'LTM1100-4567', lastInspection: '2025-01-15' },
      { plate: 'EF456GH', serialNumber: 'LTM1100-4890', lastInspection: '2025-03-22' },
    ],
  },
};
```

- [ ] **Step 2: Add Liebherr LTM 1060-3.1**

Add after the `LIEBHERR_LTM1100` entry in `CRANE_TYPES`:

```js
  LIEBHERR_LTM1060: {
    id: 'LTM1060',
    label: { it: 'Liebherr LTM 1060-3.1', en: 'Liebherr LTM 1060-3.1' },
    maxBoomLength: 48,
    svgFile: 'img/ltm1060.svg',

    loadCharts: [
      // --- Outriggers 100% ---
      {
        outriggers: '100%',
        boomLength: 11,
        counterweight: 12500,
        entries: [
          { radius: 3, maxLoad: 60000 },
          { radius: 4, maxLoad: 50000 },
          { radius: 5, maxLoad: 42000 },
          { radius: 6, maxLoad: 36000 },
          { radius: 7, maxLoad: 31000 },
          { radius: 8, maxLoad: 27000 },
          { radius: 9, maxLoad: 24000 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 25,
        counterweight: 12500,
        entries: [
          { radius: 4, maxLoad: 46000 },
          { radius: 5, maxLoad: 39000 },
          { radius: 6, maxLoad: 34000 },
          { radius: 7, maxLoad: 30000 },
          { radius: 8, maxLoad: 26000 },
          { radius: 10, maxLoad: 21000 },
          { radius: 12, maxLoad: 17000 },
          { radius: 14, maxLoad: 14000 },
          { radius: 16, maxLoad: 12000 },
          { radius: 18, maxLoad: 10000 },
          { radius: 20, maxLoad: 8500 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 40,
        counterweight: 12500,
        entries: [
          { radius: 5, maxLoad: 35000 },
          { radius: 7, maxLoad: 27000 },
          { radius: 10, maxLoad: 19000 },
          { radius: 12, maxLoad: 15500 },
          { radius: 14, maxLoad: 13000 },
          { radius: 16, maxLoad: 11000 },
          { radius: 18, maxLoad: 9500 },
          { radius: 20, maxLoad: 8200 },
          { radius: 24, maxLoad: 6200 },
          { radius: 28, maxLoad: 4800 },
          { radius: 32, maxLoad: 3700 },
          { radius: 36, maxLoad: 2900 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 48,
        counterweight: 12500,
        entries: [
          { radius: 7, maxLoad: 24000 },
          { radius: 10, maxLoad: 17000 },
          { radius: 12, maxLoad: 14000 },
          { radius: 14, maxLoad: 11500 },
          { radius: 16, maxLoad: 9800 },
          { radius: 18, maxLoad: 8500 },
          { radius: 20, maxLoad: 7300 },
          { radius: 24, maxLoad: 5600 },
          { radius: 28, maxLoad: 4300 },
          { radius: 32, maxLoad: 3400 },
          { radius: 36, maxLoad: 2700 },
          { radius: 40, maxLoad: 2100 },
        ],
      },
      // --- Outriggers 75% ---
      {
        outriggers: '75%',
        boomLength: 11,
        counterweight: 12500,
        entries: [
          { radius: 3, maxLoad: 45000 },
          { radius: 4, maxLoad: 38000 },
          { radius: 5, maxLoad: 32000 },
          { radius: 6, maxLoad: 27000 },
          { radius: 7, maxLoad: 24000 },
        ],
      },
      {
        outriggers: '75%',
        boomLength: 25,
        counterweight: 12500,
        entries: [
          { radius: 5, maxLoad: 30000 },
          { radius: 7, maxLoad: 23000 },
          { radius: 10, maxLoad: 16000 },
          { radius: 12, maxLoad: 13000 },
          { radius: 14, maxLoad: 10500 },
          { radius: 16, maxLoad: 9000 },
        ],
      },
      {
        outriggers: '75%',
        boomLength: 40,
        counterweight: 12500,
        entries: [
          { radius: 7, maxLoad: 20000 },
          { radius: 10, maxLoad: 14000 },
          { radius: 12, maxLoad: 11500 },
          { radius: 14, maxLoad: 9500 },
          { radius: 16, maxLoad: 8000 },
          { radius: 18, maxLoad: 7000 },
          { radius: 20, maxLoad: 6000 },
          { radius: 24, maxLoad: 4500 },
        ],
      },
    ],

    reductions: {
      wind: {
        label: { it: 'Vento', en: 'Wind' },
        values: [
          { id: 'calm', factor: 1.0, label: { it: '< 20 km/h', en: '< 20 km/h' } },
          { id: 'moderate', factor: 0.85, label: { it: '20-40 km/h', en: '20-40 km/h' } },
          { id: 'strong', factor: 0.70, label: { it: '40-60 km/h', en: '40-60 km/h' } },
        ],
      },
      terrain: {
        label: { it: 'Terreno', en: 'Terrain' },
        values: [
          { id: 'firm', factor: 1.0, label: { it: 'Solido/piastre', en: 'Firm/mats' } },
          { id: 'soft', factor: 0.85, label: { it: 'Terreno morbido', en: 'Soft ground' } },
        ],
      },
    },

    fleet: [
      { plate: 'IJ789KL', serialNumber: 'LTM1060-2201', lastInspection: '2025-02-10' },
    ],
  },
```

- [ ] **Step 3: Add Tadano GR-1000XL**

Add after the `LIEBHERR_LTM1060` entry:

```js
  TADANO_GR1000XL: {
    id: 'GR1000XL',
    label: { it: 'Tadano GR-1000XL', en: 'Tadano GR-1000XL' },
    maxBoomLength: 47,
    svgFile: 'img/gr1000xl.svg',

    loadCharts: [
      // --- Outriggers 100% ---
      {
        outriggers: '100%',
        boomLength: 12,
        counterweight: 18200,
        entries: [
          { radius: 3, maxLoad: 90700 },
          { radius: 3.5, maxLoad: 77100 },
          { radius: 4, maxLoad: 67100 },
          { radius: 4.5, maxLoad: 59400 },
          { radius: 5, maxLoad: 53000 },
          { radius: 6, maxLoad: 43500 },
          { radius: 7, maxLoad: 36600 },
          { radius: 8, maxLoad: 31200 },
          { radius: 9, maxLoad: 27000 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 24,
        counterweight: 18200,
        entries: [
          { radius: 4.5, maxLoad: 52000 },
          { radius: 5, maxLoad: 47500 },
          { radius: 6, maxLoad: 40000 },
          { radius: 7, maxLoad: 34500 },
          { radius: 8, maxLoad: 30000 },
          { radius: 10, maxLoad: 23500 },
          { radius: 12, maxLoad: 19000 },
          { radius: 14, maxLoad: 15500 },
          { radius: 16, maxLoad: 13000 },
          { radius: 18, maxLoad: 11000 },
          { radius: 20, maxLoad: 9500 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 36,
        counterweight: 18200,
        entries: [
          { radius: 5, maxLoad: 42000 },
          { radius: 7, maxLoad: 31000 },
          { radius: 10, maxLoad: 21500 },
          { radius: 12, maxLoad: 17500 },
          { radius: 14, maxLoad: 14500 },
          { radius: 16, maxLoad: 12000 },
          { radius: 18, maxLoad: 10200 },
          { radius: 20, maxLoad: 8800 },
          { radius: 24, maxLoad: 6600 },
          { radius: 28, maxLoad: 5000 },
          { radius: 32, maxLoad: 3900 },
        ],
      },
      {
        outriggers: '100%',
        boomLength: 47,
        counterweight: 18200,
        entries: [
          { radius: 7, maxLoad: 27000 },
          { radius: 10, maxLoad: 19000 },
          { radius: 12, maxLoad: 15500 },
          { radius: 14, maxLoad: 13000 },
          { radius: 16, maxLoad: 10800 },
          { radius: 18, maxLoad: 9200 },
          { radius: 20, maxLoad: 8000 },
          { radius: 24, maxLoad: 6000 },
          { radius: 28, maxLoad: 4600 },
          { radius: 32, maxLoad: 3600 },
          { radius: 36, maxLoad: 2800 },
          { radius: 40, maxLoad: 2200 },
        ],
      },
      // --- Outriggers 75% ---
      {
        outriggers: '75%',
        boomLength: 12,
        counterweight: 18200,
        entries: [
          { radius: 3, maxLoad: 68000 },
          { radius: 4, maxLoad: 50000 },
          { radius: 5, maxLoad: 40000 },
          { radius: 6, maxLoad: 33000 },
          { radius: 7, maxLoad: 27500 },
          { radius: 8, maxLoad: 23500 },
        ],
      },
      {
        outriggers: '75%',
        boomLength: 24,
        counterweight: 18200,
        entries: [
          { radius: 5, maxLoad: 36000 },
          { radius: 7, maxLoad: 26000 },
          { radius: 10, maxLoad: 18000 },
          { radius: 12, maxLoad: 14500 },
          { radius: 14, maxLoad: 12000 },
          { radius: 16, maxLoad: 10000 },
          { radius: 18, maxLoad: 8500 },
        ],
      },
      {
        outriggers: '75%',
        boomLength: 36,
        counterweight: 18200,
        entries: [
          { radius: 7, maxLoad: 23000 },
          { radius: 10, maxLoad: 16000 },
          { radius: 12, maxLoad: 13000 },
          { radius: 14, maxLoad: 10800 },
          { radius: 16, maxLoad: 9000 },
          { radius: 18, maxLoad: 7600 },
          { radius: 20, maxLoad: 6500 },
          { radius: 24, maxLoad: 4800 },
        ],
      },
      // --- Outriggers 0% (on rubber) ---
      {
        outriggers: '0%',
        boomLength: 12,
        counterweight: 18200,
        entries: [
          { radius: 3, maxLoad: 36000 },
          { radius: 4, maxLoad: 28000 },
          { radius: 5, maxLoad: 22500 },
          { radius: 6, maxLoad: 18500 },
          { radius: 7, maxLoad: 15500 },
        ],
      },
    ],

    reductions: {
      wind: {
        label: { it: 'Vento', en: 'Wind' },
        values: [
          { id: 'calm', factor: 1.0, label: { it: '< 20 km/h', en: '< 20 km/h' } },
          { id: 'moderate', factor: 0.85, label: { it: '20-40 km/h', en: '20-40 km/h' } },
          { id: 'strong', factor: 0.70, label: { it: '40-60 km/h', en: '40-60 km/h' } },
        ],
      },
      terrain: {
        label: { it: 'Terreno', en: 'Terrain' },
        values: [
          { id: 'firm', factor: 1.0, label: { it: 'Solido/piastre', en: 'Firm/mats' } },
          { id: 'soft', factor: 0.85, label: { it: 'Terreno morbido', en: 'Soft ground' } },
        ],
      },
    },

    fleet: [
      { plate: 'MN012OP', serialNumber: 'GR1000-7801', lastInspection: '2024-11-20' },
      { plate: 'QR345ST', serialNumber: 'GR1000-7802', lastInspection: '2025-02-28' },
    ],
  },
```

- [ ] **Step 4: Add helper function to extract available options from data**

Add at the bottom of `js/fleet-data.js`:

```js
/**
 * Extract unique outrigger settings available for a crane type.
 * @param {object} craneType - A CRANE_TYPES entry
 * @returns {string[]} - e.g. ['100%', '75%', '50%']
 */
export function getAvailableOutriggers(craneType) {
  const set = new Set(craneType.loadCharts.map(c => c.outriggers));
  return [...set];
}

/**
 * Extract boom lengths available for a given outrigger setting.
 * @param {object} craneType - A CRANE_TYPES entry
 * @param {string} outriggers - e.g. '100%'
 * @returns {number[]} - sorted ascending, e.g. [13, 30, 50, 60]
 */
export function getAvailableBoomLengths(craneType, outriggers) {
  return craneType.loadCharts
    .filter(c => c.outriggers === outriggers)
    .map(c => c.boomLength)
    .sort((a, b) => a - b);
}

/**
 * Find the matching load chart table.
 * @param {object} craneType - A CRANE_TYPES entry
 * @param {string} outriggers - e.g. '100%'
 * @param {number} boomLength - e.g. 50
 * @returns {object|null} - The matching loadChart entry or null
 */
export function findLoadChart(craneType, outriggers, boomLength) {
  return craneType.loadCharts.find(
    c => c.outriggers === outriggers && c.boomLength === boomLength
  ) || null;
}
```

- [ ] **Step 5: Commit**

```bash
git add js/fleet-data.js
git commit -m "feat: add fleet data module with 3 crane types and load charts"
```

---

### Task 2: Calculator Module with Tests

**Files:**
- Create: `js/calculator.js`
- Create: `js/calculator.test.html`

Pure calculation logic — no DOM. Test-first with browser-based test suite.

- [ ] **Step 1: Create the test file with first test case**

Create `js/calculator.test.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Calculator Tests</title>
  <style>
    body { font-family: monospace; background: #1a1a2e; color: #e0e0e0; padding: 20px; }
    .pass { color: #4CAF50; }
    .fail { color: #f44336; }
    h2 { color: #2196F3; }
    pre { background: #2a2a4a; padding: 10px; border-radius: 4px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>Calculator Tests</h1>
  <div id="results"></div>

  <script type="module">
    import { calculate } from './calculator.js';
    import { CRANE_TYPES, findLoadChart } from './fleet-data.js';

    const results = document.getElementById('results');
    let passed = 0;
    let failed = 0;

    function assert(condition, message, details) {
      if (condition) {
        passed++;
        results.innerHTML += `<div class="pass">PASS: ${message}</div>`;
      } else {
        failed++;
        results.innerHTML += `<div class="fail">FAIL: ${message}</div>`;
        if (details) results.innerHTML += `<pre>${details}</pre>`;
      }
    }

    function approx(a, b, tolerance = 1) {
      return Math.abs(a - b) <= tolerance;
    }

    // --- Test 1: Standard lift within limits ---
    const ltm1100 = CRANE_TYPES.LIEBHERR_LTM1100;
    const r1 = calculate({
      loadWeight: 20000,
      riggingWeight: 500,
      workingRadius: 10,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r1.totalLift === 20500, 'T1: totalLift = 20500', `Got: ${r1.totalLift}`);
    assert(r1.maxCapacity === 30000, 'T1: maxCapacity = 30000 at r=10, boom=50', `Got: ${r1.maxCapacity}`);
    assert(r1.effectiveCapacity === 30000, 'T1: effectiveCapacity = 30000 (no reductions)', `Got: ${r1.effectiveCapacity}`);
    assert(approx(r1.utilization, 68.3, 0.1), 'T1: utilization ~68.3%', `Got: ${r1.utilization}`);
    assert(r1.margin === 9500, 'T1: margin = 9500', `Got: ${r1.margin}`);
    assert(r1.isWithinLimits === true, 'T1: isWithinLimits = true');
    assert(r1.warnings.length === 0, 'T1: no warnings', `Got: ${JSON.stringify(r1.warnings)}`);

    // --- Test 2: Overload ---
    const r2 = calculate({
      loadWeight: 28000,
      riggingWeight: 3000,
      workingRadius: 10,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r2.totalLift === 31000, 'T2: totalLift = 31000');
    assert(r2.isWithinLimits === false, 'T2: overload detected');
    assert(r2.warnings.includes('OVERLOAD'), 'T2: OVERLOAD warning', `Got: ${JSON.stringify(r2.warnings)}`);
    assert(r2.margin === -1000, 'T2: margin = -1000', `Got: ${r2.margin}`);

    // --- Test 3: Interpolation between radius points ---
    // LTM1100, 100%, boom 50: r=10 → 30000, r=12 → 25000
    // At r=11: t = (11-10)/(12-10) = 0.5, maxLoad = 30000 + 0.5*(25000-30000) = 27500
    const r3 = calculate({
      loadWeight: 10000,
      riggingWeight: 500,
      workingRadius: 11,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r3.maxCapacity === 27500, 'T3: interpolated maxCapacity = 27500 at r=11', `Got: ${r3.maxCapacity}`);

    // --- Test 4: Radius out of range (too far) ---
    const r4 = calculate({
      loadWeight: 1000,
      riggingWeight: 100,
      workingRadius: 50,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r4.warnings.includes('RADIUS_TOO_FAR'), 'T4: RADIUS_TOO_FAR at r=50 (max=44)', `Got: ${JSON.stringify(r4.warnings)}`);
    assert(r4.maxCapacity === 0, 'T4: maxCapacity = 0 when out of range', `Got: ${r4.maxCapacity}`);

    // --- Test 5: Radius too close ---
    const r5 = calculate({
      loadWeight: 1000,
      riggingWeight: 100,
      workingRadius: 2,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r5.warnings.includes('RADIUS_TOO_CLOSE'), 'T5: RADIUS_TOO_CLOSE at r=2 (min=5)', `Got: ${JSON.stringify(r5.warnings)}`);

    // --- Test 6: Wind + terrain reductions ---
    const r6 = calculate({
      loadWeight: 10000,
      riggingWeight: 500,
      workingRadius: 10,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 0.85,
      terrainFactor: 0.85,
    });

    // effectiveCapacity = 30000 * 0.85 * 0.85 = 21675
    assert(approx(r6.effectiveCapacity, 21675), 'T6: effectiveCapacity = 21675 with reductions', `Got: ${r6.effectiveCapacity}`);
    assert(approx(r6.utilization, 48.4, 0.1), 'T6: utilization ~48.4%', `Got: ${r6.utilization}`);

    // --- Test 7: No matching table ---
    const r7 = calculate({
      loadWeight: 1000,
      riggingWeight: 100,
      workingRadius: 10,
      boomLength: 99,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r7.warnings.includes('NO_TABLE_MATCH'), 'T7: NO_TABLE_MATCH for boom=99', `Got: ${JSON.stringify(r7.warnings)}`);

    // --- Test 8: Exact radius point (no interpolation needed) ---
    // LTM1100, 100%, boom 50: r=14 → 21000
    const r8 = calculate({
      loadWeight: 15000,
      riggingWeight: 500,
      workingRadius: 14,
      boomLength: 50,
      outriggers: '100%',
      craneType: ltm1100,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r8.maxCapacity === 21000, 'T8: exact point maxCapacity = 21000 at r=14', `Got: ${r8.maxCapacity}`);

    // --- Test 9: Different crane type (Tadano) ---
    const gr1000 = CRANE_TYPES.TADANO_GR1000XL;
    const r9 = calculate({
      loadWeight: 15000,
      riggingWeight: 500,
      workingRadius: 10,
      boomLength: 36,
      outriggers: '100%',
      craneType: gr1000,
      windFactor: 1.0,
      terrainFactor: 1.0,
    });

    assert(r9.maxCapacity === 21500, 'T9: Tadano maxCapacity = 21500 at r=10, boom=36', `Got: ${r9.maxCapacity}`);
    assert(r9.isWithinLimits === true, 'T9: Tadano within limits');

    // --- Summary ---
    results.innerHTML += `<h2>Results: ${passed} passed, ${failed} failed</h2>`;
    document.title = failed === 0 ? 'PASS — Calculator Tests' : `FAIL (${failed}) — Calculator Tests`;
  </script>
</body>
</html>
```

- [ ] **Step 2: Create calculator.js with the calculate function**

Create `js/calculator.js`:

```js
// js/calculator.js — Pure calculation logic, no DOM dependencies

/**
 * Linear interpolation between load chart entries to find max capacity at a given radius.
 * @param {Array<{radius: number, maxLoad: number}>} entries - sorted by radius ascending
 * @param {number} radius - the working radius to look up
 * @returns {{maxLoad: number, warning: string|null}}
 */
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

/**
 * Calculate lift plan results.
 * @param {object} opts
 * @param {number} opts.loadWeight - kg, weight of the load
 * @param {number} opts.riggingWeight - kg, weight of rigging/hook block
 * @param {number} opts.workingRadius - m, horizontal distance from crane center to hook
 * @param {number} opts.boomLength - m, selected boom length
 * @param {string} opts.outriggers - selected outrigger extension (e.g. '100%')
 * @param {object} opts.craneType - the full crane type config from CRANE_TYPES
 * @param {number} opts.windFactor - reduction multiplier (0.0 - 1.0)
 * @param {number} opts.terrainFactor - reduction multiplier (0.0 - 1.0)
 * @returns {object} calculation results
 */
export function calculate({
  loadWeight,
  riggingWeight,
  workingRadius,
  boomLength,
  outriggers,
  craneType,
  windFactor,
  terrainFactor,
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
      maxCapacity: 0,
      effectiveCapacity: 0,
      utilization: Infinity,
      margin: -(loadWeight + riggingWeight),
      isWithinLimits: false,
      warnings,
    };
  }

  // Step 2: Interpolate capacity
  const { maxLoad, warning } = interpolateCapacity(table.entries, workingRadius);
  if (warning) {
    warnings.push(warning);
  }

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

  return {
    totalLift,
    maxCapacity,
    effectiveCapacity: Math.round(effectiveCapacity),
    utilization,
    margin,
    isWithinLimits,
    warnings,
  };
}
```

- [ ] **Step 3: Run the tests in a browser**

Run: Open `js/calculator.test.html` in a browser (or use the dev server).

```bash
cd C:\Users\HADRON_FALCON_9\crane-lift
python -m http.server 8080 &
# Open http://localhost:8080/js/calculator.test.html
```

Expected: All 9 test groups pass (title shows "PASS — Calculator Tests").

- [ ] **Step 4: Commit**

```bash
git add js/calculator.js js/calculator.test.html
git commit -m "feat: add calculator module with interpolation and test suite"
```

---

### Task 3: Internationalization Module

**Files:**
- Create: `js/i18n.js`

- [ ] **Step 1: Create i18n.js with all translation strings**

Create `js/i18n.js`:

```js
// js/i18n.js — Internationalization (IT/EN)

const STRINGS = {
  // Top bar
  app_title: { it: 'Pianificatore Sollevamenti', en: 'Crane Lift Planner' },
  btn_print: { it: 'Stampa', en: 'Print' },

  // Left panel — sections
  crane_type: { it: 'Tipo Gru', en: 'Crane Type' },
  fleet: { it: 'Flotta', en: 'Fleet' },
  plate: { it: 'Targa', en: 'Plate' },
  serial_number: { it: 'Matricola', en: 'Serial Number' },
  last_inspection: { it: 'Ultima revisione', en: 'Last Inspection' },

  // Left panel — lift info
  lift_info: { it: 'Info Sollevamento', en: 'Lift Info' },
  operator: { it: 'Operatore', en: 'Operator' },
  supervisor: { it: 'Responsabile', en: 'Supervisor' },
  date: { it: 'Data', en: 'Date' },
  site: { it: 'Cantiere', en: 'Site' },

  // Left panel — configuration
  configuration: { it: 'Configurazione', en: 'Configuration' },
  boom_length: { it: 'Lunghezza braccio', en: 'Boom Length' },
  outriggers: { it: 'Stabilizzatori', en: 'Outriggers' },
  counterweight: { it: 'Contrappeso', en: 'Counterweight' },
  wind: { it: 'Vento', en: 'Wind' },
  terrain: { it: 'Terreno', en: 'Terrain' },

  // Center panel — crane view
  crane_view: { it: 'Vista Gru', en: 'Crane View' },

  // Center panel — calculation table
  calc_table: { it: 'Calcolo', en: 'Calculation' },
  load_weight: { it: 'Peso carico', en: 'Load Weight' },
  rigging_weight: { it: 'Peso imbracatura/gancio', en: 'Rigging/Hook Weight' },
  total_lift: { it: 'Peso totale sollevamento', en: 'Total Lift Weight' },
  working_radius: { it: 'Raggio di lavoro', en: 'Working Radius' },
  hook_height: { it: 'Altezza sotto gancio', en: 'Hook Height' },
  max_capacity: { it: 'Capacità massima', en: 'Max Capacity' },
  reduction_factor: { it: 'Fattore riduzione', en: 'Reduction Factor' },
  effective_capacity: { it: 'Capacità effettiva', en: 'Effective Capacity' },
  utilization: { it: 'Utilizzo', en: 'Utilization' },

  // Right panel — results
  results: { it: 'Risultati', en: 'Results' },
  margin: { it: 'Margine', en: 'Margin' },
  within_limits: { it: 'Entro i limiti', en: 'Within Limits' },
  overload: { it: 'SOVRACCARICO', en: 'OVERLOAD' },
  radius_too_far: { it: 'RAGGIO FUORI LIMITE', en: 'RADIUS OUT OF RANGE' },
  radius_too_close: { it: 'RAGGIO TROPPO CORTO', en: 'RADIUS TOO CLOSE' },
  no_table: { it: 'TABELLA NON TROVATA', en: 'NO TABLE MATCH' },

  // Right panel — chart
  load_chart: { it: 'Diagramma di Carico', en: 'Load Chart' },
  chart_max_capacity: { it: 'Capacità max', en: 'Max capacity' },
  chart_effective: { it: 'Effettiva', en: 'Effective' },
  chart_planned: { it: 'Sollevamento', en: 'Planned lift' },

  // Print
  lift_plan: { it: 'PIANO DI SOLLEVAMENTO', en: 'LIFT PLAN' },
  crane_info: { it: 'Informazioni Gru', en: 'Crane Info' },
  load_data: { it: 'Dati Carico', en: 'Load Data' },
  result: { it: 'Risultato', en: 'Result' },
  signatures: { it: 'Firme', en: 'Signatures' },
  safety_officer: { it: 'Responsabile sicurezza', en: 'Safety Officer' },
  plan_number: { it: 'Piano N°', en: 'Plan #' },

  // Units
  kg: { it: 'kg', en: 'kg' },
  m: { it: 'm', en: 'm' },
};

let currentLang = localStorage.getItem('crane-lang') || 'it';

/**
 * Get translated string for key.
 * @param {string} key
 * @returns {string}
 */
export function t(key) {
  return STRINGS[key]?.[currentLang] || STRINGS[key]?.it || key;
}

/**
 * Get localized label from a bilingual object { it, en }.
 * @param {object} labelObj - { it: '...', en: '...' }
 * @returns {string}
 */
export function tLabel(labelObj) {
  if (typeof labelObj === 'string') return labelObj;
  return labelObj?.[currentLang] || labelObj?.it || '';
}

/**
 * Get current language.
 * @returns {string}
 */
export function getLang() {
  return currentLang;
}

/**
 * Set language and persist to localStorage.
 * @param {string} lang - 'it' or 'en'
 */
export function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('crane-lang', lang);
}

/**
 * Apply translations to all elements with data-i18n attribute.
 */
export function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add js/i18n.js
git commit -m "feat: add i18n module with IT/EN translations"
```

---

### Task 4: HTML Structure + CSS

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `start.bat`

- [ ] **Step 1: Create index.html**

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crane Lift Planner</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <!-- Top Bar -->
  <div class="topbar">
    <h1 data-i18n="app_title">Pianificatore Sollevamenti</h1>
    <div class="topbar-actions">
      <div class="lang-toggle">
        <button id="lang-it" class="lang-btn active">IT</button>
        <button id="lang-en" class="lang-btn">EN</button>
      </div>
      <button id="btn-print" class="btn-print" data-i18n="btn_print">Stampa</button>
    </div>
  </div>

  <!-- Dashboard -->
  <div class="dashboard">
    <!-- Left Panel -->
    <div class="panel-left">
      <section class="section">
        <h3 data-i18n="crane_type">Tipo Gru</h3>
        <div id="type-selector" class="type-selector"></div>
      </section>

      <section class="section">
        <h3 data-i18n="fleet">Flotta</h3>
        <div id="fleet-list" class="fleet-list"></div>
      </section>

      <section class="section">
        <h3 data-i18n="lift_info">Info Sollevamento</h3>
        <div class="form-group">
          <label data-i18n="operator">Operatore</label>
          <input type="text" id="input-operator" class="form-input">
        </div>
        <div class="form-group">
          <label data-i18n="supervisor">Responsabile</label>
          <input type="text" id="input-supervisor" class="form-input">
        </div>
        <div class="form-group">
          <label data-i18n="date">Data</label>
          <input type="date" id="input-date" class="form-input">
        </div>
        <div class="form-group">
          <label data-i18n="site">Cantiere</label>
          <input type="text" id="input-site" class="form-input">
        </div>
      </section>

      <section class="section">
        <h3 data-i18n="configuration">Configurazione</h3>
        <div class="form-group">
          <label data-i18n="outriggers">Stabilizzatori</label>
          <select id="select-outriggers" class="form-select"></select>
        </div>
        <div class="form-group">
          <label data-i18n="boom_length">Lunghezza braccio</label>
          <select id="select-boom-length" class="form-select"></select>
        </div>
        <div class="form-group">
          <label data-i18n="counterweight">Contrappeso</label>
          <span id="display-counterweight" class="display-value">—</span>
        </div>
        <div class="form-group">
          <label data-i18n="wind">Vento</label>
          <select id="select-wind" class="form-select"></select>
        </div>
        <div class="form-group">
          <label data-i18n="terrain">Terreno</label>
          <select id="select-terrain" class="form-select"></select>
        </div>
      </section>
    </div>

    <!-- Center Panel -->
    <div class="panel-center">
      <section class="section">
        <h3 data-i18n="crane_view">Vista Gru</h3>
        <div id="crane-view-container" class="crane-view-container"></div>
      </section>

      <section class="section">
        <h3 data-i18n="calc_table">Calcolo</h3>
        <table class="calc-table">
          <tbody>
            <tr>
              <td data-i18n="load_weight">Peso carico</td>
              <td class="calc-value"><input type="number" id="input-load-weight" class="calc-input" min="0" step="100" value="0"> <span class="unit">kg</span></td>
            </tr>
            <tr>
              <td data-i18n="rigging_weight">Peso imbracatura/gancio</td>
              <td class="calc-value"><input type="number" id="input-rigging-weight" class="calc-input" min="0" step="50" value="0"> <span class="unit">kg</span></td>
            </tr>
            <tr class="calc-row-bold">
              <td data-i18n="total_lift">Peso totale sollevamento</td>
              <td class="calc-value"><span id="display-total-lift">0</span> <span class="unit">kg</span></td>
            </tr>
            <tr class="calc-row-separator">
              <td data-i18n="working_radius">Raggio di lavoro</td>
              <td class="calc-value"><input type="number" id="input-working-radius" class="calc-input" min="0" step="0.5" value="0"> <span class="unit">m</span></td>
            </tr>
            <tr>
              <td data-i18n="hook_height">Altezza sotto gancio</td>
              <td class="calc-value"><input type="number" id="input-hook-height" class="calc-input" min="0" step="0.5" value="0"> <span class="unit">m</span></td>
            </tr>
            <tr class="calc-row-separator">
              <td data-i18n="max_capacity">Capacità massima</td>
              <td class="calc-value calc-auto"><span id="display-max-capacity">—</span> <span class="unit">kg</span></td>
            </tr>
            <tr>
              <td data-i18n="reduction_factor">Fattore riduzione</td>
              <td class="calc-value calc-auto"><span id="display-reduction">—</span></td>
            </tr>
            <tr>
              <td data-i18n="effective_capacity">Capacità effettiva</td>
              <td class="calc-value calc-auto"><span id="display-effective-capacity">—</span> <span class="unit">kg</span></td>
            </tr>
            <tr class="calc-row-bold">
              <td data-i18n="utilization">Utilizzo</td>
              <td class="calc-value calc-auto"><span id="display-utilization">—</span></td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <!-- Right Panel -->
    <div class="panel-right">
      <div id="warning-banner" class="warning-banner hidden"></div>

      <section class="section">
        <h3 data-i18n="results">Risultati</h3>
        <div class="result-cards">
          <div class="result-card">
            <div class="result-label" data-i18n="max_capacity">Capacità massima</div>
            <div class="result-value" id="card-max-capacity">—</div>
            <div class="result-unit">kg</div>
          </div>
          <div class="result-card">
            <div class="result-label" data-i18n="total_lift">Peso totale</div>
            <div class="result-value" id="card-total-lift">—</div>
            <div class="result-unit">kg</div>
          </div>
          <div class="result-card">
            <div class="result-label" data-i18n="utilization">Utilizzo</div>
            <div class="result-value" id="card-utilization">—</div>
          </div>
          <div class="result-card">
            <div class="result-label" data-i18n="margin">Margine</div>
            <div class="result-value" id="card-margin">—</div>
            <div class="result-unit">kg</div>
          </div>
        </div>
      </section>

      <section class="section">
        <h3 data-i18n="load_chart">Diagramma di Carico</h3>
        <div class="chart-container">
          <canvas id="load-chart-canvas"></canvas>
        </div>
      </section>
    </div>
  </div>

  <!-- Print-only section (hidden on screen) -->
  <div class="print-only" id="print-section">
    <div class="print-header">
      <h1 data-i18n="lift_plan">PIANO DI SOLLEVAMENTO</h1>
      <div class="print-meta">
        <span data-i18n="plan_number">Piano N°</span> <span id="print-plan-number"></span>
        | <span data-i18n="date">Data</span>: <span id="print-date"></span>
        | <span data-i18n="site">Cantiere</span>: <span id="print-site"></span>
      </div>
    </div>
    <div class="print-body">
      <div class="print-crane-info">
        <h3 data-i18n="crane_info">Informazioni Gru</h3>
        <div id="print-crane-details"></div>
      </div>
      <div class="print-two-col">
        <div class="print-config">
          <h3 data-i18n="configuration">Configurazione</h3>
          <div id="print-config-details"></div>
        </div>
        <div class="print-load">
          <h3 data-i18n="load_data">Dati Carico</h3>
          <div id="print-load-details"></div>
        </div>
      </div>
      <div class="print-result">
        <h3 data-i18n="result">Risultato</h3>
        <div id="print-result-details"></div>
      </div>
      <div class="print-chart">
        <canvas id="print-chart-canvas"></canvas>
      </div>
      <div class="print-signatures">
        <h3 data-i18n="signatures">Firme</h3>
        <div class="signature-lines">
          <div class="signature-line">
            <span data-i18n="operator">Operatore</span>: __________________ <span data-i18n="date">Data</span>: __________
          </div>
          <div class="signature-line">
            <span data-i18n="supervisor">Responsabile</span>: __________________ <span data-i18n="date">Data</span>: __________
          </div>
          <div class="signature-line">
            <span data-i18n="safety_officer">Responsabile sicurezza</span>: __________________ <span data-i18n="date">Data</span>: __________
          </div>
        </div>
      </div>
    </div>
  </div>

  <script type="module" src="js/ui.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create css/style.css**

Create `css/style.css`:

```css
/* css/style.css — Crane Lift Planner */

/* === CSS Variables === */
:root {
  --bg-primary: #12121f;
  --bg-secondary: #1a1a2e;
  --bg-card: #2a2a4a;
  --bg-topbar: #1a237e;
  --bg-input: #3a3a5a;
  --text-primary: #e0e0e0;
  --text-secondary: #aaa;
  --text-muted: #666;
  --status-ok: #4CAF50;
  --status-warn: #FF9800;
  --status-error: #f44336;
  --status-info: #2196F3;
  --border-color: #3a3a5a;
  --radius: 6px;
}

/* === Reset === */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 13px;
  color: var(--text-primary);
  background: var(--bg-primary);
  line-height: 1.4;
}

/* === Top Bar === */
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--bg-topbar);
  padding: 8px 20px;
  color: #fff;
}

.topbar h1 {
  font-size: 16px;
  font-weight: 600;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.lang-toggle {
  display: flex;
  gap: 2px;
}

.lang-btn {
  background: rgba(255,255,255,0.15);
  border: none;
  color: #ccc;
  padding: 4px 10px;
  font-size: 11px;
  cursor: pointer;
  border-radius: 3px;
  font-weight: 600;
}

.lang-btn.active {
  background: rgba(255,255,255,0.35);
  color: #fff;
}

.btn-print {
  background: rgba(255,255,255,0.15);
  border: none;
  color: #fff;
  padding: 4px 14px;
  font-size: 12px;
  cursor: pointer;
  border-radius: 3px;
}

.btn-print:hover {
  background: rgba(255,255,255,0.25);
}

/* === Dashboard Grid === */
.dashboard {
  display: grid;
  grid-template-columns: 220px 1fr 1fr;
  gap: 16px;
  padding: 16px;
  min-height: calc(100vh - 42px);
}

/* === Panels === */
.panel-left,
.panel-center,
.panel-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* === Sections === */
.section {
  background: var(--bg-secondary);
  border-radius: var(--radius);
  padding: 12px;
}

.section h3 {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

/* === Type Selector === */
.type-selector {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.type-btn {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 6px 10px;
  font-size: 11px;
  cursor: pointer;
  border-radius: 4px;
  text-align: left;
  transition: background 0.15s;
}

.type-btn:hover {
  background: #3a3a5a;
}

.type-btn.active {
  background: var(--bg-topbar);
  border-color: var(--status-info);
  color: #fff;
}

/* === Fleet List === */
.fleet-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fleet-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 6px 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.fleet-card:hover {
  background: #3a3a5a;
}

.fleet-card.active {
  border-color: var(--status-info);
  background: rgba(33, 150, 243, 0.15);
}

.fleet-card .fleet-plate {
  font-weight: 600;
  font-size: 12px;
}

.fleet-card .fleet-serial {
  font-size: 10px;
  color: var(--text-secondary);
}

.fleet-card .fleet-inspection {
  font-size: 10px;
  color: var(--text-muted);
}

/* === Form Elements === */
.form-group {
  margin-bottom: 6px;
}

.form-group label {
  display: block;
  font-size: 11px;
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.form-input,
.form-select {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 4px 6px;
  font-size: 12px;
  border-radius: 3px;
}

.form-select {
  cursor: pointer;
}

.display-value {
  display: block;
  font-size: 12px;
  color: var(--text-primary);
  padding: 4px 0;
  font-weight: 600;
}

/* === Crane View === */
.crane-view-container {
  background: var(--bg-primary);
  border-radius: 4px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

/* === Calculation Table === */
.calc-table {
  width: 100%;
  border-collapse: collapse;
}

.calc-table td {
  padding: 5px 6px;
  border-bottom: 1px solid var(--border-color);
  font-size: 12px;
}

.calc-table td:first-child {
  color: var(--text-secondary);
  width: 55%;
}

.calc-value {
  text-align: right;
  white-space: nowrap;
}

.calc-input {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 3px 6px;
  font-size: 12px;
  border-radius: 3px;
  width: 80px;
  text-align: right;
}

.calc-input:focus {
  outline: none;
  border-color: var(--status-info);
}

.unit {
  font-size: 10px;
  color: var(--text-muted);
}

.calc-row-bold td {
  font-weight: 600;
  color: var(--text-primary) !important;
}

.calc-row-separator td {
  border-top: 2px solid var(--border-color);
}

.calc-auto {
  color: var(--status-info);
}

/* === Warning Banner === */
.warning-banner {
  background: var(--status-error);
  color: #fff;
  font-weight: 700;
  text-align: center;
  padding: 10px;
  border-radius: var(--radius);
  font-size: 14px;
  letter-spacing: 1px;
}

.warning-banner.hidden {
  display: none;
}

/* === Result Cards === */
.result-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.result-card {
  background: var(--bg-card);
  border-radius: 4px;
  padding: 10px;
  text-align: center;
}

.result-label {
  font-size: 10px;
  color: var(--text-secondary);
  text-transform: uppercase;
  margin-bottom: 4px;
}

.result-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.result-unit {
  font-size: 10px;
  color: var(--text-muted);
}

.result-value.status-ok { color: var(--status-ok); }
.result-value.status-warn { color: var(--status-warn); }
.result-value.status-error { color: var(--status-error); }

/* === Chart Container === */
.chart-container {
  background: var(--bg-primary);
  border-radius: 4px;
  padding: 8px;
}

.chart-container canvas {
  width: 100%;
  height: 250px;
}

/* === Responsive === */
@media (max-width: 1024px) {
  .dashboard {
    grid-template-columns: 1fr 1fr;
  }
  .panel-left {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
}

@media (max-width: 768px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
  .panel-left {
    grid-template-columns: 1fr;
  }
}

/* === Print-Only Section (hidden on screen) === */
.print-only {
  display: none;
}

/* === Print Styles === */
@media print {
  body {
    background: #fff;
    color: #000;
    font-size: 11px;
  }

  .topbar,
  .dashboard {
    display: none !important;
  }

  .print-only {
    display: block !important;
    padding: 20px;
  }

  .print-header {
    text-align: center;
    border-bottom: 2px solid #000;
    padding-bottom: 10px;
    margin-bottom: 15px;
  }

  .print-header h1 {
    font-size: 18px;
    margin-bottom: 5px;
  }

  .print-meta {
    font-size: 11px;
    color: #333;
  }

  .print-body h3 {
    font-size: 12px;
    font-weight: 700;
    border-bottom: 1px solid #ccc;
    padding-bottom: 3px;
    margin: 12px 0 6px;
  }

  .print-two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  .print-crane-info,
  .print-config,
  .print-load,
  .print-result {
    page-break-inside: avoid;
  }

  .print-result {
    margin-top: 10px;
    padding: 8px;
    border: 2px solid #000;
    border-radius: 4px;
  }

  .print-chart {
    margin-top: 15px;
    page-break-inside: avoid;
  }

  .print-chart canvas {
    width: 100%;
    height: 200px;
  }

  .print-signatures {
    margin-top: 30px;
    page-break-inside: avoid;
  }

  .signature-line {
    padding: 15px 0;
    border-bottom: 1px solid #ccc;
    font-size: 12px;
  }
}
```

- [ ] **Step 3: Create start.bat**

Create `start.bat`:

```bat
@echo off
echo Launching Crane Lift Planner...
start http://localhost:8080
python -m http.server 8080
```

- [ ] **Step 4: Commit**

```bash
git add index.html css/style.css start.bat
git commit -m "feat: add HTML structure, CSS dark theme, and dev server"
```

---

### Task 5: Load Chart Canvas Diagram

**Files:**
- Create: `js/load-chart.js`

- [ ] **Step 1: Create load-chart.js**

Create `js/load-chart.js`:

```js
// js/load-chart.js — Canvas rendering for the load chart diagram

/**
 * Render the load chart diagram on a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} opts
 * @param {Array<{radius: number, maxLoad: number}>} opts.entries - load chart data points
 * @param {number} opts.workingRadius - current working radius (m)
 * @param {number} opts.totalLift - total lift weight (kg)
 * @param {number} opts.effectiveCapacity - after reductions (kg)
 * @param {number} opts.windFactor - wind reduction factor
 * @param {number} opts.terrainFactor - terrain reduction factor
 * @param {boolean} opts.isWithinLimits
 * @param {boolean} [opts.printMode=false]
 */
export function renderLoadChart(canvas, opts) {
  const {
    entries,
    workingRadius,
    totalLift,
    effectiveCapacity,
    windFactor,
    terrainFactor,
    isWithinLimits,
    printMode = false,
  } = opts;

  if (!entries || entries.length === 0) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // Colors
  const bgColor = printMode ? '#ffffff' : '#12121f';
  const gridColor = printMode ? '#ccc' : '#333';
  const textColor = printMode ? '#333' : '#999';
  const curveColor = '#4CAF50';
  const effectiveColor = '#FF9800';
  const safeAreaColor = printMode ? 'rgba(76,175,80,0.10)' : 'rgba(76,175,80,0.15)';

  // Margins
  const margin = { top: 15, right: 15, bottom: 35, left: 55 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  // Data ranges
  const maxRadius = entries[entries.length - 1].radius;
  const maxLoad = entries[0].maxLoad;
  const radiusMin = 0;
  const radiusMax = Math.ceil(maxRadius / 5) * 5;
  const loadMin = 0;
  const loadMax = Math.ceil(maxLoad / 10000) * 10000;

  // Coordinate conversion
  function toX(radius) { return margin.left + (radius - radiusMin) / (radiusMax - radiusMin) * plotW; }
  function toY(load) { return margin.top + plotH - (load - loadMin) / (loadMax - loadMin) * plotH; }

  // Clear
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Grid lines — vertical (radius)
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 0.5;
  ctx.font = '10px -apple-system, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  const radiusStep = radiusMax <= 20 ? 2 : radiusMax <= 40 ? 5 : 10;
  for (let r = 0; r <= radiusMax; r += radiusStep) {
    const x = toX(r);
    ctx.beginPath();
    ctx.moveTo(x, margin.top);
    ctx.lineTo(x, margin.top + plotH);
    ctx.stroke();
    ctx.fillText(`${r}`, x, height - margin.bottom + 14);
  }

  // Grid lines — horizontal (load)
  ctx.textAlign = 'right';
  const loadStep = loadMax <= 30000 ? 5000 : loadMax <= 60000 ? 10000 : 20000;
  for (let l = 0; l <= loadMax; l += loadStep) {
    const y = toY(l);
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(margin.left + plotW, y);
    ctx.stroke();
    if (l > 0) {
      ctx.fillText(`${(l / 1000).toFixed(0)}t`, margin.left - 5, y + 3);
    }
  }

  // Axis labels
  ctx.textAlign = 'center';
  ctx.fillText('m', margin.left + plotW / 2, height - 3);
  ctx.save();
  ctx.translate(12, margin.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('t', 0, 0);
  ctx.restore();

  // Safe zone fill — area under capacity curve
  ctx.beginPath();
  ctx.moveTo(toX(entries[0].radius), toY(0));
  for (const e of entries) {
    ctx.lineTo(toX(e.radius), toY(e.maxLoad));
  }
  ctx.lineTo(toX(entries[entries.length - 1].radius), toY(0));
  ctx.closePath();
  ctx.fillStyle = safeAreaColor;
  ctx.fill();

  // Capacity curve (solid green)
  ctx.beginPath();
  ctx.moveTo(toX(entries[0].radius), toY(entries[0].maxLoad));
  for (let i = 1; i < entries.length; i++) {
    ctx.lineTo(toX(entries[i].radius), toY(entries[i].maxLoad));
  }
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Effective capacity curve (dashed orange) — only when reductions active
  const reductionFactor = windFactor * terrainFactor;
  if (reductionFactor < 1.0) {
    ctx.beginPath();
    ctx.moveTo(toX(entries[0].radius), toY(entries[0].maxLoad * reductionFactor));
    for (let i = 1; i < entries.length; i++) {
      ctx.lineTo(toX(entries[i].radius), toY(entries[i].maxLoad * reductionFactor));
    }
    ctx.strokeStyle = effectiveColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Vertical reference line at working radius
  if (workingRadius > 0 && workingRadius <= radiusMax) {
    const refX = toX(workingRadius);
    ctx.beginPath();
    ctx.moveTo(refX, margin.top);
    ctx.lineTo(refX, margin.top + plotH);
    ctx.strokeStyle = printMode ? '#999' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Planned lift point — triangle
  if (workingRadius > 0 && totalLift > 0) {
    const px = toX(workingRadius);
    const py = toY(totalLift);
    const pointColor = isWithinLimits ? curveColor : '#f44336';
    const size = 7;

    ctx.beginPath();
    ctx.moveTo(px, py - size);
    ctx.lineTo(px - size, py + size);
    ctx.lineTo(px + size, py + size);
    ctx.closePath();
    ctx.fillStyle = pointColor;
    ctx.fill();
    ctx.strokeStyle = printMode ? '#000' : '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Legend
  const legendY = height - 5;
  const legendStartX = margin.left;
  ctx.font = '9px -apple-system, sans-serif';
  ctx.fillStyle = textColor;

  // Max capacity legend
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(legendStartX, legendY - 3);
  ctx.lineTo(legendStartX + 15, legendY - 3);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillText('Max', legendStartX + 18, legendY);

  // Effective legend (only if reductions active)
  if (reductionFactor < 1.0) {
    ctx.strokeStyle = effectiveColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(legendStartX + 50, legendY - 3);
    ctx.lineTo(legendStartX + 65, legendY - 3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText('Eff.', legendStartX + 68, legendY);
  }

  // Planned lift legend
  const triX = reductionFactor < 1.0 ? legendStartX + 100 : legendStartX + 50;
  ctx.beginPath();
  ctx.moveTo(triX + 4, legendY - 7);
  ctx.lineTo(triX, legendY);
  ctx.lineTo(triX + 8, legendY);
  ctx.closePath();
  ctx.fillStyle = curveColor;
  ctx.fill();
  ctx.fillStyle = textColor;
  ctx.fillText('Lift', triX + 12, legendY);
}
```

- [ ] **Step 2: Commit**

```bash
git add js/load-chart.js
git commit -m "feat: add load chart canvas renderer"
```

---

### Task 6: SVG Crane Side-View

**Files:**
- Create: `img/ltm1100.svg`
- Create: `img/ltm1060.svg`
- Create: `img/gr1000xl.svg`
- Create: `js/crane-view.js`

- [ ] **Step 1: Create Liebherr LTM 1100 SVG**

Create `img/ltm1100.svg` — detailed mobile crane side view with named groups:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <!-- Ground line -->
  <line id="ground" x1="0" y1="430" x2="800" y2="430" stroke="#555" stroke-width="2"/>

  <!-- Outriggers -->
  <g id="outriggers">
    <!-- Left outrigger -->
    <rect x="80" y="390" width="8" height="40" fill="#666"/>
    <rect x="65" y="425" width="38" height="8" rx="2" fill="#777"/>
    <!-- Right outrigger -->
    <rect x="340" y="390" width="8" height="40" fill="#666"/>
    <rect x="325" y="425" width="38" height="8" rx="2" fill="#777"/>
  </g>

  <!-- Body / Carrier -->
  <g id="body">
    <!-- Chassis -->
    <rect x="90" y="365" width="260" height="30" rx="3" fill="#4a4a4a"/>
    <!-- Wheel axles -->
    <g fill="#555">
      <circle cx="130" cy="410" r="18"/>
      <circle cx="130" cy="410" r="12" fill="#3a3a3a"/>
      <circle cx="175" cy="410" r="18"/>
      <circle cx="175" cy="410" r="12" fill="#3a3a3a"/>
      <circle cx="270" cy="410" r="18"/>
      <circle cx="270" cy="410" r="12" fill="#3a3a3a"/>
      <circle cx="315" cy="410" r="18"/>
      <circle cx="315" cy="410" r="12" fill="#3a3a3a"/>
    </g>
    <!-- Superstructure / turntable -->
    <rect x="140" y="310" width="160" height="55" rx="4" fill="#4a4a4a"/>
    <!-- Counterweight -->
    <rect x="140" y="315" width="50" height="45" rx="3" fill="#5a5a5a"/>
    <text x="165" y="342" font-size="10" fill="#aaa" text-anchor="middle" id="cw-label">CW</text>
    <!-- Cab -->
    <rect x="255" y="300" width="45" height="40" rx="3" fill="#4a4a4a"/>
    <rect x="260" y="305" width="18" height="15" rx="1" fill="#446"/>
    <rect x="282" y="305" width="12" height="15" rx="1" fill="#446"/>
    <!-- Slew ring -->
    <circle cx="220" cy="335" r="8" fill="#555" stroke="#666" stroke-width="2"/>
  </g>

  <!-- Boom (pivot at slew ring: 220, 335) -->
  <g id="boom" transform-origin="220 335">
    <!-- Main boom structure — telescopic sections -->
    <rect x="220" y="325" width="350" height="20" rx="2" fill="#F5A623" opacity="0.9"/>
    <!-- Lattice pattern -->
    <g stroke="#D4911A" stroke-width="1">
      <line x1="240" y1="326" x2="260" y2="344"/>
      <line x1="260" y1="326" x2="240" y2="344"/>
      <line x1="270" y1="326" x2="290" y2="344"/>
      <line x1="290" y1="326" x2="270" y2="344"/>
      <line x1="300" y1="326" x2="320" y2="344"/>
      <line x1="320" y1="326" x2="300" y2="344"/>
      <line x1="330" y1="326" x2="350" y2="344"/>
      <line x1="350" y1="326" x2="330" y2="344"/>
      <line x1="360" y1="326" x2="380" y2="344"/>
      <line x1="380" y1="326" x2="360" y2="344"/>
      <line x1="390" y1="326" x2="410" y2="344"/>
      <line x1="410" y1="326" x2="390" y2="344"/>
      <line x1="420" y1="326" x2="440" y2="344"/>
      <line x1="440" y1="326" x2="420" y2="344"/>
      <line x1="450" y1="326" x2="470" y2="344"/>
      <line x1="470" y1="326" x2="450" y2="344"/>
      <line x1="480" y1="326" x2="500" y2="344"/>
      <line x1="500" y1="326" x2="480" y2="344"/>
      <line x1="510" y1="326" x2="530" y2="344"/>
      <line x1="530" y1="326" x2="510" y2="344"/>
      <line x1="540" y1="326" x2="560" y2="344"/>
      <line x1="560" y1="326" x2="540" y2="344"/>
    </g>
    <!-- Boom tip / sheave -->
    <circle cx="570" cy="335" r="6" fill="#D4911A" stroke="#B8800A" stroke-width="1.5"/>
  </g>

  <!-- Hook line (dynamic — updated by JS) -->
  <g id="hook-line">
    <line x1="570" y1="341" x2="570" y2="420" stroke="#aaa" stroke-width="1.5"/>
    <!-- Hook block -->
    <rect x="562" y="415" width="16" height="12" rx="2" fill="#888"/>
    <path d="M566 427 Q570 435 574 427" stroke="#888" stroke-width="2" fill="none"/>
  </g>

  <!-- Dimension lines (dynamic — updated by JS) -->
  <g id="radius-line">
    <!-- Horizontal arrow from crane center to hook -->
  </g>
  <g id="height-line">
    <!-- Vertical arrow from ground to hook -->
  </g>
</svg>
```

- [ ] **Step 2: Create Liebherr LTM 1060 SVG**

Create `img/ltm1060.svg` — smaller 3-axle mobile crane:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <line id="ground" x1="0" y1="430" x2="800" y2="430" stroke="#555" stroke-width="2"/>

  <g id="outriggers">
    <rect x="100" y="390" width="8" height="40" fill="#666"/>
    <rect x="85" y="425" width="38" height="8" rx="2" fill="#777"/>
    <rect x="310" y="390" width="8" height="40" fill="#666"/>
    <rect x="295" y="425" width="38" height="8" rx="2" fill="#777"/>
  </g>

  <g id="body">
    <rect x="110" y="370" width="210" height="25" rx="3" fill="#4a4a4a"/>
    <g fill="#555">
      <circle cx="145" cy="410" r="16"/>
      <circle cx="145" cy="410" r="10" fill="#3a3a3a"/>
      <circle cx="185" cy="410" r="16"/>
      <circle cx="185" cy="410" r="10" fill="#3a3a3a"/>
      <circle cx="280" cy="410" r="16"/>
      <circle cx="280" cy="410" r="10" fill="#3a3a3a"/>
    </g>
    <rect x="155" y="320" width="130" height="50" rx="4" fill="#4a4a4a"/>
    <rect x="155" y="325" width="40" height="40" rx="3" fill="#5a5a5a"/>
    <text x="175" y="349" font-size="9" fill="#aaa" text-anchor="middle" id="cw-label">CW</text>
    <rect x="245" y="310" width="40" height="35" rx="3" fill="#4a4a4a"/>
    <rect x="249" y="314" width="15" height="12" rx="1" fill="#446"/>
    <rect x="268" y="314" width="11" height="12" rx="1" fill="#446"/>
    <circle cx="215" cy="345" r="7" fill="#555" stroke="#666" stroke-width="2"/>
  </g>

  <g id="boom" transform-origin="215 345">
    <rect x="215" y="336" width="300" height="18" rx="2" fill="#F5A623" opacity="0.9"/>
    <g stroke="#D4911A" stroke-width="1">
      <line x1="230" y1="337" x2="248" y2="353"/>
      <line x1="248" y1="337" x2="230" y2="353"/>
      <line x1="256" y1="337" x2="274" y2="353"/>
      <line x1="274" y1="337" x2="256" y2="353"/>
      <line x1="282" y1="337" x2="300" y2="353"/>
      <line x1="300" y1="337" x2="282" y2="353"/>
      <line x1="308" y1="337" x2="326" y2="353"/>
      <line x1="326" y1="337" x2="308" y2="353"/>
      <line x1="334" y1="337" x2="352" y2="353"/>
      <line x1="352" y1="337" x2="334" y2="353"/>
      <line x1="360" y1="337" x2="378" y2="353"/>
      <line x1="378" y1="337" x2="360" y2="353"/>
      <line x1="386" y1="337" x2="404" y2="353"/>
      <line x1="404" y1="337" x2="386" y2="353"/>
      <line x1="412" y1="337" x2="430" y2="353"/>
      <line x1="430" y1="337" x2="412" y2="353"/>
      <line x1="438" y1="337" x2="456" y2="353"/>
      <line x1="456" y1="337" x2="438" y2="353"/>
      <line x1="464" y1="337" x2="482" y2="353"/>
      <line x1="482" y1="337" x2="464" y2="353"/>
    </g>
    <circle cx="515" cy="345" r="5" fill="#D4911A" stroke="#B8800A" stroke-width="1.5"/>
  </g>

  <g id="hook-line">
    <line x1="515" y1="350" x2="515" y2="420" stroke="#aaa" stroke-width="1.5"/>
    <rect x="508" y="415" width="14" height="10" rx="2" fill="#888"/>
    <path d="M511 425 Q515 432 519 425" stroke="#888" stroke-width="2" fill="none"/>
  </g>

  <g id="radius-line"></g>
  <g id="height-line"></g>
</svg>
```

- [ ] **Step 3: Create Tadano GR-1000XL SVG**

Create `img/gr1000xl.svg` — rough terrain crane with larger tires:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <line id="ground" x1="0" y1="430" x2="800" y2="430" stroke="#555" stroke-width="2"/>

  <g id="outriggers">
    <rect x="85" y="380" width="8" height="50" fill="#666"/>
    <rect x="70" y="425" width="38" height="8" rx="2" fill="#777"/>
    <rect x="335" y="380" width="8" height="50" fill="#666"/>
    <rect x="320" y="425" width="38" height="8" rx="2" fill="#777"/>
  </g>

  <g id="body">
    <rect x="95" y="355" width="240" height="35" rx="4" fill="#4a4a4a"/>
    <!-- Large rough terrain tires -->
    <g fill="#555">
      <circle cx="140" cy="408" r="22"/>
      <circle cx="140" cy="408" r="14" fill="#3a3a3a"/>
      <circle cx="140" cy="408" r="6" fill="#444"/>
      <circle cx="290" cy="408" r="22"/>
      <circle cx="290" cy="408" r="14" fill="#3a3a3a"/>
      <circle cx="290" cy="408" r="6" fill="#444"/>
    </g>
    <rect x="145" y="305" width="150" height="50" rx="4" fill="#4a4a4a"/>
    <rect x="145" y="310" width="45" height="40" rx="3" fill="#5a5a5a"/>
    <text x="167" y="335" font-size="9" fill="#aaa" text-anchor="middle" id="cw-label">CW</text>
    <rect x="250" y="295" width="45" height="38" rx="3" fill="#4a4a4a"/>
    <rect x="255" y="300" width="16" height="13" rx="1" fill="#446"/>
    <rect x="275" y="300" width="12" height="13" rx="1" fill="#446"/>
    <circle cx="215" cy="330" r="8" fill="#555" stroke="#666" stroke-width="2"/>
  </g>

  <g id="boom" transform-origin="215 330">
    <rect x="215" y="321" width="330" height="18" rx="2" fill="#F5A623" opacity="0.9"/>
    <g stroke="#D4911A" stroke-width="1">
      <line x1="230" y1="322" x2="250" y2="338"/>
      <line x1="250" y1="322" x2="230" y2="338"/>
      <line x1="258" y1="322" x2="278" y2="338"/>
      <line x1="278" y1="322" x2="258" y2="338"/>
      <line x1="286" y1="322" x2="306" y2="338"/>
      <line x1="306" y1="322" x2="286" y2="338"/>
      <line x1="314" y1="322" x2="334" y2="338"/>
      <line x1="334" y1="322" x2="314" y2="338"/>
      <line x1="342" y1="322" x2="362" y2="338"/>
      <line x1="362" y1="322" x2="342" y2="338"/>
      <line x1="370" y1="322" x2="390" y2="338"/>
      <line x1="390" y1="322" x2="370" y2="338"/>
      <line x1="398" y1="322" x2="418" y2="338"/>
      <line x1="418" y1="322" x2="398" y2="338"/>
      <line x1="426" y1="322" x2="446" y2="338"/>
      <line x1="446" y1="322" x2="426" y2="338"/>
      <line x1="454" y1="322" x2="474" y2="338"/>
      <line x1="474" y1="322" x2="454" y2="338"/>
      <line x1="482" y1="322" x2="502" y2="338"/>
      <line x1="502" y1="322" x2="482" y2="338"/>
      <line x1="510" y1="322" x2="530" y2="338"/>
      <line x1="530" y1="322" x2="510" y2="338"/>
    </g>
    <circle cx="545" cy="330" r="6" fill="#D4911A" stroke="#B8800A" stroke-width="1.5"/>
  </g>

  <g id="hook-line">
    <line x1="545" y1="336" x2="545" y2="420" stroke="#aaa" stroke-width="1.5"/>
    <rect x="537" y="415" width="16" height="12" rx="2" fill="#888"/>
    <path d="M541 427 Q545 435 549 427" stroke="#888" stroke-width="2" fill="none"/>
  </g>

  <g id="radius-line"></g>
  <g id="height-line"></g>
</svg>
```

- [ ] **Step 4: Create crane-view.js**

Create `js/crane-view.js`:

```js
// js/crane-view.js — SVG crane visualization with animated boom

const SVG_NS = 'http://www.w3.org/2000/svg';

// Pivot points per crane type (x, y in SVG viewBox coordinates)
const PIVOT_POINTS = {
  LTM1100: { x: 220, y: 335, boomLength: 350, groundY: 430 },
  LTM1060: { x: 215, y: 345, boomLength: 300, groundY: 430 },
  GR1000XL: { x: 215, y: 330, boomLength: 330, groundY: 430 },
};

let currentSvgDoc = null;

/**
 * Load and display the crane SVG in the container.
 * @param {HTMLElement} container
 * @param {string} svgFile - path to SVG file (e.g. 'img/ltm1100.svg')
 * @returns {Promise<void>}
 */
export async function loadCraneSvg(container, svgFile) {
  container.innerHTML = '';
  try {
    const response = await fetch(svgFile);
    const svgText = await response.text();
    container.innerHTML = svgText;
    currentSvgDoc = container.querySelector('svg');
    if (currentSvgDoc) {
      currentSvgDoc.style.width = '100%';
      currentSvgDoc.style.height = '100%';
    }
  } catch (e) {
    container.innerHTML = `<p style="color:#666;text-align:center;padding:40px;">SVG not found: ${svgFile}</p>`;
    currentSvgDoc = null;
  }
}

/**
 * Update the crane view: rotate boom, update hook line and dimension lines.
 * @param {string} craneId - e.g. 'LTM1100'
 * @param {number} workingRadius - meters
 * @param {number} boomLength - meters (selected boom length)
 */
export function updateCraneView(craneId, workingRadius, boomLength) {
  if (!currentSvgDoc) return;

  const pivot = PIVOT_POINTS[craneId];
  if (!pivot) return;

  const boomGroup = currentSvgDoc.querySelector('#boom');
  if (!boomGroup) return;

  // Calculate boom angle from horizontal
  // angle = arccos(radius / boomLength), clamped
  let angle = 0;
  if (boomLength > 0 && workingRadius > 0) {
    const ratio = Math.min(workingRadius / boomLength, 1);
    angle = -(Math.acos(ratio) * 180 / Math.PI);
  }

  boomGroup.setAttribute('transform', `rotate(${angle} ${pivot.x} ${pivot.y})`);

  // Calculate boom tip position after rotation
  const angleRad = angle * Math.PI / 180;
  const svgBoomLen = pivot.boomLength;
  const tipX = pivot.x + svgBoomLen * Math.cos(angleRad);
  const tipY = pivot.y + svgBoomLen * Math.sin(angleRad);

  // Update hook line
  const hookGroup = currentSvgDoc.querySelector('#hook-line');
  if (hookGroup) {
    hookGroup.innerHTML = '';
    // Cable from boom tip to ground
    const cable = document.createElementNS(SVG_NS, 'line');
    cable.setAttribute('x1', tipX);
    cable.setAttribute('y1', tipY + 6);
    cable.setAttribute('x2', tipX);
    cable.setAttribute('y2', pivot.groundY - 10);
    cable.setAttribute('stroke', '#aaa');
    cable.setAttribute('stroke-width', '1.5');
    hookGroup.appendChild(cable);

    // Hook block
    const block = document.createElementNS(SVG_NS, 'rect');
    block.setAttribute('x', tipX - 8);
    block.setAttribute('y', pivot.groundY - 15);
    block.setAttribute('width', '16');
    block.setAttribute('height', '12');
    block.setAttribute('rx', '2');
    block.setAttribute('fill', '#888');
    hookGroup.appendChild(block);

    // Hook curve
    const hook = document.createElementNS(SVG_NS, 'path');
    hook.setAttribute('d', `M${tipX - 4} ${pivot.groundY - 3} Q${tipX} ${pivot.groundY + 5} ${tipX + 4} ${pivot.groundY - 3}`);
    hook.setAttribute('stroke', '#888');
    hook.setAttribute('stroke-width', '2');
    hook.setAttribute('fill', 'none');
    hookGroup.appendChild(hook);
  }

  // Update radius dimension line
  const radiusGroup = currentSvgDoc.querySelector('#radius-line');
  if (radiusGroup) {
    radiusGroup.innerHTML = '';
    if (workingRadius > 0) {
      const y = pivot.groundY + 18;
      // Line
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', pivot.x);
      line.setAttribute('y1', y);
      line.setAttribute('x2', tipX);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', '#fff');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 3');
      radiusGroup.appendChild(line);

      // Arrowheads
      const arrow1 = document.createElementNS(SVG_NS, 'polygon');
      arrow1.setAttribute('points', `${pivot.x},${y} ${pivot.x + 6},${y - 3} ${pivot.x + 6},${y + 3}`);
      arrow1.setAttribute('fill', '#fff');
      radiusGroup.appendChild(arrow1);

      const arrow2 = document.createElementNS(SVG_NS, 'polygon');
      arrow2.setAttribute('points', `${tipX},${y} ${tipX - 6},${y - 3} ${tipX - 6},${y + 3}`);
      arrow2.setAttribute('fill', '#fff');
      radiusGroup.appendChild(arrow2);

      // Label
      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', (pivot.x + tipX) / 2);
      label.setAttribute('y', y + 14);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', '12');
      label.setAttribute('fill', '#fff');
      label.textContent = `${workingRadius} m`;
      radiusGroup.appendChild(label);
    }
  }

  // Update height dimension line
  const heightGroup = currentSvgDoc.querySelector('#height-line');
  if (heightGroup) {
    heightGroup.innerHTML = '';
    if (workingRadius > 0 && boomLength > 0) {
      const hookY = pivot.groundY - 10;
      const x = tipX + 25;

      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', x);
      line.setAttribute('y1', pivot.groundY);
      line.setAttribute('x2', x);
      line.setAttribute('y2', tipY + 6);
      line.setAttribute('stroke', '#fff');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 3');
      heightGroup.appendChild(line);

      // Height label
      const heightM = boomLength > 0 && workingRadius <= boomLength
        ? Math.sqrt(boomLength * boomLength - workingRadius * workingRadius)
        : 0;

      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', x + 5);
      label.setAttribute('y', (pivot.groundY + tipY + 6) / 2);
      label.setAttribute('font-size', '11');
      label.setAttribute('fill', '#fff');
      label.textContent = `${heightM.toFixed(1)} m`;
      heightGroup.appendChild(label);
    }
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add img/ltm1100.svg img/ltm1060.svg img/gr1000xl.svg js/crane-view.js
git commit -m "feat: add SVG crane illustrations and crane-view animation module"
```

---

### Task 7: PDF Export Module

**Files:**
- Create: `js/pdf-export.js`

- [ ] **Step 1: Create pdf-export.js**

Create `js/pdf-export.js`:

```js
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
```

- [ ] **Step 2: Commit**

```bash
git add js/pdf-export.js
git commit -m "feat: add PDF export module for lift plan printing"
```

---

### Task 8: UI Orchestrator

**Files:**
- Create: `js/ui.js`

This is the main module that ties everything together — event handling, rendering, state management.

- [ ] **Step 1: Create js/ui.js — state and initialization**

Create `js/ui.js`:

```js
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
    card.innerHTML = `
      <div class="fleet-plate">${unit.plate}</div>
      <div class="fleet-serial">${unit.serialNumber}</div>
      <div class="fleet-inspection">${t('last_inspection')}: ${unit.lastInspection}</div>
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
  const currentOutrigger = selectOutriggers.value;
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

  // Wind
  selectWind.innerHTML = '';
  for (const w of selectedType.reductions.wind.values) {
    const opt = document.createElement('option');
    opt.value = w.factor;
    opt.textContent = tLabel(w.label);
    selectWind.appendChild(opt);
  }

  // Terrain
  selectTerrain.innerHTML = '';
  for (const t of selectedType.reductions.terrain.values) {
    const opt = document.createElement('option');
    opt.value = t.factor;
    opt.textContent = tLabel(t.label);
    selectTerrain.appendChild(opt);
  }
}

function updateBoomLengths() {
  const outrigger = selectOutriggers.value;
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
    selectOutriggers.value,
    parseFloat(selectBoomLength.value)
  );
  displayCounterweight.textContent = chart ? `${fmt(chart.counterweight)} kg` : '—';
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
  const outriggers = selectOutriggers.value;
  const windFactor = parseFloat(selectWind.value) || 1.0;
  const terrainFactor = parseFloat(selectTerrain.value) || 1.0;

  const result = calculate({
    loadWeight,
    riggingWeight,
    workingRadius,
    boomLength,
    outriggers,
    craneType: selectedType,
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
      entries: chart.entries,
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

  const windOpt = selectedType.reductions.wind.values.find(
    w => w.factor === parseFloat(selectWind.value)
  );
  const terrainOpt = selectedType.reductions.terrain.values.find(
    t => t.factor === parseFloat(selectTerrain.value)
  );
  const chart = findLoadChart(
    selectedType,
    selectOutriggers.value,
    parseFloat(selectBoomLength.value)
  );

  printLiftPlan({
    craneType: selectedType,
    aircraft: selectedAircraft,
    calcResult: lastCalcResult,
    config: {
      outriggers: selectOutriggers.value,
      boomLength: selectBoomLength.value,
      counterweight: chart?.counterweight,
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
```

- [ ] **Step 2: Verify the app loads in a browser**

```bash
cd C:\Users\HADRON_FALCON_9\crane-lift
python -m http.server 8080 &
# Open http://localhost:8080
```

Expected: Dark theme dashboard loads with 3 crane type buttons, first type auto-selected, fleet list populated, configuration dropdowns populated, calculation table showing zeros, chart renders with capacity curve.

- [ ] **Step 3: Commit**

```bash
git add js/ui.js
git commit -m "feat: add UI orchestrator with full event handling and rendering"
```

---

### Task 9: Integration Testing & Polish

**Files:**
- Modify: `js/ui.js` (if bugs found)
- Modify: `css/style.css` (if layout issues found)

- [ ] **Step 1: Manual integration test — basic flow**

Open `http://localhost:8080` and verify:

1. Click each crane type button — fleet list updates, SVG changes
2. Click a fleet unit — card highlights
3. Select outrigger % — boom length dropdown repopulates
4. Enter load: 15000 kg, rigging: 500 kg, radius: 12 m
5. Verify: total = 15500, capacity/utilization auto-compute, chart shows point
6. Change wind to "20-40 km/h" — effective capacity reduces, orange dashed curve appears
7. Enter radius beyond max — warning banner shows "RADIUS OUT OF RANGE"
8. Switch language IT → EN — all labels translate

- [ ] **Step 2: Test print output**

1. Fill in operator, supervisor, site
2. Click Print button
3. Verify: print preview shows the lift plan with all data, signature lines, chart in light mode

- [ ] **Step 3: Test responsive layout**

1. Resize window to ~900px wide — should switch to 2-column
2. Resize to ~600px wide — should switch to single column

- [ ] **Step 4: Fix any issues found**

Apply fixes as needed to `js/ui.js`, `css/style.css`, or other files.

- [ ] **Step 5: Commit fixes**

```bash
git add -A
git commit -m "fix: integration testing fixes and polish"
```

(Only commit this if changes were made.)

---

### Task 10: Final Cleanup

- [ ] **Step 1: Add .gitignore entries if needed**

Verify `.gitignore` contains `.superpowers/`. Add any other entries if needed.

- [ ] **Step 2: Final commit**

```bash
git log --oneline
```

Expected commit history:
1. `feat: add fleet data module with 3 crane types and load charts`
2. `feat: add calculator module with interpolation and test suite`
3. `feat: add i18n module with IT/EN translations`
4. `feat: add HTML structure, CSS dark theme, and dev server`
5. `feat: add load chart canvas renderer`
6. `feat: add SVG crane illustrations and crane-view animation module`
7. `feat: add PDF export module for lift plan printing`
8. `feat: add UI orchestrator with full event handling and rendering`
9. `fix: integration testing fixes and polish` (if applicable)
