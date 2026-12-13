/* shared.js - sidebar drawer + typing test (used by index.html and services.html) */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- mobile drawer ---------- */
const side = $('#side'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
function setNav(open) {
  side.classList.toggle('open', open);
  scrim.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
}
menuBtn.onclick = () => setNav(!side.classList.contains('open'));
scrim.onclick = () => setNav(false);
$$('.side a').forEach(a => a.addEventListener('click', () => setNav(false)));

/* ==========================================================
   TYPING TEST
   ========================================================== */
const WORDS = ('the quick purple fox jumps over a lazy dog while code compiles and ideas turn into working projects '
  + 'build learn ship test debug design deploy server client database network browser script style layout button form input '
  + 'photo light color frame shadow portrait nature street camera lens focus moment smart device sensor card scan attend log '
  + 'sheet data real time cloud array loop string number object function class method return value error fix clean simple '
  + 'create share think write read practice improve every day small step great result future dream goal student college').split(' ');
const WORD_COUNT = 24;
const ROWS = [['q','w','e','r','t','y','u','i','o','p'], ['a','s','d','f','g','h','j','k','l'], ['z','x','c','v','b','n','m']];

const tt = $('#tt'), inp = $('#ttInput'), txt = $('#ttText'), kb = $('#kb'), doneEl = $('#ttDone');
let target = '', chars = [], start = 0, tick = null, fin = false, keys = 0, miss = 0, lastLen = 0, opener = null;

/* build the on-screen keyboard once */
ROWS.forEach(r => {
  const row = document.createElement('div'); row.className = 'kb-row';
  r.forEach(k => { const d = document.createElement('span'); d.className = 'key'; d.dataset.k = k; d.textContent = k; row.appendChild(d); });
  kb.appendChild(row);
});
const spaceRow = document.createElement('div'); spaceRow.className = 'kb-row';
spaceRow.innerHTML = '<span class="key space" data-k=" ">space</span>';
kb.appendChild(spaceRow);
const keyEls = $$('#kb .key');

function pickWords(n) {
  const out = []; let last = '';
  while (out.length < n) { const w = WORDS[Math.floor(Math.random() * WORDS.length)]; if (w !== last) { out.push(w); last = w; } }
  return out;
}

function resetTest() {
  clearInterval(tick);
  const words = pickWords(WORD_COUNT);
  target = words.join(' ');
  start = 0; fin = false; keys = 0; miss = 0; lastLen = 0;
  inp.value = ''; inp.maxLength = target.length;
  tt.classList.remove('started');
  doneEl.hidden = true;

  txt.innerHTML = words.map((w, i) =>
    '<span class="w">' + [...w].map(c => '<span class="c">' + c + '</span>').join('') + '</span>'
    + (i < words.length - 1 ? '<span class="c sp" data-sp="1"> </span>' : '')
  ).join('');
  chars = $$('#ttText .c');

  $('#ttWpm').textContent = 0; $('#ttAcc').textContent = 100; $('#ttTime').textContent = 0;
  paint('');
}

function paint(v) {
  chars.forEach((c, i) => {
    let cl = 'c' + (c.dataset.sp ? ' sp' : '');
    if (i < v.length) cl += v[i] === target[i] ? ' ok' : ' bad';
    else if (i === v.length && !fin) cl += ' cur';
    c.className = cl;
  });
  const next = fin ? null : target[v.length];
  keyEls.forEach(k => k.classList.toggle('next', k.dataset.k === next));
}

function update() {
  const v = inp.value;
  let ok = 0;
  for (let i = 0; i < v.length; i++) if (v[i] === target[i]) ok++;
  const elapsed = start ? Math.max(Date.now() - start, 2000) : 0;   // avoids silly spikes in the first second
  $('#ttWpm').textContent = elapsed ? Math.round(ok / 5 / (elapsed / 60000)) : 0;
  $('#ttAcc').textContent = keys ? Math.max(0, Math.round((keys - miss) / keys * 100)) : 100;
  $('#ttTime').textContent = start ? Math.floor((Date.now() - start) / 1000) : 0;
}

inp.addEventListener('input', () => {
  if (fin) return;
  const v = inp.value;
  if (!start && v) { start = Date.now(); tt.classList.add('started'); tick = setInterval(update, 100); }
  if (v.length > lastLen) { keys++; if (v[v.length - 1] !== target[v.length - 1]) miss++; }
  lastLen = v.length;
  paint(v); update();
  if (v.length >= target.length) finish();
});

function finish() {
  fin = true; clearInterval(tick); update(); paint(inp.value);
  const wpm = +$('#ttWpm').textContent, acc = $('#ttAcc').textContent;
  let best = 0;
  try { best = +localStorage.getItem('site-typing-best') || 0; if (wpm > best) localStorage.setItem('site-typing-best', wpm); } catch (e) {}
  doneEl.textContent = wpm > best
    ? `done: ${wpm} wpm at ${acc}% accuracy. New personal best! Press tab to go again.`
    : `done: ${wpm} wpm at ${acc}% accuracy. Your best is ${best} wpm. Press tab to go again.`;
  doneEl.hidden = false;
}

function openTest() {
  opener = document.activeElement;
  setNav(false);
  tt.classList.add('open'); tt.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('lock');
  resetTest();
  void tt.offsetWidth;                                   // make sure the overlay is visible before focusing
  inp.focus({ preventScroll: true });
  setTimeout(() => inp.focus({ preventScroll: true }), 80);
}
function closeTest() {
  clearInterval(tick);
  tt.classList.remove('open'); tt.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('lock');
  if (opener && opener.focus) opener.focus();
}
const isOpen = () => tt.classList.contains('open');

$('#openType').onclick = openTest;
$('#ttX').onclick = $('#ttClose').onclick = closeTest;
$('#ttRestart').onclick = () => { resetTest(); inp.focus(); };
tt.addEventListener('click', e => { if (!e.target.closest('button')) inp.focus(); });

/* shortcuts: Alt+J toggles the test, Tab restarts, Esc closes */
addEventListener('keydown', e => {
  if ((e.altKey || e.ctrlKey || e.metaKey) && e.code === 'KeyJ') { e.preventDefault(); isOpen() ? closeTest() : openTest(); return; }
  if (!isOpen()) return;
  if (e.key === 'Escape') { closeTest(); return; }
  if (e.key === 'Tab') { e.preventDefault(); resetTest(); inp.focus(); return; }
  if (document.activeElement !== inp && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) inp.focus({ preventScroll: true });

  // flash the physical key on the on-screen keyboard
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !fin) {
    const k = kb.querySelector('[data-k="' + e.key.toLowerCase() + '"]');
    if (!k) return;
    const wrong = e.key !== target[inp.value.length];
    k.classList.add(wrong ? 'miss' : 'hit');
    setTimeout(() => k.classList.remove('hit', 'miss'), 140);
  }
});

window.openTypingTest = openTest;
})();
