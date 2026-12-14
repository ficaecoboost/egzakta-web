/* LM TEK sizing (en/insights/lm-tek-sizing). Runs in the browser, no network, no prices.
   Ported from the Lovable relaunch: src/lib/demo-tools/sizing.ts (sizeDeployment and its planning assumptions)
   and src/components/site/demo/SizingTool.tsx (defaults, limits, results, server row). Texts: src/lib/demo-tools/copy.ts.
   Left out: Bottom (AI)'s written explanation of the result (an AI model on Lovable's server). */
(function () {
'use strict';
const MODELS = { small: { totalB: 8, activeB: 8, kvGbPer1k: 0.13 }, medium: { totalB: 32, activeB: 32, kvGbPer1k: 0.26 }, large: { totalB: 70, activeB: 70, kvGbPer1k: 0.33 }, moe: { totalB: 120, activeB: 5, kvGbPer1k: 0.08 } };
const BYTES = { fp8: 1, bf16: 2, int4: 0.5 };
const GPUS = { g48: { memoryGb: 48, bandwidthGbs: 864 }, g96: { memoryGb: 96, bandwidthGbs: 1792 }, g141: { memoryGb: 141, bandwidthGbs: 4800 } };
const GPUS_PER_SERVER = 8, SERVER_SUSTAINED_KW = 8;
const USABLE = 0.9, EFFICIENCY = 0.6, WEIGHT_OVERHEAD = 1.1;
const BATCH_GAIN_DENSE = 24, BATCH_GAIN_MOE = 3;
const powerOfTwoAtLeast = n => [1, 2, 4, 8].find(p => p >= n) || 8;
function size(input) {
  const model = MODELS[input.model], gpu = GPUS[input.gpu];
  const usable = gpu.memoryGb * USABLE;
  const weightsGb = model.totalB * BYTES[input.precision] * WEIGHT_OVERHEAD;
  const activeGb = model.activeB * BYTES[input.precision] * WEIGHT_OVERHEAD;
  const concurrent = Math.max(1, Math.ceil(input.users * input.concurrencyPct / 100));
  const kvGb = concurrent * input.contextK * model.kvGbPer1k;
  const groupSize = powerOfTwoAtLeast(Math.ceil(weightsGb / (usable * 0.8)));
  const fitsInServer = weightsGb <= usable * 0.8 * GPUS_PER_SERVER;
  const memoryGpus = Math.ceil((weightsGb + kvGb) / usable);
  const neededTps = concurrent * input.tokensPerSecond;
  const batchGain = model.activeB < model.totalB ? BATCH_GAIN_MOE : BATCH_GAIN_DENSE;
  const tpsPerGpu = (EFFICIENCY * gpu.bandwidthGbs / activeGb) * batchGain;
  const throughputGpus = Math.ceil(neededTps / tpsPerGpu);
  const replicas = Math.max(1, Math.ceil(Math.max(memoryGpus, throughputGpus, groupSize) / groupSize));
  const rawGpus = replicas * groupSize;
  const gpus = rawGpus <= GPUS_PER_SERVER ? powerOfTwoAtLeast(rawGpus) : Math.ceil(rawGpus / GPUS_PER_SERVER) * GPUS_PER_SERVER;
  const servers = Math.ceil(gpus / GPUS_PER_SERVER);
  return { concurrent, weightsGb: Math.round(weightsGb), kvGb: Math.round(kvGb), groupSize, fitsInServer, neededTps, tpsPerGpu: Math.round(tpsPerGpu), limitedBy: throughputGpus > memoryGpus ? 'throughput' : 'memory', gpus, servers, rackUnits: servers * 4, sustainedKw: servers * SERVER_SUSTAINED_KW };
}
const DEFAULTS = { model: 'large', users: 800, concurrencyPct: 10, tokensPerSecond: 20, contextK: 8, precision: 'fp8', gpu: 'g96' };
const LIMITS = { users: [1, 100000], concurrencyPct: [1, 100], tokensPerSecond: [5, 100], contextK: [2, 128] };
const clampField = (key, raw) => { const [min, max] = LIMITS[key]; return Math.max(min, Math.min(max, Math.round(Number(raw) || min))); };
const api = { MODELS, BYTES, GPUS, DEFAULTS, LIMITS, size, clampField };
if (typeof module === 'object' && module.exports) { module.exports = api; return; }

/* ---------- page ---------- */
const root = document.getElementById('sizing');
if (!root) return;
const fmt = n => new Intl.NumberFormat('en-GB').format(n);
const LIMITED = { memory: 'Memory decides the size of this deployment.', throughput: 'Answer speed decides the size of this deployment.' };
const input = Object.assign({}, DEFAULTS);
const $ = s => root.querySelector(s);
const out = (k, v) => { $('[data-out="' + k + '"]').textContent = v; };
let summary = '', quiet = true; /* the first render does not announce */
root.addEventListener('submit', e => e.preventDefault());
function render() {
  const r = size(input);
  out('gpus', fmt(r.gpus)); out('servers', fmt(r.servers)); out('rack', fmt(r.rackUnits) + 'U'); out('power', fmt(r.sustainedKw) + ' kW');
  out('concurrent', fmt(r.concurrent)); out('throughput', fmt(r.neededTps)); out('memory', fmt(r.weightsGb) + ' + ' + fmt(r.kvGb)); out('group', fmt(r.groupSize));
  out('limited', LIMITED[r.limitedBy]);
  /* one 4U block per server with its eight GPU slots, at most 12 drawn (decorative; the counts are above) */
  const row = $('[data-servers]'); row.textContent = '';
  const shown = Math.min(r.servers, 12);
  for (let s = 0; s < shown; s++) {
    const box = document.createElement('span'); box.className = 'srv';
    for (let g = 0; g < 8; g++) { const slot = document.createElement('i'); if (s * 8 + g < r.gpus) slot.className = 'on'; box.appendChild(slot); }
    row.appendChild(box);
  }
  if (r.servers > shown) { const more = document.createElement('span'); more.className = 'srv-more'; more.textContent = '+' + fmt(r.servers - shown); row.appendChild(more); }
  summary = 'GPUs: ' + r.gpus + ', LM TEK 4U8GPU10KW servers: ' + r.servers;
  if (quiet) { quiet = false; return; }
  document.getElementById('sizing-status').textContent = fmt(r.gpus) + ' GPUs, ' + fmt(r.servers) + ' LM TEK 4U8GPU10KW ' + (r.servers === 1 ? 'server' : 'servers') + ', ' + fmt(r.rackUnits) + 'U, ' + fmt(r.sustainedKw) + ' kW. ' + LIMITED[r.limitedBy];
}
root.addEventListener('input', e => {
  const el = e.target, key = el.name;
  if (!(key in DEFAULTS)) return;
  if (el.tagName === 'SELECT') input[key] = el.value;
  else { if (el.value.trim() === '') return; input[key] = clampField(key, el.value); }
  render();
});
root.addEventListener('change', e => { const el = e.target; if (el.name in LIMITS) { input[el.name] = clampField(el.name, el.value); el.value = String(input[el.name]); render(); } });
/* "Discuss this with a partner": the visitor's email app opens with the result filled in (no server on this site) */
const talk = document.getElementById('sizing-talk');
if (talk) talk.addEventListener('click', e => {
  e.preventDefault();
  const labels = [...root.querySelectorAll('select,input')].map(el => { const l = root.querySelector('label[for="' + el.id + '"]'); const v = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value; return (l ? l.textContent.trim() : el.name) + ': ' + v; });
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: LM TEK sizing') + '&body=' + encodeURIComponent(labels.join('\n') + '\n\n' + summary + '\n');
  document.getElementById('sizing-sent').hidden = false;
});
render();
})();
