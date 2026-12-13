const $ = s => document.querySelector(s);

const WORDS = ('the quick purple fox jumps over a lazy dog while code compiles and ideas turn into working projects '
 + 'build learn ship test debug design deploy server client database network browser script style layout button form input '
 + 'photo light color frame shadow portrait nature street camera lens focus moment smart device sensor card scan attend log '
 + 'sheet data real time cloud array loop string number object function class method return value error fix clean simple '
 + 'create share think write read practice improve every day small step great result future dream goal student college').split(' ');

let duration = 30, words = [], typed = [], wi = 0;
let started = false, finished = false, startTime = 0, timer = null, left = 30;
let keys = 0, wrongKeys = 0, samples = [];

const stage = $('#stage'), box = $('#words'), inp = $('#inp');

function pick(n) {
  const out = []; let last = '';
  while (out.length < n) { const w = WORDS[Math.floor(Math.random() * WORDS.length)]; if (w !== last) { out.push(w); last = w; } }
  return out;
}

function reset() {
  clearInterval(timer);
  words = pick(200); typed = words.map(() => ''); wi = 0;
  started = finished = false; keys = wrongKeys = 0; samples = []; left = duration;
  inp.value = '';
  $('#timer').textContent = duration; $('#liveWpm').textContent = 0;
  $('#result').hidden = true;
  stage.classList.remove('run');
  box.innerHTML = words.map((w, i) => `<span class="w" data-i="${i}">${[...w].map(c => `<span>${c}</span>`).join('')}</span>`).join(' ');
  box.scrollTop = 0;
  render();
  focus();
}

function render() {
  const els = box.children;
  for (let i = Math.max(0, wi - 2); i < Math.min(words.length, wi + 40); i++) paintWord(i);
  scrollToCurrent();
}

