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
      {
        outriggers: '100%', boomLength: 13, counterweight: 20000,
        entries: [
          { radius: 3, maxLoad: 100000 }, { radius: 4, maxLoad: 80000 }, { radius: 5, maxLoad: 65000 },
          { radius: 6, maxLoad: 55000 }, { radius: 7, maxLoad: 48000 }, { radius: 8, maxLoad: 42000 },
          { radius: 9, maxLoad: 37000 }, { radius: 10, maxLoad: 33000 }, { radius: 12, maxLoad: 27000 }
        ]
      },
      {
        outriggers: '100%', boomLength: 30, counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 60000 }, { radius: 6, maxLoad: 52000 }, { radius: 7, maxLoad: 46000 },
          { radius: 8, maxLoad: 40000 }, { radius: 10, maxLoad: 33000 }, { radius: 12, maxLoad: 27500 },
          { radius: 14, maxLoad: 23000 }, { radius: 16, maxLoad: 19500 }, { radius: 18, maxLoad: 17000 },
          { radius: 20, maxLoad: 15000 }, { radius: 24, maxLoad: 11500 }, { radius: 28, maxLoad: 9000 }
        ]
      },
      {
        outriggers: '100%', boomLength: 50, counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 55000 }, { radius: 7, maxLoad: 42000 }, { radius: 10, maxLoad: 30000 },
          { radius: 12, maxLoad: 25000 }, { radius: 14, maxLoad: 21000 }, { radius: 16, maxLoad: 18000 },
          { radius: 18, maxLoad: 15500 }, { radius: 20, maxLoad: 13500 }, { radius: 24, maxLoad: 10500 },
          { radius: 28, maxLoad: 8200 }, { radius: 32, maxLoad: 6500 }, { radius: 36, maxLoad: 5200 },
          { radius: 40, maxLoad: 4200 }, { radius: 44, maxLoad: 3400 }
        ]
      },
      {
        outriggers: '100%', boomLength: 60, counterweight: 20000,
        entries: [
          { radius: 7, maxLoad: 38000 }, { radius: 10, maxLoad: 27000 }, { radius: 12, maxLoad: 22000 },
          { radius: 14, maxLoad: 18500 }, { radius: 16, maxLoad: 15800 }, { radius: 18, maxLoad: 13500 },
          { radius: 20, maxLoad: 11800 }, { radius: 24, maxLoad: 9000 }, { radius: 28, maxLoad: 7000 },
          { radius: 32, maxLoad: 5600 }, { radius: 36, maxLoad: 4500 }, { radius: 40, maxLoad: 3600 },
          { radius: 44, maxLoad: 2900 }, { radius: 48, maxLoad: 2300 }, { radius: 52, maxLoad: 1900 }
        ]
      },
      {
        outriggers: '75%', boomLength: 13, counterweight: 20000,
        entries: [
          { radius: 3, maxLoad: 72000 }, { radius: 4, maxLoad: 60000 }, { radius: 5, maxLoad: 50000 },
          { radius: 6, maxLoad: 43000 }, { radius: 7, maxLoad: 37000 }, { radius: 8, maxLoad: 32500 },
          { radius: 9, maxLoad: 29000 }, { radius: 10, maxLoad: 26000 }
        ]
      },
      {
        outriggers: '75%', boomLength: 30, counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 45000 }, { radius: 7, maxLoad: 35000 }, { radius: 10, maxLoad: 25000 },
          { radius: 12, maxLoad: 20500 }, { radius: 14, maxLoad: 17000 }, { radius: 16, maxLoad: 14500 },
          { radius: 18, maxLoad: 12500 }, { radius: 20, maxLoad: 10800 }
        ]
      },
      {
        outriggers: '75%', boomLength: 50, counterweight: 20000,
        entries: [
          { radius: 7, maxLoad: 32000 }, { radius: 10, maxLoad: 22000 }, { radius: 12, maxLoad: 18000 },
          { radius: 14, maxLoad: 15000 }, { radius: 16, maxLoad: 13000 }, { radius: 18, maxLoad: 11200 },
          { radius: 20, maxLoad: 9800 }, { radius: 24, maxLoad: 7500 }, { radius: 28, maxLoad: 5800 },
          { radius: 32, maxLoad: 4600 }
        ]
      },
      {
        outriggers: '50%', boomLength: 13, counterweight: 20000,
        entries: [
          { radius: 3, maxLoad: 55000 }, { radius: 4, maxLoad: 45000 }, { radius: 5, maxLoad: 38000 },
          { radius: 6, maxLoad: 33000 }, { radius: 7, maxLoad: 28500 }, { radius: 8, maxLoad: 25000 }
        ]
      },
      {
        outriggers: '50%', boomLength: 30, counterweight: 20000,
        entries: [
          { radius: 5, maxLoad: 34000 }, { radius: 7, maxLoad: 26000 }, { radius: 10, maxLoad: 19000 },
          { radius: 12, maxLoad: 15500 }, { radius: 14, maxLoad: 13000 }, { radius: 16, maxLoad: 11000 }
        ]
      }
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
      { plate: 'EF456GH', serialNumber: 'LTM1100-4890', lastInspection: '2025-03-22' }
    ]
  },

  LIEBHERR_LTM1060: {
    id: 'LTM1060',
    label: { it: 'Liebherr LTM 1060-3.1', en: 'Liebherr LTM 1060-3.1' },
    maxBoomLength: 48,
    svgFile: 'img/ltm1060.svg',
    loadCharts: [
      {
        outriggers: '100%', boomLength: 11, counterweight: 12500,
        entries: [
          { radius: 3, maxLoad: 60000 }, { radius: 4, maxLoad: 50000 }, { radius: 5, maxLoad: 42000 },
          { radius: 6, maxLoad: 36000 }, { radius: 7, maxLoad: 31000 }, { radius: 8, maxLoad: 27000 },
          { radius: 9, maxLoad: 24000 }
        ]
      },
      {
        outriggers: '100%', boomLength: 25, counterweight: 12500,
        entries: [
          { radius: 4, maxLoad: 46000 }, { radius: 5, maxLoad: 39000 }, { radius: 6, maxLoad: 34000 },
          { radius: 7, maxLoad: 30000 }, { radius: 8, maxLoad: 26000 }, { radius: 10, maxLoad: 21000 },
          { radius: 12, maxLoad: 17000 }, { radius: 14, maxLoad: 14000 }, { radius: 16, maxLoad: 12000 },
          { radius: 18, maxLoad: 10000 }, { radius: 20, maxLoad: 8500 }
        ]
      },
      {
        outriggers: '100%', boomLength: 40, counterweight: 12500,
        entries: [
          { radius: 5, maxLoad: 35000 }, { radius: 7, maxLoad: 27000 }, { radius: 10, maxLoad: 19000 },
          { radius: 12, maxLoad: 15500 }, { radius: 14, maxLoad: 13000 }, { radius: 16, maxLoad: 11000 },
          { radius: 18, maxLoad: 9500 }, { radius: 20, maxLoad: 8200 }, { radius: 24, maxLoad: 6200 },
          { radius: 28, maxLoad: 4800 }, { radius: 32, maxLoad: 3700 }, { radius: 36, maxLoad: 2900 }
        ]
      },
      {
        outriggers: '100%', boomLength: 48, counterweight: 12500,
        entries: [
          { radius: 7, maxLoad: 24000 }, { radius: 10, maxLoad: 17000 }, { radius: 12, maxLoad: 14000 },
          { radius: 14, maxLoad: 11500 }, { radius: 16, maxLoad: 9800 }, { radius: 18, maxLoad: 8500 },
          { radius: 20, maxLoad: 7300 }, { radius: 24, maxLoad: 5600 }, { radius: 28, maxLoad: 4300 },
          { radius: 32, maxLoad: 3400 }, { radius: 36, maxLoad: 2700 }, { radius: 40, maxLoad: 2100 }
        ]
      },
      {
        outriggers: '75%', boomLength: 11, counterweight: 12500,
        entries: [
          { radius: 3, maxLoad: 45000 }, { radius: 4, maxLoad: 38000 }, { radius: 5, maxLoad: 32000 },
          { radius: 6, maxLoad: 27000 }, { radius: 7, maxLoad: 24000 }
        ]
      },
      {
        outriggers: '75%', boomLength: 25, counterweight: 12500,
        entries: [
          { radius: 5, maxLoad: 30000 }, { radius: 7, maxLoad: 23000 }, { radius: 10, maxLoad: 16000 },
          { radius: 12, maxLoad: 13000 }, { radius: 14, maxLoad: 10500 }, { radius: 16, maxLoad: 9000 }
        ]
      },
      {
        outriggers: '75%', boomLength: 40, counterweight: 12500,
        entries: [
          { radius: 7, maxLoad: 20000 }, { radius: 10, maxLoad: 14000 }, { radius: 12, maxLoad: 11500 },
          { radius: 14, maxLoad: 9500 }, { radius: 16, maxLoad: 8000 }, { radius: 18, maxLoad: 7000 },
          { radius: 20, maxLoad: 6000 }, { radius: 24, maxLoad: 4500 }
        ]
      }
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
      { plate: 'IJ789KL', serialNumber: 'LTM1060-2201', lastInspection: '2025-02-10' }
    ]
  },

  TADANO_GR1000XL: {
    id: 'GR1000XL',
    label: { it: 'Tadano GR-1000XL', en: 'Tadano GR-1000XL' },
    maxBoomLength: 47,
    svgFile: 'img/gr1000xl.svg',
    loadCharts: [
      {
        outriggers: '100%', boomLength: 12, counterweight: 18200,
        entries: [
          { radius: 3, maxLoad: 90700 }, { radius: 3.5, maxLoad: 77100 }, { radius: 4, maxLoad: 67100 },
          { radius: 4.5, maxLoad: 59400 }, { radius: 5, maxLoad: 53000 }, { radius: 6, maxLoad: 43500 },
          { radius: 7, maxLoad: 36600 }, { radius: 8, maxLoad: 31200 }, { radius: 9, maxLoad: 27000 }
        ]
      },
      {
        outriggers: '100%', boomLength: 24, counterweight: 18200,
        entries: [
          { radius: 4.5, maxLoad: 52000 }, { radius: 5, maxLoad: 47500 }, { radius: 6, maxLoad: 40000 },
          { radius: 7, maxLoad: 34500 }, { radius: 8, maxLoad: 30000 }, { radius: 10, maxLoad: 23500 },
          { radius: 12, maxLoad: 19000 }, { radius: 14, maxLoad: 15500 }, { radius: 16, maxLoad: 13000 },
          { radius: 18, maxLoad: 11000 }, { radius: 20, maxLoad: 9500 }
        ]
      },
      {
        outriggers: '100%', boomLength: 36, counterweight: 18200,
        entries: [
          { radius: 5, maxLoad: 42000 }, { radius: 7, maxLoad: 31000 }, { radius: 10, maxLoad: 21500 },
          { radius: 12, maxLoad: 17500 }, { radius: 14, maxLoad: 14500 }, { radius: 16, maxLoad: 12000 },
          { radius: 18, maxLoad: 10200 }, { radius: 20, maxLoad: 8800 }, { radius: 24, maxLoad: 6600 },
          { radius: 28, maxLoad: 5000 }, { radius: 32, maxLoad: 3900 }
        ]
      },
      {
        outriggers: '100%', boomLength: 47, counterweight: 18200,
        entries: [
          { radius: 7, maxLoad: 27000 }, { radius: 10, maxLoad: 19000 }, { radius: 12, maxLoad: 15500 },
          { radius: 14, maxLoad: 13000 }, { radius: 16, maxLoad: 10800 }, { radius: 18, maxLoad: 9200 },
          { radius: 20, maxLoad: 8000 }, { radius: 24, maxLoad: 6000 }, { radius: 28, maxLoad: 4600 },
          { radius: 32, maxLoad: 3600 }, { radius: 36, maxLoad: 2800 }, { radius: 40, maxLoad: 2200 }
        ]
      },
      {
        outriggers: '75%', boomLength: 12, counterweight: 18200,
        entries: [
          { radius: 3, maxLoad: 68000 }, { radius: 4, maxLoad: 50000 }, { radius: 5, maxLoad: 40000 },
          { radius: 6, maxLoad: 33000 }, { radius: 7, maxLoad: 27500 }, { radius: 8, maxLoad: 23500 }
        ]
      },
      {
        outriggers: '75%', boomLength: 24, counterweight: 18200,
        entries: [
          { radius: 5, maxLoad: 36000 }, { radius: 7, maxLoad: 26000 }, { radius: 10, maxLoad: 18000 },
          { radius: 12, maxLoad: 14500 }, { radius: 14, maxLoad: 12000 }, { radius: 16, maxLoad: 10000 },
          { radius: 18, maxLoad: 8500 }
        ]
      },
      {
        outriggers: '75%', boomLength: 36, counterweight: 18200,
        entries: [
          { radius: 7, maxLoad: 23000 }, { radius: 10, maxLoad: 16000 }, { radius: 12, maxLoad: 13000 },
          { radius: 14, maxLoad: 10800 }, { radius: 16, maxLoad: 9000 }, { radius: 18, maxLoad: 7600 },
          { radius: 20, maxLoad: 6500 }, { radius: 24, maxLoad: 4800 }
        ]
      },
      {
        outriggers: '0%', boomLength: 12, counterweight: 18200,
        entries: [
          { radius: 3, maxLoad: 36000 }, { radius: 4, maxLoad: 28000 }, { radius: 5, maxLoad: 22500 },
          { radius: 6, maxLoad: 18500 }, { radius: 7, maxLoad: 15500 }
        ]
      }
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
      { plate: 'QR345ST', serialNumber: 'GR1000-7802', lastInspection: '2025-02-28' }
    ]
  },

  // === TOWER CRANES ===

  LIEBHERR_EC_B_6: {
    id: 'ECB6',
    label: { it: 'Liebherr 172 EC-B 6', en: 'Liebherr 172 EC-B 6' },
    maxBoomLength: 55,
    svgFile: 'img/tower-crane.svg',

    loadCharts: [
      // Tower cranes use "freestanding" instead of outrigger %
      // boomLength here = jib length configuration
      {
        outriggers: 'Freestanding',
        boomLength: 55,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 6000 },
          { radius: 5, maxLoad: 6000 },
          { radius: 10, maxLoad: 5200 },
          { radius: 15, maxLoad: 3700 },
          { radius: 20, maxLoad: 2800 },
          { radius: 25, maxLoad: 2250 },
          { radius: 30, maxLoad: 1900 },
          { radius: 35, maxLoad: 1600 },
          { radius: 40, maxLoad: 1400 },
          { radius: 45, maxLoad: 1250 },
          { radius: 50, maxLoad: 1100 },
          { radius: 55, maxLoad: 1000 },
        ],
      },
      {
        outriggers: 'Freestanding',
        boomLength: 50,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 6000 },
          { radius: 5, maxLoad: 6000 },
          { radius: 10, maxLoad: 5500 },
          { radius: 15, maxLoad: 4000 },
          { radius: 20, maxLoad: 3100 },
          { radius: 25, maxLoad: 2500 },
          { radius: 30, maxLoad: 2100 },
          { radius: 35, maxLoad: 1800 },
          { radius: 40, maxLoad: 1550 },
          { radius: 45, maxLoad: 1350 },
          { radius: 50, maxLoad: 1200 },
        ],
      },
      {
        outriggers: 'Freestanding',
        boomLength: 45,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 6000 },
          { radius: 5, maxLoad: 6000 },
          { radius: 10, maxLoad: 5800 },
          { radius: 15, maxLoad: 4400 },
          { radius: 20, maxLoad: 3400 },
          { radius: 25, maxLoad: 2800 },
          { radius: 30, maxLoad: 2350 },
          { radius: 35, maxLoad: 2000 },
          { radius: 40, maxLoad: 1750 },
          { radius: 45, maxLoad: 1550 },
        ],
      },
      {
        outriggers: 'Anchored',
        boomLength: 55,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 6000 },
          { radius: 5, maxLoad: 6000 },
          { radius: 10, maxLoad: 5400 },
          { radius: 15, maxLoad: 3900 },
          { radius: 20, maxLoad: 3000 },
          { radius: 25, maxLoad: 2400 },
          { radius: 30, maxLoad: 2050 },
          { radius: 35, maxLoad: 1750 },
          { radius: 40, maxLoad: 1500 },
          { radius: 45, maxLoad: 1350 },
          { radius: 50, maxLoad: 1200 },
          { radius: 55, maxLoad: 1100 },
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
      { plate: 'TC-001', serialNumber: 'ECB6-11205', lastInspection: '2025-01-20' },
    ],
  },

  POTAIN_MDT_219: {
    id: 'MDT219',
    label: { it: 'Potain MDT 219', en: 'Potain MDT 219' },
    maxBoomLength: 65,
    svgFile: 'img/tower-crane.svg',

    loadCharts: [
      {
        outriggers: 'Freestanding',
        boomLength: 65,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 10000 },
          { radius: 5, maxLoad: 10000 },
          { radius: 10, maxLoad: 7800 },
          { radius: 15, maxLoad: 5500 },
          { radius: 20, maxLoad: 4200 },
          { radius: 25, maxLoad: 3400 },
          { radius: 30, maxLoad: 2850 },
          { radius: 35, maxLoad: 2450 },
          { radius: 40, maxLoad: 2100 },
          { radius: 45, maxLoad: 1850 },
          { radius: 50, maxLoad: 1650 },
          { radius: 55, maxLoad: 1450 },
          { radius: 60, maxLoad: 1300 },
          { radius: 65, maxLoad: 1200 },
        ],
      },
      {
        outriggers: 'Freestanding',
        boomLength: 55,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 10000 },
          { radius: 5, maxLoad: 10000 },
          { radius: 10, maxLoad: 8500 },
          { radius: 15, maxLoad: 6200 },
          { radius: 20, maxLoad: 4800 },
          { radius: 25, maxLoad: 3900 },
          { radius: 30, maxLoad: 3300 },
          { radius: 35, maxLoad: 2800 },
          { radius: 40, maxLoad: 2450 },
          { radius: 45, maxLoad: 2150 },
          { radius: 50, maxLoad: 1900 },
          { radius: 55, maxLoad: 1700 },
        ],
      },
      {
        outriggers: 'Freestanding',
        boomLength: 45,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 10000 },
          { radius: 5, maxLoad: 10000 },
          { radius: 10, maxLoad: 9200 },
          { radius: 15, maxLoad: 7000 },
          { radius: 20, maxLoad: 5500 },
          { radius: 25, maxLoad: 4500 },
          { radius: 30, maxLoad: 3800 },
          { radius: 35, maxLoad: 3300 },
          { radius: 40, maxLoad: 2900 },
          { radius: 45, maxLoad: 2550 },
        ],
      },
      {
        outriggers: 'Anchored',
        boomLength: 65,
        counterweight: 0,
        entries: [
          { radius: 3, maxLoad: 10000 },
          { radius: 5, maxLoad: 10000 },
          { radius: 10, maxLoad: 8200 },
          { radius: 15, maxLoad: 5800 },
          { radius: 20, maxLoad: 4500 },
          { radius: 25, maxLoad: 3700 },
          { radius: 30, maxLoad: 3100 },
          { radius: 35, maxLoad: 2650 },
          { radius: 40, maxLoad: 2300 },
          { radius: 45, maxLoad: 2000 },
          { radius: 50, maxLoad: 1800 },
          { radius: 55, maxLoad: 1600 },
          { radius: 60, maxLoad: 1450 },
          { radius: 65, maxLoad: 1300 },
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
      { plate: 'TC-010', serialNumber: 'MDT219-5501', lastInspection: '2024-12-15' },
      { plate: 'TC-011', serialNumber: 'MDT219-5502', lastInspection: '2025-03-01' },
    ],
  },
};

export function getAvailableOutriggers(craneType) {
  const set = new Set(craneType.loadCharts.map(c => c.outriggers));
  return [...set];
}

export function getAvailableBoomLengths(craneType, outriggers) {
  return craneType.loadCharts
    .filter(c => c.outriggers === outriggers)
    .map(c => c.boomLength)
    .sort((a, b) => a - b);
}

export function findLoadChart(craneType, outriggers, boomLength) {
  return craneType.loadCharts.find(
    c => c.outriggers === outriggers && c.boomLength === boomLength
  ) || null;
}
