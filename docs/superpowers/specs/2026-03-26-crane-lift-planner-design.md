# Crane Lift Planner — Design Specification

Static web app (HTML/CSS/JS vanilla, no framework, no backend) that replaces paper crane load charts with a digital lift planning calculator. Architecture modeled after [urbe-wb](https://github.com/ndiulgheroff/urbe-wb).

## 1. Layout

Three-column CSS Grid dashboard, dark theme, left-to-right flow: Select, Calculate, Verify.

```
grid-template-columns: 220px 1fr 1fr
```

### Left Panel (220px fixed)

- **Crane type buttons** — one button per crane type (e.g., LTM 1100, LTM 1060, GR-1000XL). Active type highlighted.
- **Fleet list** — cards showing each unit of the selected type: plate, serial number, last inspection date. Click to select.
- **Lift info form:**
  - Operator name (text input)
  - Supervisor name (text input)
  - Date (date input, defaults to today)
  - Site/location (text input)
- **Configuration dropdowns:**
  - Boom length (m) — populated from available values in `loadCharts` for selected outrigger setting
  - Outrigger extension — populated from available values in `loadCharts` (e.g., 100%, 75%, 50%, 0%)
  - Counterweight (kg) — populated from available values in `loadCharts`
  - Wind condition — from `reductions.wind`
  - Terrain condition — from `reductions.terrain`

### Center Panel (fluid)

- **SVG crane side-view** — detailed illustration of the selected crane type with boom animated to match the working radius. Shows radius and height dimension lines.
- **Calculation table** — 9 rows:
  1. Load weight (kg) — input
  2. Rigging/hook weight (kg) — input
  3. Total lift weight (kg) — auto-computed
  4. Working radius (m) — input
  5. Hook height (m) — input (optional, for boom length verification)
  6. Max capacity at radius (kg) — auto from chart interpolation
  7. Reduction factor (wind x terrain) — auto
  8. Effective capacity (kg) — auto
  9. Utilization (%) — auto

### Right Panel (fluid)

- **Warning banner** — full-width red banner when utilization > 100% or radius out of range. Hidden when within limits.
- **4 result cards** in 2x2 grid:
  - Max capacity at radius (kg)
  - Total lift weight (kg)
  - Utilization % — color-coded: green < 75%, orange 75-90%, red > 90%
  - Margin (kg) — remaining capacity
- **Load chart canvas diagram** — capacity curve with planned lift point plotted.

### Top Bar

- App title: "Crane Lift Planner" / "Pianificatore Sollevamenti"
- IT | EN language toggle (right)
- Print button (right)

### Responsive Breakpoints

- Desktop (>1024px): 3-column grid
- Tablet (768-1024px): 2-column (left panel becomes top row)
- Mobile (<768px): single column stack (secondary priority)

## 2. Data Model

`fleet-data.js` exports `CRANE_TYPES` — an object keyed by crane type ID.

```js
export const CRANE_TYPES = {
  LIEBHERR_LTM1100: {
    id: 'LTM1100',
    label: { it: 'Liebherr LTM 1100-4.2', en: 'Liebherr LTM 1100-4.2' },
    maxBoomLength: 60,

    // Array of self-contained table objects (Approach B)
    // Each entry = one page from the manufacturer's load chart manual
    // Lookup: filter by outriggers + boomLength -> get entries -> interpolate by radius
    loadCharts: [
      {
        outriggers: '100%',
        boomLength: 50,
        counterweight: 40000,
        entries: [
          { radius: 3, maxLoad: 100000 },
          { radius: 5, maxLoad: 75000 },
          { radius: 10, maxLoad: 42000 },
          { radius: 15, maxLoad: 28000 },
          { radius: 20, maxLoad: 20000 },
          { radius: 30, maxLoad: 12000 },
          { radius: 40, maxLoad: 8000 },
          { radius: 50, maxLoad: 5500 },
        ]
      },
      {
        outriggers: '100%',
        boomLength: 40,
        counterweight: 40000,
        entries: [...]
      },
      {
        outriggers: '75%',
        boomLength: 50,
        counterweight: 40000,
        entries: [...]
      },
      // Each combination of outriggers x boomLength is its own table
    ],

    // Reduction factors applied after chart lookup
    reductions: {
      wind: {
        label: { it: 'Vento', en: 'Wind' },
        values: [
          { id: 'calm', factor: 1.0, label: { it: '< 20 km/h', en: '< 20 km/h' } },
          { id: 'moderate', factor: 0.85, label: { it: '20-40 km/h', en: '20-40 km/h' } },
          { id: 'strong', factor: 0.70, label: { it: '40-60 km/h', en: '40-60 km/h' } },
        ]
      },
      terrain: {
        label: { it: 'Terreno', en: 'Terrain' },
        values: [
          { id: 'firm', factor: 1.0, label: { it: 'Solido/piastre', en: 'Firm/mats' } },
          { id: 'soft', factor: 0.85, label: { it: 'Terreno morbido', en: 'Soft ground' } },
        ]
      },
    },

    // Company fleet of this crane type
    fleet: [
      { plate: 'AB123CD', serialNumber: 'LTM1100-4567', lastInspection: '2025-01-15' },
      { plate: 'EF456GH', serialNumber: 'LTM1100-4890', lastInspection: '2025-03-22' },
    ],
  },

  LIEBHERR_LTM1060: { ... },
  TADANO_GR1000XL: { ... },
};
```

### Key Design Decisions

- **Approach B (array of table objects)**: each `loadCharts` entry is self-contained with its own metadata. Maps 1:1 to a page in the manufacturer's manual. Adding dimensions (e.g., counterweight variants) means adding a field to filter on.
- **Available options derived from data**: boom lengths, outrigger percentages, and counterweight values are extracted from `loadCharts` entries — no separate configuration needed. When the user changes outrigger %, the boom length dropdown repopulates with values available for that outrigger setting. If the previously selected boom length is not available, it resets to the first available value.
- **Labels are bilingual objects**: `{ it: '...', en: '...' }` throughout.
- **Separate tables per outrigger %**: each outrigger setting has its own complete load chart (accurate to real manufacturer tables, not approximated with reduction factors).

### Demo Fleet (3 crane types)

1. **Liebherr LTM 1100-4.2** — 100t mobile crane, telescopic boom up to 60m
2. **Liebherr LTM 1060-3.1** — 60t mobile crane, telescopic boom up to 48m
3. **Tadano GR-1000XL** — 90t rough terrain crane, boom up to 47m

Data populated from publicly available load charts (approximate). Client replaces with their exact data.

## 3. Calculator Logic

`calculator.js` — pure function, no DOM dependencies.

### Function Signature

```js
calculate({
  loadWeight,      // kg — weight of the load
  riggingWeight,   // kg — weight of rigging/hook block
  workingRadius,   // m — horizontal distance from crane center to hook
  boomLength,      // m — selected boom length
  outriggers,      // string — selected outrigger extension (e.g., '100%')
  craneType,       // object — the full crane type config from CRANE_TYPES
  windFactor,      // number — reduction multiplier (0.0 - 1.0)
  terrainFactor,   // number — reduction multiplier (0.0 - 1.0)
})
```

### Computation Steps

1. **Find matching table** — filter `craneType.loadCharts` by `outriggers` + `boomLength`. If no exact match, return error with list of available combinations.

2. **Interpolate capacity** — linear interpolation between bracketing `{radius, maxLoad}` entries:
   - radius < min table radius: warning `RADIUS_TOO_CLOSE`
   - radius > max table radius: warning `RADIUS_TOO_FAR`
   - Otherwise: `t = (radius - r1) / (r2 - r1)`, `maxCapacity = load1 + t * (load2 - load1)`

3. **Apply reductions** — `effectiveCapacity = maxCapacity * windFactor * terrainFactor`

4. **Compute results:**
   - `totalLift = loadWeight + riggingWeight`
   - `utilization = (totalLift / effectiveCapacity) * 100`
   - `margin = effectiveCapacity - totalLift`
   - `isWithinLimits = utilization <= 100`

5. **Generate warnings array** — `RADIUS_TOO_CLOSE`, `RADIUS_TOO_FAR`, `OVERLOAD`, `NO_TABLE_MATCH`

### Return Value

```js
{
  totalLift,          // kg
  maxCapacity,        // kg — raw from chart
  effectiveCapacity,  // kg — after reductions
  utilization,        // percentage (0-Infinity)
  margin,             // kg — positive = safe, negative = overload
  isWithinLimits,     // boolean
  warnings: [],       // array of warning codes
}
```

### Utilization Color Thresholds

| Range | Color | Meaning |
|-------|-------|---------|
| < 75% | Green | Safe, well within limits |
| 75% - 90% | Orange | Approaching limit, caution |
| > 90% | Red | Near limit, critical attention |
| > 100% | Red + banner | OVERLOAD — lift not permitted |

## 4. Load Chart Canvas Diagram

`load-chart.js` — renders capacity curve and planned lift point on a `<canvas>` element.

### Axes

- X: working radius (m), from 0 to max radius in the active table
- Y: capacity (kg), from 0 to max capacity in the active table

### Rendering Layers (in order)

1. **Background** — panel dark color (screen) or white (print)
2. **Grid** — light gray lines with labeled tick marks on both axes
3. **Capacity curve (solid green #4CAF50)** — connects all `{radius, maxLoad}` points with linear segments. Area under the curve filled with transparent green (`rgba(76,175,80,0.15)`) = safe zone.
4. **Effective capacity curve (dashed orange #FF9800)** — same shape scaled by `windFactor * terrainFactor`. Only shown when any reduction factor < 1.0.
5. **Vertical reference line** — dashed white line at current working radius, from X axis up to the capacity curve.
6. **Planned lift point** — triangle marker at `(workingRadius, totalLift)`. Green `#4CAF50` if below effective curve (safe), red `#f44336` if above (overload).
7. **Legend** — bottom of chart: solid green = max capacity, dashed orange = effective, triangle = planned lift.

### Behavior

- Redraws on every `recalculate()` call
- High-DPI: scales canvas by `window.devicePixelRatio`
- Print mode: white background, dark grid lines, triggered via `beforeprint` event

## 5. SVG Crane Side-View

`crane-view.js` — detailed lateral illustration with animated boom.

### Per Crane Type

One SVG file per crane type in `img/`:
- `ltm1100.svg` — Liebherr LTM 1100-4.2 (mobile, telescopic)
- `ltm1060.svg` — Liebherr LTM 1060-3.1 (mobile, telescopic)
- `gr1000xl.svg` — Tadano GR-1000XL (rough terrain)

### SVG Structure

Each SVG contains named groups:
- `#body` — carrier, cab, counterweight
- `#outriggers` — extended beams with ground pads
- `#boom` — telescopic/lattice boom, pivot point at slew ring
- `#hook-line` — vertical cable from boom tip
- `#radius-line` — horizontal dimension arrow
- `#height-line` — vertical dimension arrow

### Visual Detail Level

- **Carrier body**: wheels/axles with tire detail, chassis
- **Cab**: windowed operator cabin
- **Counterweight**: block labeled with weight in kg
- **Outriggers**: beams extended to ground with pads
- **Boom**: telescopic sections or lattice pattern (yellow/orange, industry standard)
- **Hook block**: multi-sheave block with rigging lines

### Dynamic Behavior

- **Boom rotation**: CSS `transform: rotate()` on `#boom` group around the pivot point. Angle computed as `arccos(R / L)` where R = radius, L = boom length.
- **Hook line**: recalculated to drop vertically from boom tip to ground level.
- **Radius dimension**: horizontal arrow from crane center to hook, labeled `XX.X m`.
- **Height dimension**: vertical arrow from ground to hook, labeled `XX.X m`.
- Recalculates on every input change.

### Color Scheme

- Crane body: dark steel gray (`#4a4a4a`) with subtle gradients
- Boom: yellow-orange (`#F5A623`) — industry standard
- Outriggers: medium gray (`#666`)
- Dimension lines: white dashed with text labels
- Background: transparent (inherits panel background)

## 6. Print / Lift Plan Output

`pdf-export.js` + CSS `@media print` — generates a formal, printable lift plan document.

### Page Layout (A4 Portrait)

```
+-------------------------------------+
|  COMPANY LOGO        LIFT PLAN      |
|  Date:___  Site:___  Plan #:___     |
+-------------------------------------+
|  CRANE INFO                         |
|  Type: Liebherr LTM 1100-4.2       |
|  Plate: AB123CD  S/N: LTM1100-4567 |
|  Last inspection: 15/01/2025        |
+------------------+------------------+
|  CONFIGURATION   |  LOAD DATA       |
|  Boom: 50m       |  Load: 35,000 kg |
|  Outriggers: 100%|  Rigging: 500 kg |
|  C/weight: 40t   |  Total: 35,500kg |
|  Radius: 20m     |                  |
|  Wind: < 20 km/h |  Capacity: 42,000|
|  Terrain: Firm   |  Effective:42,000|
+------------------+------------------+
|  RESULT                             |
|  Utilization: 84.5%  ========--     |
|  Margin: 6,500 kg                   |
|  Status: WITHIN LIMITS              |
+-------------------------------------+
|  [Load Chart Diagram]               |
|                                     |
+-------------------------------------+
|  SIGNATURES                         |
|                                     |
|  Operator: ____________  Date:___   |
|  Supervisor: __________  Date:___   |
|  Safety Officer: ______  Date:___   |
+-------------------------------------+
```

### Implementation

- CSS `@media print` overrides: white background, black text, hide selection UI (left panel, top bar buttons)
- Canvas chart re-rendered in print mode (light background, dark lines) via `pdf-export.js` listening to `beforeprint` event
- Auto-generated plan number: `LP-YYYYMMDD-HHmm`
- Three signature lines with date fields
- Print triggered by button calling `window.print()`
- Page break control: `page-break-inside: avoid` on major sections

## 7. Internationalization

`i18n.js` — same approach as urbe-wb.

### Mechanism

- HTML elements tagged with `data-i18n="key"` attributes
- `t(key)` function returns translated string for current language
- `applyTranslations()` iterates all `[data-i18n]` elements and sets `textContent`
- Language stored in `localStorage['crane-lang']`
- Default: Italian (`it`)

### Scope

- All UI labels, section headers, button text
- Warning messages and status text
- Calculation table row labels
- Print output headings
- Fleet data labels (`label: { it, en }` objects)

### Language Toggle

IT | EN buttons in the top bar. Switching calls `setLang()` + `renderUI()` (no page reload).

## 8. File Structure

```
crane-lift/
├── index.html              — main page structure
├── start.bat               — local dev server (python -m http.server)
├── css/
│   └── style.css           — styles + CSS variables + print styles
├── js/
│   ├── fleet-data.js       — crane types, load charts, fleet roster
│   ├── calculator.js       — pure calculation logic + interpolation
│   ├── calculator.test.html — test suite for calculator
│   ├── load-chart.js       — canvas load chart diagram
│   ├── crane-view.js       — SVG crane visualization + animation
│   ├── ui.js               — DOM orchestration, events, rendering
│   ├── i18n.js             — translation strings + language management
│   └── pdf-export.js       — print setup + beforeprint handler
└── img/
    ├── ltm1100.svg          — Liebherr LTM 1100-4.2 side view
    ├── ltm1060.svg          — Liebherr LTM 1060-3.1 side view
    └── gr1000xl.svg         — Tadano GR-1000XL side view
```

## 9. CSS Approach

### Variables (Dark Theme)

```css
:root {
  --bg-primary: #12121f;
  --bg-secondary: #1a1a2e;
  --bg-card: #2a2a4a;
  --bg-topbar: #1a237e;
  --text-primary: #e0e0e0;
  --text-secondary: #aaa;
  --text-muted: #666;
  --status-ok: #4CAF50;
  --status-warn: #FF9800;
  --status-error: #f44336;
  --status-info: #2196F3;
}
```

### Typography

- Font: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Body: 13px
- Labels: 11px
- Headings: 16px
- Result values: 20px bold

### Zero External Dependencies

No CDN, no web fonts, no libraries. Works offline, from `file://` or any static server.