function paintWord(i) {
  const el = box.querySelector(`.w[data-i="${i}"]`); if (!el) return;
  const w = words[i], t = typed[i];
  let h = '';
  for (let k = 0; k < w.length; k++) {
    let cls = '';
    if (k < t.length) cls = t[k] === w[k] ? 'ok' : 'bad';
    if (i === wi && k === t.length) cls += ' cur';
    h += `<span class="${cls}">${w[k]}</span>`;
  }
  for (let k = w.length; k < t.length; k++) h += `<span class="extra${i === wi && k === t.length - 1 ? ' cur-end' : ''}">${t[k]}</span>`;
  if (i === wi && t.length === w.length) h = h.replace(/(<span class="[^"]*")>([^<]*)<\/span>$/, (m, a, c) => `${a.replace('class="', 'class="cur-end ')}>${c}</span>`);
  el.innerHTML = h;
  el.classList.toggle('err', i < wi && t !== w);
}

function scrollToCurrent() {
  const el = box.querySelector(`.w[data-i="${wi}"]`); if (!el) return;
  const lh = parseFloat(getComputedStyle(box).lineHeight);
  const line = Math.round(el.offsetTop / lh);
  box.scrollTop = Math.max(0, line - 1) * lh;
}

function focus() { inp.focus({ preventScroll: true }); }
stage.addEventListener('click', focus);
inp.addEventListener('focus', () => stage.classList.add('active'));
inp.addEventListener('blur', () => stage.classList.remove('active'));
addEventListener('keydown', e => {
  if (e.key === 'Tab' || (e.key === 'Enter' && finished)) { e.preventDefault(); reset(); return; }
  if (e.key === 'Escape') { reset(); return; }
  if (!finished && document.activeElement !== inp && e.key.length === 1 && !e.ctrlKey && !e.metaKey) focus();
});

function begin() {
  started = true; startTime = Date.now(); stage.classList.add('run');
  timer = setInterval(() => {
    const el = (Date.now() - startTime) / 1000;
    left = Math.max(0, Math.ceil(duration - el));
    $('#timer').textContent = left;
    const w = currentWpm(el); $('#liveWpm').textContent = w;
    if (Math.floor(el) > samples.length) samples.push(w);
    if (el >= duration) finish();
  }, 200);
}

function stats(elapsed) {
  let correct = 0, all = 0, done = 0;
  for (let i = 0; i <= Math.min(wi, words.length - 1); i++) {
    const t = typed[i], w = words[i];
    all += t.length;
    if (i < wi) { all++; if (t === w) { correct += w.length + 1; done++; } }
    else for (let k = 0; k < t.length; k++) if (t[k] === w[k]) correct++;
  }
  const mins = Math.max(elapsed, 1) / 60;
  return { wpm: Math.round(correct / 5 / mins), raw: Math.round(all / 5 / mins), chars: all, correct, done };
}
const currentWpm = el => stats(el).wpm;

inp.addEventListener('input', () => {
  if (finished) { inp.value = ''; return; }
  let v = inp.value;
  if (!started && v.trim() === '') { inp.value = ''; return; }
  if (!started) begin();
  if (/\s/.test(v)) {                       // space commits the word
    const word = v.replace(/\s/g, '');
    if (!word) { inp.value = ''; return; }
    typed[wi] = word; keys++; if (word !== words[wi]) wrongKeys += 0;
    paintWord(wi); wi++; inp.value = typed[wi]; 
  } else {
    const prev = typed[wi];
    if (v.length > prev.length) { keys++; const k = v.length - 1; if (v[k] !== words[wi][k]) wrongKeys++; }
    typed[wi] = v;
  }
  render();
});

inp.addEventListener('keydown', e => {
  if (e.key === 'Backspace' && inp.value === '' && wi > 0 && !finished) {   // go back to previous word
    e.preventDefault();
    const p = wi - 1;
    if (typed[p] !== words[p]) { const old = wi; wi = p; inp.value = typed[p]; paintWord(old); render(); }
  }
});

function finish() {
  if (finished) return;
  finished = true; clearInterval(timer); stage.classList.remove('run');
  const s = stats(duration);
  const acc = keys ? Math.max(0, Math.round((1 - wrongKeys / keys) * 100)) : 0;
  samples.push(s.wpm);
  $('#rWpm').textContent = s.wpm; $('#rAcc').textContent = acc + '%'; $('#rRaw').textContent = s.raw;
  $('#rChars').textContent = s.correct + '/' + s.chars; $('#rWords').textContent = s.done; $('#rTime').textContent = duration + 's';
  const key = 'typing-best-' + duration; let best = 0;
  try { best = +localStorage.getItem(key) || 0; if (s.wpm > best) localStorage.setItem(key, s.wpm); } catch (e) {}
  const nb = s.wpm > best;
  $('#rMsg').textContent = s.wpm === 0 ? 'No words completed. Give it another go!' : nb ? `New personal best for ${duration}s!` : `Your best for ${duration}s is ${best} wpm.`;
  $('#result').hidden = false; $('#result').scrollIntoView({ behavior: 'smooth', block: 'center' });
  inp.blur(); drawChart(); showBest();
}

function drawChart() {
  const c = $('#chart'), dpr = devicePixelRatio || 1, W = c.clientWidth, H = 160;
  c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const max = Math.max(10, ...samples) * 1.15, n = samples.length, pad = 6;
  const X = i => pad + (n < 2 ? 0 : i / (n - 1)) * (W - pad * 2), Y = v => H - 18 - (v / max) * (H - 30);
  g.strokeStyle = 'rgba(171,61,245,.15)'; g.lineWidth = 1;
  for (let i = 0; i < 4; i++) { const y = 12 + i * (H - 30) / 3; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  if (n < 1) return;
  const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, 'rgba(171,61,245,.45)'); grad.addColorStop(1, 'rgba(171,61,245,0)');
  g.beginPath(); samples.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)));
  g.lineTo(X(n - 1), H - 18); g.lineTo(X(0), H - 18); g.closePath(); g.fillStyle = grad; g.fill();
  g.beginPath(); samples.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)));
  g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--p2').trim(); g.lineWidth = 2.5; g.shadowColor = '#AB3DF5'; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
  g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--mute').trim(); g.font = '11px JetBrains Mono, monospace'; g.fillText('wpm over time', 6, 12);
}

function showBest() {
  let b = 0; try { b = +localStorage.getItem('typing-best-' + duration) || 0; } catch (e) {}
  $('#best').textContent = b ? `best (${duration}s): ${b} wpm` : '';
}

$('#modes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  duration = +b.dataset.t;
  document.querySelectorAll('#modes button').forEach(x => x.classList.toggle('on', x === b));
  reset(); showBest();
});
$('#restart').onclick = reset; $('#again').onclick = reset;
addEventListener('resize', () => { if (finished) drawChart(); });

reset(); showBest();