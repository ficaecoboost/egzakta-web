/* Document demo (en/insights/document-demo). No network.
   The three fictional documents and the field lists are Lovable's (src/lib/demo-tools/documents.ts, copy.ts); the radio choices,
   the show/hide button and the question field follow src/components/site/demo/DocumentTool.tsx. On Lovable KVARK's model writes
   the summary, the extracted values and the answers; that does not run here, so nothing is generated. The request goes to a
   partner by opening the visitor's email app. */
(function () {
'use strict';
const form = document.getElementById('doc-form');
if (!form) return;
/* a field marked invalid is cleared as soon as it is changed */
form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
const toggle = document.getElementById('doc-toggle'), sent = document.getElementById('doc-sent');
const bodies = document.querySelectorAll('[data-doc-body]'), fields = document.querySelectorAll('[data-doc-fields]');
const ask = document.getElementById('doc-ask'), question = form.elements.question;
const doc = () => form.elements.document.value, task = () => form.elements.task.value;
function sync() {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  bodies.forEach(b => { b.hidden = !open || b.dataset.docBody !== doc(); });
  toggle.setAttribute('aria-controls', 'doc-body-' + doc());
  fields.forEach(f => { f.hidden = task() !== 'extract' || f.dataset.docFields !== doc(); });
  ask.hidden = task() !== 'ask';
  question.required = task() === 'ask';
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Hide the document' : 'Show the document';
  sync();
});
form.addEventListener('change', sync);
form.addEventListener('submit', e => {
  e.preventDefault();
  if (task() === 'ask' && question.value.trim().length < 3) { question.setAttribute('aria-invalid', 'true'); question.focus(); return; }
  question.removeAttribute('aria-invalid');
  const pick = name => form.querySelector('input[name="' + name + '"]:checked').closest('label').querySelector('b').textContent;
  const body = 'Sample document: ' + pick('document') + '\nWhat should KVARK do? ' + pick('task') + (task() === 'ask' ? '\nYour question about this document: ' + question.value.trim() : '');
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: Document demo') + '&body=' + encodeURIComponent(body + '\n');
  sent.hidden = false;
});
sync();
})();
