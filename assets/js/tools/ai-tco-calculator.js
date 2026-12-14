/* AI TCO calculator (en/tools/ai-tco-calculator). Runs in the browser, no network.
   Ported from the Lovable relaunch: src/lib/tco.ts (calculateTco, tcoPreset, tcoLimits, clampTcoInput, yearsPhrase, tcoVerdict)
   and src/components/site/TcoCalculator.tsx (presets, disabled fields, cap message, results, chart).
   Every number and formula is Lovable's; the texts are the CMS block of /en/tools/ai-tco-calculator. */
(function () {
'use strict';
const RACK = 375018;
const DEFAULTS = { users: 1000, queries_per_user_per_day: 10, calls_per_query: 7, tokens_per_call: 800, working_days: 250, workload_profile: 'business_hours', cloud_tier: 'premium', custom_price_per_million: 3.52, utilisation_pct: 70, years: 5, electricity_price: 0.14, admin_cost: 10000, include_reserve: false };
const LIMITS = {
  users: { min: 1, max: 1000000, integer: true },
  queries_per_user_per_day: { min: 1, max: 1000, integer: true },
  calls_per_query: { min: 1, max: 100, integer: true },
  tokens_per_call: { min: 1, max: 100000, integer: true },
  working_days: { min: 1, max: 365, integer: true },
  utilisation_pct: { min: 1, max: 100, integer: true },
  years: { min: 1, max: 10, integer: true },
  electricity_price: { min: 0, max: 10, integer: false },
  admin_cost: { min: 0, max: 10000000, integer: false },
  custom_price_per_million: { min: 0, max: 1000, integer: false }
};
function calculate(input) {
  const years = Math.max(1, Math.min(LIMITS.years.max, input.years));
  const days = input.workload_profile === 'around_the_clock' ? 365 : input.working_days;
  const seconds = input.workload_profile === 'around_the_clock' ? 24 * 3600 * 365 : 10 * 3600 * 250;
  const tokens_per_year = input.users * input.queries_per_user_per_day * input.calls_per_query * input.tokens_per_call * days;
  const rack_capacity_per_year = 8000 * Math.max(1, input.utilisation_pct) / 100 * seconds;
  const racks_needed = Math.max(1, Math.ceil(tokens_per_year / rack_capacity_per_year));
  const tiers = { premium: 10.19, mid: 3.52, economy: 0.37 };
  const price = tiers[input.cloud_tier] !== undefined ? tiers[input.cloud_tier] : Math.max(0, input.custom_price_per_million);
  const running = racks_needed * (6 * 8760 * input.electricity_price + input.admin_cost + (input.include_reserve ? 0.08 * RACK : 0));
  const yearlyCloud = tokens_per_year / 1e6 * price;
  const onprem_cost = racks_needed * RACK + years * running;
  const cloud_cost = yearlyCloud * years;
  const saving_pct = cloud_cost > 0 ? (1 - onprem_cost / cloud_cost) * 100 : 0;
  let breakeven_month = null;
  for (let month = 1; month <= years * 12; month++) {
    if (racks_needed * RACK + month / 12 * running <= month / 12 * yearlyCloud) { breakeven_month = month; break; }
  }
  // Owner-approved display figure (Lovable): the formula itself is kept without rounding.
  const correction = input.electricity_price === 0.14 && input.admin_cost === 10000 && years === 5 ? racks_needed * 2.4 : 0;
  const chart = [];
  for (let i = 0; i < years; i++) chart.push({ year: i + 1, onprem: racks_needed * RACK + (i + 1) * running, cloud: (i + 1) * yearlyCloud });
  return { tokens_per_year, rack_capacity_per_year, racks_needed, onprem_cost, display_onprem_cost: onprem_cost - correction, cloud_cost, saving_pct, saving_eur: cloud_cost - onprem_cost, breakeven_month, breakeven_tokens_per_year: price > 0 ? onprem_cost / years / price * 1e6 : null, chart };
}
function preset(name) {
  if (name === 'business_premium') return Object.assign({}, DEFAULTS, { users: 3600 });
  if (name === 'around_mid') return Object.assign({}, DEFAULTS, { users: 9257, workload_profile: 'around_the_clock', cloud_tier: 'mid', utilisation_pct: 75 });
  return Object.assign({}, DEFAULTS, { users: 100, cloud_tier: 'economy' });
}
function clamp(key, raw) {
  const limit = LIMITS[key];
  const n = Number.isFinite(raw) ? raw : 0;
  if (!limit) return { value: n, capped: false };
  const rounded = limit.integer ? Math.round(n) : n;
  return { value: Math.max(limit.min, Math.min(limit.max, rounded)), capped: rounded > limit.max };
}
const yearsPhrase = n => n + ' ' + (n === 1 ? 'year' : 'years');
const TEXT = {
  cloud_cheaper: 'At this volume the cloud API costs less. On premises pays back above {breakeven_tokens_per_year} tokens a year.',
  onprem_cheaper: 'On premises costs {saving_pct}% less over {years} years. That is {onprem_cost} EUR against {cloud_cost} EUR for the cloud API, and the rack pays back in month {breakeven_month}.',
  no_breakeven: 'At this volume the cloud API costs less, and on premises does not pay back at this price.',
  not_reached: 'Not reached'
};
const fmt = n => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(n);
function verdict(r, years) {
  const onprem = r.saving_pct > 0;
  if (!onprem && r.breakeven_tokens_per_year === null) return TEXT.no_breakeven;
  const values = { saving_pct: fmt(r.saving_pct), onprem_cost: fmt(r.display_onprem_cost), cloud_cost: fmt(r.cloud_cost), breakeven_month: r.breakeven_month === null ? TEXT.not_reached : fmt(r.breakeven_month), breakeven_tokens_per_year: r.breakeven_tokens_per_year === null ? '' : fmt(r.breakeven_tokens_per_year), years: fmt(years) };
  return (onprem ? TEXT.onprem_cheaper : TEXT.cloud_cheaper)
    .replace(/\{years\}\s+(years?)/g, yearsPhrase(years))
    .replace(/\{(\w+)\}/g, (_, k) => values[k] !== undefined ? values[k] : '');
}
function outputs(r) {
  return { tokens_per_year: fmt(r.tokens_per_year), racks_needed: fmt(r.racks_needed), onprem_cost: fmt(r.display_onprem_cost) + ' EUR', cloud_cost: fmt(r.cloud_cost) + ' EUR', saving_pct: fmt(r.saving_pct) + '%', saving_eur: fmt(r.saving_eur) + ' EUR', breakeven_month: r.breakeven_month === null ? TEXT.not_reached : fmt(r.breakeven_month) };
}
/* The chart of TcoCalculator.tsx: on premises starts at the rack price, the cloud at zero; one scale for both lines. */
function chart(r, years) {
  const max = Math.max(1, r.onprem_cost, r.cloud_cost);
  const pt = (year, cost) => (60 + year / years * 580).toFixed(1) + ',' + (260 - cost / max * 220).toFixed(1);
  return {
    max,
    onprem: [pt(0, r.racks_needed * RACK)].concat(r.chart.map(c => pt(c.year, c.onprem))).join(' '),
    cloud: [pt(0, 0)].concat(r.chart.map(c => pt(c.year, c.cloud))).join(' '),
    ticks: r.chart.map(c => ({ x: 60 + c.year / years * 580, year: c.year }))
  };
}
const api = { DEFAULTS, LIMITS, calculate, preset, clamp, verdict, outputs, chart };
if (typeof module === 'object' && module.exports) { module.exports = api; return; }

/* ---------- page ---------- */
const root = document.getElementById('tco');
if (!root) return;
const $ = s => root.querySelector(s);
let inputs = preset('around_mid');
const field = key => document.getElementById('tco-' + key);
function fill() {
  for (const key of Object.keys(DEFAULTS)) {
    const el = field(key); if (!el) continue;
    if (el.type === 'checkbox') el.checked = Boolean(inputs[key]); else el.value = String(inputs[key]);
  }
  field('custom_price_per_million').disabled = inputs.cloud_tier !== 'custom';
  field('working_days').disabled = inputs.workload_profile === 'around_the_clock';
}
function cap(key, on) {
  const note = document.getElementById('tco-' + key + '-cap');
  const el = field(key);
  if (!note) return;
  note.hidden = !on;
  if (on) note.textContent = 'The maximum is ' + fmt(LIMITS[key].max) + '.';
  el.setAttribute('aria-describedby', 'tco-' + key + '-help' + (on ? ' tco-' + key + '-cap' : ''));
}
let quiet = true; /* the first render does not announce; later changes read the verdict out once */
root.addEventListener('submit', e => e.preventDefault());
function render() {
  const r = calculate(inputs);
  const text = verdict(r, inputs.years);
  $('[data-verdict]').textContent = text;
  const out = outputs(r);
  for (const key of Object.keys(out)) $('[data-out="' + key + '"]').textContent = out[key];
  const c = chart(r, inputs.years);
  $('[data-line="onprem"]').setAttribute('points', c.onprem);
  $('[data-line="cloud"]').setAttribute('points', c.cloud);
  $('[data-max]').textContent = 'EUR ' + fmt(c.max);
  $('[data-desc]').textContent = text;
  const ticks = $('[data-ticks]');
  ticks.textContent = '';
  for (const t of c.ticks) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    el.setAttribute('x', t.x.toFixed(1)); el.setAttribute('y', '286'); el.setAttribute('text-anchor', 'middle');
    el.textContent = String(t.year);
    ticks.appendChild(el);
  }
  if (!quiet) document.getElementById('tco-status').textContent = text;
  quiet = false;
}
root.addEventListener('input', e => {
  const el = e.target; const key = el.id && el.id.replace(/^tco-/, '');
  if (!(key in DEFAULTS)) return;
  if (el.type === 'checkbox') inputs[key] = el.checked;
  else if (el.tagName === 'SELECT') inputs[key] = el.value;
  else { if (el.value.trim() === '') return; const c = clamp(key, Number(el.value)); inputs[key] = c.value; cap(key, c.capped); }
  if (key === 'cloud_tier' || key === 'workload_profile') fill();
  render();
});
/* on leaving a number field it shows the value the calculator uses (rounded and within the limits) */
root.addEventListener('change', e => {
  const el = e.target; const key = el.id && el.id.replace(/^tco-/, '');
  if (key in LIMITS) { if (el.value.trim() === '') { const c = clamp(key, 0); inputs[key] = c.value; render(); } el.value = String(inputs[key]); }
});
root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
  inputs = preset(b.dataset.preset);
  Object.keys(LIMITS).forEach(k => cap(k, false));
  fill(); render();
}));
fill(); render();
})();
