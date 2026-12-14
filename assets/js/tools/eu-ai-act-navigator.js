/* EU AI Act navigator (en/insights/eu-ai-act-navigator). Runs in the browser, no network.
   Ported from the Lovable relaunch: classifyNavigator() in src/lib/ai-tools/core.ts with the published English rules of
   drizzle/migrations/0063_phase79e_navigator_rules.sql (triggers, people, category, lead), the role from the "build" answer
   (src/lib/ai-tools/tools.server.ts) and the labels of docs/phase79b/cms-seed.json (ai_tool_copy, navigator).
   As on Lovable, the category comes from the described use and its effect on people, never from the sector.
   Left out: the three or four next actions Lovable's AI model writes for each system; the page links the guide and checklist they cite. */
(function () {
'use strict';
const GUIDE = '/en/insights/guides/eu-ai-act';
const RULES = [
  { sort: 10, triggers: ['credit', 'creditworth', 'credit score', 'loan'], people: '', category: 'high-risk', lead: 'The system is likely high-risk, because the guide classes evaluating the creditworthiness of natural persons as a high-risk use.' },
  { sort: 20, triggers: ['life insurance', 'health insurance'], people: '', category: 'high-risk', lead: 'The system is likely high-risk, because the guide classes risk assessment and pricing in life and health insurance as a high-risk use.' },
  { sort: 30, triggers: ['candidate', 'recruit', 'hiring', 'job applica', 'employment'], people: '', category: 'high-risk', lead: 'The system is likely high-risk, because the guide lists employment as a high-risk area when a system affects how people are selected.' },
  { sort: 40, triggers: ['public benefit', 'benefit eligib', 'eligibility for benefit', 'welfare', 'social benefit'], people: '', category: 'high-risk', lead: "The system is likely high-risk, because it decides on natural persons' access to essential public services and benefits, which the guide lists as a high-risk area." },
  { sort: 50, triggers: ['safety component', 'traffic control', 'traffic management', 'power grid', 'energy grid', 'electricity grid'], people: '', category: 'high-risk', lead: 'The system is likely high-risk if it is a safety component, because the guide classes AI used as a safety component as high-risk.' },
  { sort: 60, triggers: ['equipment', 'fault', 'maintenance', 'sensor', 'machine failure'], people: '', category: 'minimal', lead: 'The system is likely minimal risk, but this depends on whether it is a safety component in managing infrastructure, because the use case decides the category, not the sector.' },
  { sort: 70, triggers: ['chatbot', 'assistant', 'chat bot', 'conversational'], people: '', category: 'transparency', lead: 'The system likely has transparency obligations, because people must know when they are talking to an AI system.' },
  { sort: 90, triggers: [], people: 'yes', category: 'depends', lead: "The risk category depends on whether the system affects decisions on people's access to services, employment or education, because the use case decides the category, not the sector." },
  { sort: 100, triggers: [], people: '', category: 'minimal', lead: 'The system is likely minimal risk, but this depends on whether it is a safety component or affects decisions about people, because the use case decides the category, not the sector.' }
];
const LABELS = {
  'prohibited': 'Likely prohibited', 'high-risk': 'Likely high-risk', 'transparency': 'Likely transparency obligations', 'minimal': 'Likely minimal risk',
  'depends': 'The category depends on the use case', 'provider': 'Likely provider', 'deployer': 'Likely deployer'
};
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj');
function classify(description, people) {
  const d = fold(description);
  return RULES.slice().sort((a, b) => a.sort - b.sort).find(r => (!r.people || r.people === people) && (r.triggers.length === 0 || r.triggers.some(t => d.includes(fold(t))))) || null;
}
function assess(answers) {
  const rule = classify(answers.description || '', answers.people || '');
  const category = rule ? rule.category : 'depends';
  const role = answers.build || 'deployer';
  return { category, role, risk: LABELS[category], roleLabel: LABELS[role], lead: rule ? rule.lead : LABELS.depends, source: GUIDE };
}
const api = { RULES, LABELS, classify, assess };
if (typeof module === 'object' && module.exports) { module.exports = api; return; }

/* ---------- page ---------- */
const form = document.getElementById('nav-form');
const result = document.getElementById('nav-result');
if (!form || !result) return;
/* a field marked invalid is cleared as soon as it is changed */
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
const desc = form.elements.description, count = document.getElementById('nav-count');
desc.addEventListener('input', () => { count.textContent = desc.value.length + ' / 600'; });
let summary = '';
form.addEventListener('submit', e => {
  e.preventDefault();
  for (const el of form.querySelectorAll('textarea,select')) {
    const empty = !el.value.trim();
    if (empty) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (empty) { el.focus(); return; }
  }
  const a = { description: desc.value.trim(), people: form.elements.people.value, build: form.elements.build.value };
  const r = assess(a);
  result.querySelector('[data-risk]').textContent = r.risk;
  result.querySelector('[data-role]').textContent = r.roleLabel;
  result.querySelector('[data-lead]').textContent = r.lead;
  const pick = el => el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value.trim();
  summary = [...form.querySelectorAll('textarea,select')].map(el => form.querySelector('label[for="' + el.id + '"]').textContent.trim() + ': ' + pick(el)).join('\n')
    + '\n\nLikely risk category: ' + r.risk + '\nYour likely role: ' + r.roleLabel;
  form.hidden = true; result.hidden = false;
  const h = result.querySelector('h2'); h.focus();
});
document.getElementById('nav-talk').addEventListener('click', e => {
  e.preventDefault();
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: EU AI Act navigator') + '&body=' + encodeURIComponent(summary + '\n');
  document.getElementById('nav-sent').hidden = false;
});
document.getElementById('nav-reset').addEventListener('click', () => {
  form.reset(); count.textContent = '0 / 600'; document.getElementById('nav-sent').hidden = true;
  result.hidden = true; form.hidden = false; desc.focus();
});
})();
