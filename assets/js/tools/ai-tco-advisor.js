/* AI TCO advisor (en/insights/ai-tco-advisor). No network.
   On the Lovable relaunch an AI model reads the description and fills in the TCO calculator (src/lib/demo-tools/demo.server.ts,
   tco-map.ts); that model does not run here. The page keeps Lovable's form (label, example, 600-character limit, 10 characters
   minimum from src/components/site/demo/TcoAdvisor.tsx) and sends the description to a partner by opening the visitor's email app. */
(function () {
'use strict';
const form = document.getElementById('adv-form');
if (!form) return;
/* a field marked invalid is cleared as soon as it is changed */
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
const text = form.elements.description, count = document.getElementById('adv-count'), sent = document.getElementById('adv-sent');
text.addEventListener('input', () => { count.textContent = text.value.length + ' / 600'; });
form.addEventListener('submit', e => {
  e.preventDefault();
  if (text.value.trim().length < 10) { text.setAttribute('aria-invalid', 'true'); text.focus(); return; }
  text.removeAttribute('aria-invalid');
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: AI TCO advisor') + '&body=' + encodeURIComponent('How will your organisation use AI?\n' + text.value.trim() + '\n');
  sent.hidden = false;
});
})();
