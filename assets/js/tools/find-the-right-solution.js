/* Find the right solution (en/insights/find-the-right-solution). Runs in the browser, no network.
   Ported from the Lovable relaunch: matchSolution() in src/lib/ai-tools/core.ts (first match over the ordered published rules)
   with the English rules of docs/phase79d/cms-seed.json (ai_solution_rules: the goal decides the primary and secondary
   recommendation, the offer and the partner; the other answers are not part of any rule), and the labels of
   docs/phase79b/cms-seed.json (ai_tool_copy, solution). Partner names as Lovable returned them (docs/phase79e/solution-transcripts.json)
   and, for AI Lab and AI Infrastructure, as the AI team page hands over (Marko Dadić, Mark Tanko); titles from Leadership.
   Left out: the two sentences Lovable's AI model writes about each recommendation; the result shows each page's own description. */
(function () {
'use strict';
const RULES = [
  { sort: 0, goal: 'strategy', primary: '/en/what-we-do/consulting', secondary: '/en/offers/ai-readiness-assessment', offer: '/en/offers/ai-readiness-assessment', partner: 'ljiljana-milic' },
  { sort: 1, goal: 'process', primary: '/en/what-we-do/solutions', secondary: '/en/what-we-do/kvark', offer: '/en/offers/ai-readiness-assessment', partner: 'aleksandar-radoicic' },
  { sort: 2, goal: 'platform', primary: '/en/what-we-do/kvark', secondary: '/en/what-we-do/infrastructure', offer: '/en/offers/kvark-pilot-to-production', partner: 'marko-dadic' },
  { sort: 3, goal: 'research', primary: '/en/what-we-do/ai-lab', secondary: '/en/what-we-do/infrastructure', offer: '/en/offers/ai-readiness-assessment', partner: 'marko-dadic' },
  { sort: 4, goal: 'hardware', primary: '/en/what-we-do/infrastructure', secondary: '/en/what-we-do/kvark', offer: '/en/offers/kvark-pilot-to-production', partner: 'mark-tanko' }
];
const KEYS = ['goal', 'regulated', 'residency', 'stage', 'audience'];
/* a rule field left empty matches any answer (Lovable's matchSolution) */
function match(answers) {
  return RULES.slice().sort((a, b) => a.sort - b.sort).find(r => KEYS.every(k => !r[k] || r[k] === answers[k])) || null;
}
const api = { RULES, match };
if (typeof module === 'object' && module.exports) { module.exports = api; return; }

/* ---------- page ---------- */
const form = document.getElementById('sol-form');
const result = document.getElementById('sol-result');
if (!form || !result) return;
/* a field marked invalid is cleared as soon as it is changed */
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
/* destination pages are written once in the page (data-dest), so the site's link rewriting covers them; the result reuses them */
const dest = p => result.querySelector('[data-dest="' + p + '"]');
const partner = id => result.querySelector('[data-partner="' + id + '"]');
let summary = '';
form.addEventListener('submit', e => {
  e.preventDefault();
  for (const el of form.querySelectorAll('select')) {
    if (!el.value) { el.setAttribute('aria-invalid', 'true'); el.focus(); return; }
    el.removeAttribute('aria-invalid');
  }
  const answers = Object.fromEntries(KEYS.map(k => [k, form.elements[k].value]));
  const rule = match(answers);
  if (!rule) return;
  const slots = { primary: rule.primary, secondary: rule.secondary };
  for (const kind of Object.keys(slots)) {
    const box = result.querySelector('[data-slot="' + kind + '"]'), src = dest(slots[kind]);
    box.querySelector('[data-text]').textContent = src.dataset.text;
    const a = box.querySelector('a'); a.href = src.href; a.firstChild.textContent = src.textContent;
  }
  const offer = result.querySelector('[data-slot="offer"] a'), o = dest(rule.offer);
  offer.href = o.href; offer.firstChild.textContent = o.textContent;
  result.querySelectorAll('[data-partner]').forEach(p => { p.hidden = p !== partner(rule.partner); });
  summary = [...form.querySelectorAll('select')].map(el => form.querySelector('label[for="' + el.id + '"]').textContent.trim() + ': ' + el.options[el.selectedIndex].text).join('\n')
    + '\n\nPrimary recommendation: ' + dest(rule.primary).textContent + '\nSecondary recommendation: ' + dest(rule.secondary).textContent + '\nThe offer: ' + o.textContent;
  form.hidden = true; result.hidden = false;
  result.querySelector('h2').focus();
});
document.getElementById('sol-talk').addEventListener('click', e => {
  e.preventDefault();
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: Find the right solution') + '&body=' + encodeURIComponent(summary + '\n');
  document.getElementById('sol-sent').hidden = false;
});
document.getElementById('sol-reset').addEventListener('click', () => {
  form.reset(); document.getElementById('sol-sent').hidden = true;
  result.hidden = true; form.hidden = false; form.querySelector('select').focus();
});
})();
