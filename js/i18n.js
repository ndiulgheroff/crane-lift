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
  // Center panel
  crane_view: { it: 'Vista Gru', en: 'Crane View' },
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
  // Right panel
  results: { it: 'Risultati', en: 'Results' },
  margin: { it: 'Margine', en: 'Margin' },
  within_limits: { it: 'Entro i limiti', en: 'Within Limits' },
  overload: { it: 'SOVRACCARICO', en: 'OVERLOAD' },
  radius_too_far: { it: 'RAGGIO FUORI LIMITE', en: 'RADIUS OUT OF RANGE' },
  radius_too_close: { it: 'RAGGIO TROPPO CORTO', en: 'RADIUS TOO CLOSE' },
  no_table: { it: 'TABELLA NON TROVATA', en: 'NO TABLE MATCH' },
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

export function t(key) {
  return STRINGS[key]?.[currentLang] || STRINGS[key]?.it || key;
}

export function tLabel(labelObj) {
  if (typeof labelObj === 'string') return labelObj;
  return labelObj?.[currentLang] || labelObj?.it || '';
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('crane-lang', lang);
}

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
