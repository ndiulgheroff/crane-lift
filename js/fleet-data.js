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
        outriggers: 100, boomLength: 13, cw: 20000,
        entries: [
          { r: 3, cap: 100000 }, { r: 4, cap: 80000 }, { r: 5, cap: 65000 },
          { r: 6, cap: 55000 }, { r: 7, cap: 48000 }, { r: 8, cap: 42000 },
          { r: 9, cap: 37000 }, { r: 10, cap: 33000 }, { r: 12, cap: 27000 }
        ]
      },
      {
        outriggers: 100, boomLength: 30, cw: 20000,
        entries: [
          { r: 5, cap: 60000 }, { r: 6, cap: 52000 }, { r: 7, cap: 46000 },
          { r: 8, cap: 40000 }, { r: 10, cap: 33000 }, { r: 12, cap: 27500 },
          { r: 14, cap: 23000 }, { r: 16, cap: 19500 }, { r: 18, cap: 17000 },
          { r: 20, cap: 15000 }, { r: 24, cap: 11500 }, { r: 28, cap: 9000 }
        ]
      },
      {
        outriggers: 100, boomLength: 50, cw: 20000,
        entries: [
          { r: 5, cap: 55000 }, { r: 7, cap: 42000 }, { r: 10, cap: 30000 },
          { r: 12, cap: 25000 }, { r: 14, cap: 21000 }, { r: 16, cap: 18000 },
          { r: 18, cap: 15500 }, { r: 20, cap: 13500 }, { r: 24, cap: 10500 },
          { r: 28, cap: 8200 }, { r: 32, cap: 6500 }, { r: 36, cap: 5200 },
          { r: 40, cap: 4200 }, { r: 44, cap: 3400 }
        ]
      },
      {
        outriggers: 100, boomLength: 60, cw: 20000,
        entries: [
          { r: 7, cap: 38000 }, { r: 10, cap: 27000 }, { r: 12, cap: 22000 },
          { r: 14, cap: 18500 }, { r: 16, cap: 15800 }, { r: 18, cap: 13500 },
          { r: 20, cap: 11800 }, { r: 24, cap: 9000 }, { r: 28, cap: 7000 },
          { r: 32, cap: 5600 }, { r: 36, cap: 4500 }, { r: 40, cap: 3600 },
          { r: 44, cap: 2900 }, { r: 48, cap: 2300 }, { r: 52, cap: 1900 }
        ]
      },
      {
        outriggers: 75, boomLength: 13, cw: 20000,
        entries: [
          { r: 3, cap: 72000 }, { r: 4, cap: 60000 }, { r: 5, cap: 50000 },
          { r: 6, cap: 43000 }, { r: 7, cap: 37000 }, { r: 8, cap: 32500 },
          { r: 9, cap: 29000 }, { r: 10, cap: 26000 }
        ]
      },
      {
        outriggers: 75, boomLength: 30, cw: 20000,
        entries: [
          { r: 5, cap: 45000 }, { r: 7, cap: 35000 }, { r: 10, cap: 25000 },
          { r: 12, cap: 20500 }, { r: 14, cap: 17000 }, { r: 16, cap: 14500 },
          { r: 18, cap: 12500 }, { r: 20, cap: 10800 }
        ]
      },
      {
        outriggers: 75, boomLength: 50, cw: 20000,
        entries: [
          { r: 7, cap: 32000 }, { r: 10, cap: 22000 }, { r: 12, cap: 18000 },
          { r: 14, cap: 15000 }, { r: 16, cap: 13000 }, { r: 18, cap: 11200 },
          { r: 20, cap: 9800 }, { r: 24, cap: 7500 }, { r: 28, cap: 5800 },
          { r: 32, cap: 4600 }
        ]
      },
      {
        outriggers: 50, boomLength: 13, cw: 20000,
        entries: [
          { r: 3, cap: 55000 }, { r: 4, cap: 45000 }, { r: 5, cap: 38000 },
          { r: 6, cap: 33000 }, { r: 7, cap: 28500 }, { r: 8, cap: 25000 }
        ]
      },
      {
        outriggers: 50, boomLength: 30, cw: 20000,
        entries: [
          { r: 5, cap: 34000 }, { r: 7, cap: 26000 }, { r: 10, cap: 19000 },
          { r: 12, cap: 15500 }, { r: 14, cap: 13000 }, { r: 16, cap: 11000 }
        ]
      }
    ],
    reductions: {
      wind: [
        { id: 'calm',     label: { it: 'Calmo',    en: 'Calm'     }, desc: { it: '< 20 km/h',     en: '< 20 km/h'     }, factor: 1.00 },
        { id: 'moderate', label: { it: 'Moderato', en: 'Moderate' }, desc: { it: '20–40 km/h',    en: '20–40 km/h'    }, factor: 0.85 },
        { id: 'strong',   label: { it: 'Forte',    en: 'Strong'   }, desc: { it: '40–60 km/h',    en: '40–60 km/h'    }, factor: 0.70 }
      ],
      terrain: [
        { id: 'firm', label: { it: 'Solido/piastre',   en: 'Firm'  }, desc: { it: 'Solido/piastre',   en: 'Firm ground / pads'  }, factor: 1.00 },
        { id: 'soft', label: { it: 'Terreno morbido',  en: 'Soft'  }, desc: { it: 'Terreno morbido',  en: 'Soft ground'         }, factor: 0.85 }
      ]
    },
    fleet: [
      { plate: 'AB123CD', sn: 'LTM1100-4567', insp: '2025-01-15' },
      { plate: 'EF456GH', sn: 'LTM1100-4890', insp: '2025-03-22' }
    ]
  },

  LIEBHERR_LTM1060: {
    id: 'LTM1060',
    label: { it: 'Liebherr LTM 1060-3.1', en: 'Liebherr LTM 1060-3.1' },
    maxBoomLength: 48,
    svgFile: 'img/ltm1060.svg',
    loadCharts: [
      {
        outriggers: 100, boomLength: 11, cw: 12500,
        entries: [
          { r: 3, cap: 60000 }, { r: 4, cap: 50000 }, { r: 5, cap: 42000 },
          { r: 6, cap: 36000 }, { r: 7, cap: 31000 }, { r: 8, cap: 27000 },
          { r: 9, cap: 24000 }
        ]
      },
      {
        outriggers: 100, boomLength: 25, cw: 12500,
        entries: [
          { r: 4, cap: 46000 }, { r: 5, cap: 39000 }, { r: 6, cap: 34000 },
          { r: 7, cap: 30000 }, { r: 8, cap: 26000 }, { r: 10, cap: 21000 },
          { r: 12, cap: 17000 }, { r: 14, cap: 14000 }, { r: 16, cap: 12000 },
          { r: 18, cap: 10000 }, { r: 20, cap: 8500 }
        ]
      },
      {
        outriggers: 100, boomLength: 40, cw: 12500,
        entries: [
          { r: 5, cap: 35000 }, { r: 7, cap: 27000 }, { r: 10, cap: 19000 },
          { r: 12, cap: 15500 }, { r: 14, cap: 13000 }, { r: 16, cap: 11000 },
          { r: 18, cap: 9500 }, { r: 20, cap: 8200 }, { r: 24, cap: 6200 },
          { r: 28, cap: 4800 }, { r: 32, cap: 3700 }, { r: 36, cap: 2900 }
        ]
      },
      {
        outriggers: 100, boomLength: 48, cw: 12500,
        entries: [
          { r: 7, cap: 24000 }, { r: 10, cap: 17000 }, { r: 12, cap: 14000 },
          { r: 14, cap: 11500 }, { r: 16, cap: 9800 }, { r: 18, cap: 8500 },
          { r: 20, cap: 7300 }, { r: 24, cap: 5600 }, { r: 28, cap: 4300 },
          { r: 32, cap: 3400 }, { r: 36, cap: 2700 }, { r: 40, cap: 2100 }
        ]
      },
      {
        outriggers: 75, boomLength: 11, cw: 12500,
        entries: [
          { r: 3, cap: 45000 }, { r: 4, cap: 38000 }, { r: 5, cap: 32000 },
          { r: 6, cap: 27000 }, { r: 7, cap: 24000 }
        ]
      },
      {
        outriggers: 75, boomLength: 25, cw: 12500,
        entries: [
          { r: 5, cap: 30000 }, { r: 7, cap: 23000 }, { r: 10, cap: 16000 },
          { r: 12, cap: 13000 }, { r: 14, cap: 10500 }, { r: 16, cap: 9000 }
        ]
      },
      {
        outriggers: 75, boomLength: 40, cw: 12500,
        entries: [
          { r: 7, cap: 20000 }, { r: 10, cap: 14000 }, { r: 12, cap: 11500 },
          { r: 14, cap: 9500 }, { r: 16, cap: 8000 }, { r: 18, cap: 7000 },
          { r: 20, cap: 6000 }, { r: 24, cap: 4500 }
        ]
      }
    ],
    reductions: {
      wind: [
        { id: 'calm',     label: { it: 'Calmo',    en: 'Calm'     }, desc: { it: '< 20 km/h',     en: '< 20 km/h'     }, factor: 1.00 },
        { id: 'moderate', label: { it: 'Moderato', en: 'Moderate' }, desc: { it: '20–40 km/h',    en: '20–40 km/h'    }, factor: 0.85 },
        { id: 'strong',   label: { it: 'Forte',    en: 'Strong'   }, desc: { it: '40–60 km/h',    en: '40–60 km/h'    }, factor: 0.70 }
      ],
      terrain: [
        { id: 'firm', label: { it: 'Solido/piastre',   en: 'Firm'  }, desc: { it: 'Solido/piastre',   en: 'Firm ground / pads'  }, factor: 1.00 },
        { id: 'soft', label: { it: 'Terreno morbido',  en: 'Soft'  }, desc: { it: 'Terreno morbido',  en: 'Soft ground'         }, factor: 0.85 }
      ]
    },
    fleet: [
      { plate: 'IJ789KL', sn: 'LTM1060-2201', insp: '2025-02-10' }
    ]
  },

  TADANO_GR1000XL: {
    id: 'GR1000XL',
    label: { it: 'Tadano GR-1000XL', en: 'Tadano GR-1000XL' },
    maxBoomLength: 47,
    svgFile: 'img/gr1000xl.svg',
    loadCharts: [
      {
        outriggers: 100, boomLength: 12, cw: 18200,
        entries: [
          { r: 3, cap: 90700 }, { r: 3.5, cap: 77100 }, { r: 4, cap: 67100 },
          { r: 4.5, cap: 59400 }, { r: 5, cap: 53000 }, { r: 6, cap: 43500 },
          { r: 7, cap: 36600 }, { r: 8, cap: 31200 }, { r: 9, cap: 27000 }
        ]
      },
      {
        outriggers: 100, boomLength: 24, cw: 18200,
        entries: [
          { r: 4.5, cap: 52000 }, { r: 5, cap: 47500 }, { r: 6, cap: 40000 },
          { r: 7, cap: 34500 }, { r: 8, cap: 30000 }, { r: 10, cap: 23500 },
          { r: 12, cap: 19000 }, { r: 14, cap: 15500 }, { r: 16, cap: 13000 },
          { r: 18, cap: 11000 }, { r: 20, cap: 9500 }
        ]
      },
      {
        outriggers: 100, boomLength: 36, cw: 18200,
        entries: [
          { r: 5, cap: 42000 }, { r: 7, cap: 31000 }, { r: 10, cap: 21500 },
          { r: 12, cap: 17500 }, { r: 14, cap: 14500 }, { r: 16, cap: 12000 },
          { r: 18, cap: 10200 }, { r: 20, cap: 8800 }, { r: 24, cap: 6600 },
          { r: 28, cap: 5000 }, { r: 32, cap: 3900 }
        ]
      },
      {
        outriggers: 100, boomLength: 47, cw: 18200,
        entries: [
          { r: 7, cap: 27000 }, { r: 10, cap: 19000 }, { r: 12, cap: 15500 },
          { r: 14, cap: 13000 }, { r: 16, cap: 10800 }, { r: 18, cap: 9200 },
          { r: 20, cap: 8000 }, { r: 24, cap: 6000 }, { r: 28, cap: 4600 },
          { r: 32, cap: 3600 }, { r: 36, cap: 2800 }, { r: 40, cap: 2200 }
        ]
      },
      {
        outriggers: 75, boomLength: 12, cw: 18200,
        entries: [
          { r: 3, cap: 68000 }, { r: 4, cap: 50000 }, { r: 5, cap: 40000 },
          { r: 6, cap: 33000 }, { r: 7, cap: 27500 }, { r: 8, cap: 23500 }
        ]
      },
      {
        outriggers: 75, boomLength: 24, cw: 18200,
        entries: [
          { r: 5, cap: 36000 }, { r: 7, cap: 26000 }, { r: 10, cap: 18000 },
          { r: 12, cap: 14500 }, { r: 14, cap: 12000 }, { r: 16, cap: 10000 },
          { r: 18, cap: 8500 }
        ]
      },
      {
        outriggers: 75, boomLength: 36, cw: 18200,
        entries: [
          { r: 7, cap: 23000 }, { r: 10, cap: 16000 }, { r: 12, cap: 13000 },
          { r: 14, cap: 10800 }, { r: 16, cap: 9000 }, { r: 18, cap: 7600 },
          { r: 20, cap: 6500 }, { r: 24, cap: 4800 }
        ]
      },
      {
        outriggers: 0, boomLength: 12, cw: 18200,
        entries: [
          { r: 3, cap: 36000 }, { r: 4, cap: 28000 }, { r: 5, cap: 22500 },
          { r: 6, cap: 18500 }, { r: 7, cap: 15500 }
        ]
      }
    ],
    reductions: {
      wind: [
        { id: 'calm',     label: { it: 'Calmo',    en: 'Calm'     }, desc: { it: '< 20 km/h',     en: '< 20 km/h'     }, factor: 1.00 },
        { id: 'moderate', label: { it: 'Moderato', en: 'Moderate' }, desc: { it: '20–40 km/h',    en: '20–40 km/h'    }, factor: 0.85 },
        { id: 'strong',   label: { it: 'Forte',    en: 'Strong'   }, desc: { it: '40–60 km/h',    en: '40–60 km/h'    }, factor: 0.70 }
      ],
      terrain: [
        { id: 'firm', label: { it: 'Solido/piastre',   en: 'Firm'  }, desc: { it: 'Solido/piastre',   en: 'Firm ground / pads'  }, factor: 1.00 },
        { id: 'soft', label: { it: 'Terreno morbido',  en: 'Soft'  }, desc: { it: 'Terreno morbido',  en: 'Soft ground'         }, factor: 0.85 }
      ]
    },
    fleet: [
      { plate: 'MN012OP', sn: 'GR1000-7801', insp: '2024-11-20' },
      { plate: 'QR345ST', sn: 'GR1000-7802', insp: '2025-02-28' }
    ]
  }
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
