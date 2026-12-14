/* Where is the pressure on your AI (en/insights/ai-pressure). Runs in the browser, no network, stores nothing.
   Ported from the Lovable relaunch: src/lib/instrument/scoring.ts (axesFrom, topAxis with the tie order control, data, vendor; levelOf; commentFor)
   and src/components/site/Instrument.tsx (seven questions with a comment after each answer, the result, the three questions of
   level 2, the summary for the partner). Questions, answers, scores, comments and texts: the CMS instrument of /en/insights/ai-pressure.
   Left out: the email gate and the PDF report (Lovable server and storage) and the partner handoff form; the summary opens
   the visitor's email app instead, as the contact page does. */
(function () {
'use strict';
const T = {
  intro: "Seven short questions, about two minutes. We don't ask for your name or company, and after each answer you get a short comment.",
  progress: 'Question {n} of {total}', next: 'Next question', see_result: 'See the result',
  result_heading: 'Where the pressure is on your AI',
  axis_data: 'Data', axis_vendor: 'Vendor dependence', axis_control: 'Control',
  level_low: 'low pressure', level_medium: 'medium pressure', level_high: 'high pressure',
  result_data: "The pressure is highest on data. That's where KVARK helps most directly: AI runs on your premises and data never leaves the building.",
  result_vendor: "The pressure is highest on dependence on one vendor. KVARK separates your processes from the model, so changing the model doesn't mean rebuilding.",
  result_control: 'The pressure is highest on control: a trail for every decision. Both the board and the regulator ask for it.',
  under_result: "That's usually the place to start. The anonymous part ends here; we go further only if you want to.",
  btn_deeper: 'I want a deeper analysis', btn_enough: "Thanks, that's enough", enough_reply: "Your result stays here, and I'm here if you need me.",
  step2: 'Personal: three questions', step3: 'Talk to a partner',
  l3_intro: 'The partner receives the summary below, and you can edit it before sending.',
  talk: 'Talk to a partner', send: 'Send to the partner', restart: 'Start again',
  sent: 'Your email app opened with the message ready. Send it from there.',
  sum_sector: 'Sector', sum_size: 'Size', sum_stage: 'Stage', sum_need: 'Need', sum_top: 'Top pressure', sum_deadline: 'Deadline', sum_decides: 'Who decides', sum_first: 'First step'
};
const Q = [
  { level: 1, axis: '', question: 'Which sector are you in?', answers: ['Bank', 'Insurance', 'Public sector', 'Energy and utilities', 'Other'], scores: [], comments: ["We'll read your answers for your sector.", "We'll read your answers for your sector.", "We'll read your answers for your sector.", "We'll read your answers for your sector.", 'Fine, the questions are the same for everyone.'] },
  { level: 1, axis: '', question: 'How large is your organisation?', answers: ['Up to 250 people', '250 to 1,000', 'Over 1,000'], scores: [], comments: ['Size changes the order of the steps, not the substance.', 'Size changes the order of the steps, not the substance.', 'Size changes the order of the steps, not the substance.'] },
  { level: 1, axis: '', question: 'Where are you with AI today?', answers: ['Still exploring', 'We have a pilot', 'AI is already in production'], scores: [], comments: ['Most start here, and the fastest way to learn is one real case.', "The pilot is where you decide where AI will run for good, and that's where most get stuck.", "Once AI is in production, the question is no longer whether it works, but who answers when it's wrong."] },
  { level: 1, axis: '', question: 'What do you need AI for most?', answers: ['Document search', 'Writing and summaries', 'Process automation', 'Analytics and decisions'], scores: [], comments: ["That's where value shows quickly, on real work.", "That's where value shows quickly, on real work.", 'We map the process first, then choose where AI helps.', "That's where value shows quickly, on real work."] },
  { level: 1, axis: 'data', question: 'Do your rules allow data to go to the public cloud?', answers: ['Yes', 'With restrictions', 'No'], scores: [1, 2, 3], comments: ["It's still worth knowing which data must never leave.", 'Restrictions usually mean sensitive data stays inside, and that can be separated.', 'Then AI has to run on your premises, which is why KVARK exists.'] },
  { level: 1, axis: 'vendor', question: 'If your AI vendor changed prices or terms, how hard would it be to switch?', answers: ['Easy', "We don't know", 'Hard'], scores: [1, 2, 3], comments: ['Worth testing that once in practice.', 'The most common answer, and worth checking before you need to.', "That's vendor lock-in, and the fix is to separate your processes from the model."] },
  { level: 1, axis: 'control', question: 'For decisions AI makes or proposes, do you have a trail you could show an auditor?', answers: ['Yes', 'Partly', 'No'], scores: [1, 2, 3], comments: ["That's the first thing a regulator asks, and you're covered.", 'What matters is knowing exactly where the trail is missing.', "That's where most of our AI governance conversations start."] },
  { level: 2, axis: '', question: 'Is there a deadline pressing you?', answers: ['Within six months', 'By the end of the year', 'No deadline'], scores: [], comments: [] },
  { level: 2, axis: '', question: 'Who decides on AI in your organisation?', answers: ['IT', 'The board', 'Risk and compliance', 'Not clear yet'], scores: [], comments: [] },
  { level: 2, axis: '', question: 'What would you solve first?', answers: ['Assess where we are', 'A pilot on one case', 'Infrastructure and platform'], scores: [], comments: [] }
];
const AXES = ['data', 'vendor', 'control'], TIE_ORDER = ['control', 'data', 'vendor'];
function axesFrom(answers) {
  const out = { data: 0, vendor: 0, control: 0 };
  Q.filter(q => q.level === 1).forEach((q, i) => { const a = answers[i]; if (q.axis && a !== undefined) out[q.axis] = q.scores[a] !== undefined ? q.scores[a] : 0; });
  return out;
}
function topAxis(axes) { const max = Math.max.apply(null, AXES.map(a => axes[a])); return TIE_ORDER.find(a => axes[a] === max); }
const levelOf = v => v >= 3 ? 'high' : v === 2 ? 'medium' : 'low';
const commentFor = (q, a) => q.comments[a] !== undefined ? q.comments[a] : (q.comments[0] || '');
const api = { T, Q, axesFrom, topAxis, levelOf, commentFor };
if (typeof module === 'object' && module.exports) { module.exports = api; return; }

/* ---------- page ---------- */
const root = document.getElementById('pressure');
if (!root) return;
const L1 = Q.filter(q => q.level === 1), L2 = Q.filter(q => q.level === 2);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let phase = 'l1', index = 0, answers = [], l2 = [], focus = false;
const stage = root.querySelector('[data-stage]');
const steps = root.querySelectorAll('[data-step]');
const radios = (name, q, chosen) => '<div class="choices">' + q.answers.map((a, i) => '<label class="choice"><input type="radio" name="' + name + '" value="' + i + '"' + (chosen === i ? ' checked' : '') + '><span>' + esc(a) + '</span></label>').join('') + '</div>';
const heading = text => '<h2 class="tq" tabindex="-1">' + esc(text) + '</h2>';
function draw() {
  const step = phase === 'l1' || phase === 'result' || phase === 'enough' ? 1 : phase === 'l3' || phase === 'sent' ? 3 : 2;
  steps.forEach(s => { const on = Number(s.dataset.step) === step; s.classList.toggle('on', on); if (on) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
  let h = '';
  if (phase === 'l1') {
    const q = L1[index], chosen = answers[index];
    h = (index === 0 ? '<p class="lead tintro">' + esc(T.intro) + '</p>' : '')
      + '<p class="tprog">' + esc(T.progress.replace('{n}', index + 1).replace('{total}', L1.length)) + '</p>'
      + '<fieldset><legend>' + heading(q.question) + '</legend>' + radios('q' + index, q, chosen) + '</fieldset>'
      + '<div class="tcomment" aria-live="polite">' + (chosen !== undefined ? '<p>' + esc(commentFor(q, chosen)) + '</p>' : '') + '</div>'
      + '<div class="tacts"><button class="btn btn-p" type="button" data-next' + (chosen === undefined ? ' disabled' : '') + '>' + esc(index < L1.length - 1 ? T.next : T.see_result) + ' <span class="arrow">→</span></button></div>';
  } else if (phase === 'result' || phase === 'enough') {
    const axes = axesFrom(answers), top = topAxis(axes);
    h = heading(T.result_heading)
      + '<ul class="axes">' + AXES.map(a => '<li><div><span>' + esc(T['axis_' + a]) + '</span><b>' + esc(T['level_' + levelOf(axes[a])]) + '</b></div><span class="ax" aria-hidden="true">' + [1, 2, 3].map(n => '<i' + (n <= axes[a] ? ' class="on"' : '') + '></i>').join('') + '</span></li>').join('') + '</ul>'
      + '<p class="tverdict">' + esc(T['result_' + top]) + '</p><p class="tunder">' + esc(T.under_result) + '</p>'
      + (phase === 'result'
        ? '<div class="tacts"><button class="btn btn-p" type="button" data-go="l2">' + esc(T.btn_deeper) + ' <span class="arrow">→</span></button><button class="btn btn-g" type="button" data-go="enough">' + esc(T.btn_enough) + '</button></div>'
        : '<p class="tcomment" role="status">' + esc(T.enough_reply) + '</p><div class="tacts"><button class="btn btn-g" type="button" data-go="restart">' + esc(T.restart) + '</button></div>');
  } else if (phase === 'l2') {
    h = heading(T.step2) + L2.map((q, qi) => '<fieldset class="tq2"><legend>' + esc(q.question) + '</legend>' + radios('l2-' + qi, q, l2[qi]) + '</fieldset>').join('')
      + '<div class="tacts"><button class="btn btn-p" type="button" data-go="l3"' + (L2.some((_, i) => l2[i] === undefined) ? ' disabled' : '') + '>' + esc(T.talk) + ' <span class="arrow">→</span></button></div>';
  } else if (phase === 'l3') {
    const ans = (qs, as, i) => as[i] === undefined ? '' : qs[i].answers[as[i]];
    const rows = [['sum_sector', ans(L1, answers, 0)], ['sum_size', ans(L1, answers, 1)], ['sum_stage', ans(L1, answers, 2)], ['sum_need', ans(L1, answers, 3)], ['sum_top', T['axis_' + topAxis(axesFrom(answers))]], ['sum_deadline', ans(L2, l2, 0)], ['sum_decides', ans(L2, l2, 1)], ['sum_first', ans(L2, l2, 2)]];
    h = heading(T.step3) + '<p class="tunder">' + esc(T.l3_intro) + '</p><form class="tsum" data-sum>'
      + rows.map(([k, v], i) => '<div class="fld"><label for="sum-' + i + '">' + esc(T[k]) + '</label><input type="text" id="sum-' + i + '" maxlength="400" value="' + esc(v) + '"></div>').join('')
      + '<div class="tacts"><button class="btn btn-p" type="submit">' + esc(T.send) + ' <span class="arrow">→</span></button><button class="btn btn-g" type="button" data-go="restart">' + esc(T.restart) + '</button></div>'
      + '<p class="tsent" role="status" hidden>' + esc(T.sent) + '</p></form>';
  }
  stage.innerHTML = h;
  if (focus) { const hd = stage.querySelector('h2'); if (hd) hd.focus(); }
  focus = true;
}
stage.addEventListener('change', e => {
  const el = e.target; if (el.type !== 'radio') return;
  const v = Number(el.value);
  if (phase === 'l1') {
    answers[index] = v;
    const q = L1[index];
    stage.querySelector('.tcomment').innerHTML = '<p>' + esc(commentFor(q, v)) + '</p>';
    stage.querySelector('[data-next]').disabled = false;
  } else if (phase === 'l2') {
    l2[Number(el.name.split('-')[1])] = v;
    stage.querySelector('[data-go="l3"]').disabled = L2.some((_, i) => l2[i] === undefined);
  }
});
stage.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.type === 'submit') return;
  if (b.hasAttribute('data-next')) { if (index < L1.length - 1) index++; else phase = 'result'; draw(); return; }
  const go = b.dataset.go;
  if (go === 'restart') { phase = 'l1'; index = 0; answers = []; l2 = []; }
  else if (go) phase = go;
  draw();
});
stage.addEventListener('submit', e => {
  e.preventDefault();
  const body = [...stage.querySelectorAll('[data-sum] input')].map(i => stage.querySelector('label[for="' + i.id + '"]').textContent + ': ' + i.value.trim()).join('\n');
  location.href = 'mailto:office@egzakta.com?subject=' + encodeURIComponent('Website: Where is the pressure on your AI') + '&body=' + encodeURIComponent(body + '\n');
  stage.querySelector('.tsent').hidden = false;
});
focus = false; draw();
})();
