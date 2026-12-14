/* AI use-case finder (en/insights/ai-use-cases). Runs in the browser, no network.
   On the Lovable relaunch every use case is written by an AI model against its own cited page (src/lib/ai-tools/tools.server.ts),
   so no cases are generated here. What is ported is deterministic: the questions and option values (docs/phase79b/cms-seed.json,
   industries from the page), the AI team member by role (operations and customer service go to Up, the rest to Strange) with its
   comment, the partner Lovable returned (docs/phase79e/usecases-transcripts.json; Up hands over to Aleksandar Radoičić on the
   AI team page) and the cross-industry paths (ai_tool_copy usecases.cross_paths, migration 0063). The result links the industry page. */
(function () {
'use strict';
const PROCESS_ROLES = ['operations', 'service'];
function route(answers) {
  const process = PROCESS_ROLES.includes(answers.audience);
  return { member: process ? 'u' : 's', industry: '/en/industries/' + answers.industry };
}
const api = { route };
if (typeof module === 'object' && module.exports) { module.exports = api; return; }

/* ---------- page ---------- */
const form = document.getElementById('uc-form'), result = document.getElementById('uc-result');
if (!form || !result) return;
/* a field marked invalid is cleared as soon as it is changed */
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
let summary = '';
form.addEventListener('submit', e => {
  e.preventDefault();
  for (const el of form.querySelectorAll('select')) {
    if (!el.value) { el.setAttribute('aria-invalid', 'true'); el.focus(); return; }
    el.removeAttribute('aria-invalid');
  }
  const answers = { industry: form.elements.industry.value, audience: form.elements.audience.value };
  const r = route(answers);
  const src = result.querySelector('[data-dest="' + r.industry + '"]'), link = result.querySelector('[data-slot="industry"]');
  link.href = src.href; link.firstChild.textContent = src.textContent;
  result.querySelectorAll('[data-member]').forEach(m => { m.hidden = m.dataset.member !== r.member; });
  summary = [...form.querySelectorAll('select')].map(el => form.querySelector('label[for="' + el.id + '"]').textContent.trim() + ': ' + el.options[el.selectedIndex].text).join('\n');
  form.hidden = true; result.hidden = false;
  result.querySelector('h2').focus();
});
document.getElementById('uc-talk').addEventListener('click', e => {
  e.preventDefault();
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: AI use-case finder') + '&body=' + encodeURIComponent(summary + '\n');
  document.getElementById('uc-sent').hidden = false;
});
document.getElementById('uc-reset').addEventListener('click', () => {
  form.reset(); document.getElementById('uc-sent').hidden = true;
  result.hidden = true; form.hidden = false; form.querySelector('select').focus();
});
})();
