/* Process sketch (en/insights/process-sketch). No network.
   On the Lovable relaunch an AI model turns the description into a flow of steps (src/lib/demo-tools/demo.server.ts, process.ts);
   that model does not run here. The page keeps Lovable's form (label, example, 1,200-character limit, 20 characters minimum from
   src/components/site/demo/ProcessTool.tsx) and sends the description to a partner by opening the visitor's email app. */
(function () {
'use strict';
const form = document.getElementById('proc-form');
if (!form) return;
/* a field marked invalid is cleared as soon as it is changed */
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
const text = form.elements.description, count = document.getElementById('proc-count'), sent = document.getElementById('proc-sent');
text.addEventListener('input', () => { count.textContent = text.value.length + ' / 1200'; });
form.addEventListener('submit', e => {
  e.preventDefault();
  if (text.value.trim().length < 20) { text.setAttribute('aria-invalid', 'true'); text.focus(); return; }
  text.removeAttribute('aria-invalid');
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: Process sketch') + '&body=' + encodeURIComponent('Which process should be faster or more reliable?\n' + text.value.trim() + '\n');
  sent.hidden = false;
});
})();
