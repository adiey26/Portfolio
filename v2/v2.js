const root = document.documentElement;
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const EMAIL = 'adityalal87@gmail.com';
const RESUME = '../assets/Aditya_Lal_Resume.pdf';

/* ---------- Toast ---------- */
const toast = $('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------- Theme ---------- */
function toggleTheme() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('v2-theme', root.dataset.theme); } catch (e) {}
}
$('theme').addEventListener('click', toggleTheme);

/* ---------- Chennai clock ---------- */
function tickClock() {
  const t = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date());
  $('localTime').textContent = t + ' IST';
  $('clock').textContent = 'Chennai ' + t;
}
tickClock();
setInterval(tickClock, 15000);

/* ---------- Split hero headline into letters ---------- */
let charIndex = 0;
document.querySelectorAll('.display .chars').forEach(el => {
  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...child.textContent].forEach(c => {
          if (c === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span');
          s.className = 'ch';
          s.style.setProperty('--i', charIndex++);
          s.textContent = c;
          frag.appendChild(s);
        });
        child.replaceWith(frag);
      } else walk(child);
    });
  };
  walk(el);
});

/* ---------- Count-up ---------- */
function countUp(el, end, dur = 1400) {
  if (reduceMotion) { el.textContent = end; return; }
  const t0 = performance.now();
  const step = now => {
    const p = Math.min((now - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Reveal bento tiles ---------- */
document.querySelectorAll('.bento .tile').forEach((t, i) => t.style.setProperty('--delay', (i % 4) * 0.08 + 's'));
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(n => countUp(n, +n.dataset.count));
    revealer.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.rise').forEach(el => revealer.observe(el));

/* ---------- Top bar, tab pill, trend line ---------- */
const bar = $('bar'), tabs = $('tabs');
const tabLinks = [...tabs.querySelectorAll('a')];
const pill = document.createElement('span');
pill.className = 'tab-pill';
pill.style.opacity = 0;
tabs.prepend(pill);
function movePill(link) {
  tabLinks.forEach(l => l.classList.toggle('active', l === link));
  if (!link) { pill.style.opacity = 0; return; }
  pill.style.opacity = 1;
  pill.style.left = link.offsetLeft + 'px';
  pill.style.width = link.offsetWidth + 'px';
}
const sectionSpy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) movePill(tabLinks.find(l => l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['overview', 'work', 'impact', 'credentials', 'contact'].forEach(id => sectionSpy.observe($(id)));

const trendPath = $('trendPath');
function onScroll() {
  bar.classList.toggle('solid', scrollY > 20);
  if (scrollY < 200) movePill(null);
  const p = Math.min(1, scrollY / 900 + 0.18);
  trendPath.style.strokeDashoffset = (1 - p).toFixed(4);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Cross-filter report ---------- */
const TAGS = [
  ['qlik', 'Qlik Sense'], ['powerbi', 'Power BI'], ['snowflake', 'Snowflake'], ['sql', 'SQL'],
  ['model', 'Data modelling'], ['lead', 'Leadership'], ['docs', 'Documentation'], ['product', 'Product'],
];
const cards = [...document.querySelectorAll('#cards .card')];
const cardTags = cards.map(c => c.dataset.tags.split(' '));
const counts = Object.fromEntries(TAGS.map(([k]) => [k, cardTags.filter(t => t.includes(k)).length]));
const maxCount = Math.max(...Object.values(counts));
const slicerBtns = [...document.querySelectorAll('#slicers button')];
slicerBtns.forEach(b => {
  const f = b.dataset.f, cnt = b.querySelector('.cnt');
  if (cnt) cnt.textContent = f === 'all' ? cards.length : counts[f];
});
const hbarsEl = $('hbars');
hbarsEl.innerHTML = TAGS.map(([k, label]) =>
  `<div class="hbar" data-f="${k}" title="Filter by ${label}"><span>${label}</span><span class="track"><span class="fill"></span></span><span class="n">${counts[k]}</span></div>`).join('');
const hbars = [...hbarsEl.children];

function applyFilter(f) {
  slicerBtns.forEach(b => {
    const on = b.dataset.f === f;
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on);
  });
  let hits = 0, k = 0;
  cards.forEach((c, i) => {
    const hit = f === 'all' || cardTags[i].includes(f);
    c.classList.toggle('miss', !hit);
    c.classList.toggle('hit', hit && f !== 'all');
    if (hit) {
      hits++;
      c.classList.remove('enter'); void c.offsetWidth;
      c.style.setProperty('--k', k++);
      c.classList.add('enter');
    }
  });
  hbars.forEach(h => {
    h.classList.toggle('sel', h.dataset.f === f);
    h.classList.toggle('dim', f !== 'all' && h.dataset.f !== f);
  });
  const label = f === 'all' ? 'all skills' : TAGS.find(t => t[0] === f)[1];
  $('matchCount').textContent = `${hits} of ${cards.length} items · ${label}`;
}
slicerBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.f)));
hbars.forEach(h => h.addEventListener('click', () => {
  applyFilter(h.classList.contains('sel') ? 'all' : h.dataset.f);
}));
// grow the bars when the report scrolls in
new IntersectionObserver(([e], obs) => {
  if (!e.isIntersecting) return;
  hbars.forEach((h, i) => setTimeout(() => h.querySelector('.fill').style.setProperty('--w', (counts[h.dataset.f] / maxCount * 100) + '%'), i * 80));
  obs.disconnect();
}, { threshold: 0.3 }).observe(hbarsEl);
applyFilter('all');

/* ---------- Impact scrollytelling ---------- */
const steps = [...document.querySelectorAll('.step')];
const bigNum = $('bigNum'), bigLabel = $('bigLabel'), dots = [...$('stepDots').children];
const barsG = $('impactBars');
const NS = 'http://www.w3.org/2000/svg';
const rects = Array.from({ length: 6 }, (_, i) => {
  const r = document.createElementNS(NS, 'rect');
  r.setAttribute('x', 8 + i * 49); r.setAttribute('width', 36);
  r.setAttribute('y', 150); r.setAttribute('height', 0);
  barsG.appendChild(r);
  return r;
});
let activeStep = -1;
function setStep(i) {
  if (i === activeStep) return;
  activeStep = i;
  const s = steps[i];
  steps.forEach((st, j) => st.classList.toggle('active', j === i));
  dots.forEach((d, j) => d.classList.toggle('on', j === i));
  bigNum.classList.add('swap');
  setTimeout(() => {
    bigNum.textContent = s.dataset.num;
    bigLabel.textContent = s.dataset.label;
    bigNum.classList.remove('swap');
  }, reduceMotion ? 0 : 220);
  s.dataset.bars.split(',').forEach((v, j) => {
    const h = +v * 1.4;
    rects[j].setAttribute('y', 150 - h);
    rects[j].setAttribute('height', h);
  });
}
const stepSpy = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) setStep(steps.indexOf(e.target)); });
}, { rootMargin: '-45% 0px -45% 0px' });
steps.forEach(s => stepSpy.observe(s));
new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { setStep(0); obs.disconnect(); } }).observe($('impact'));

/* ---------- Sortable credentials table ---------- */
const table = $('credTable'), tbody = table.tBodies[0];
let sortState = { col: -1, dir: 1 };
table.querySelectorAll('th button').forEach(btn => btn.addEventListener('click', () => {
  const col = +btn.dataset.sort;
  sortState = { col, dir: sortState.col === col ? -sortState.dir : 1 };
  const before = [...tbody.rows];
  const sorted = [...before].sort((a, b) => a.cells[col].textContent.localeCompare(b.cells[col].textContent) * sortState.dir);
  sorted.forEach((r, i) => {
    tbody.appendChild(r);
    r.classList.remove('moved');
    if (before[i] !== r) { void r.offsetWidth; r.classList.add('moved'); }
  });
  table.querySelectorAll('th button').forEach(b => {
    b.querySelector('.sort').textContent = +b.dataset.sort === col ? (sortState.dir > 0 ? '↑' : '↓') : '↕';
  });
}));

/* ---------- Copy email ---------- */
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); showToast('Copied ' + EMAIL); }
  catch (e) { showToast(EMAIL); }
}
$('copyEmail').addEventListener('click', copyEmail);

/* ---------- Command palette ---------- */
const go = id => () => $(id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
const filterTo = f => () => { applyFilter(f); go('work')(); };
const COMMANDS = [
  ['Go to Overview', 'section', go('overview')],
  ['Go to Work', 'section', go('work')],
  ['Go to Impact', 'section', go('impact')],
  ['Go to Credentials', 'section', go('credentials')],
  ['Go to Contact', 'section', go('contact')],
  ['Filter work: Qlik Sense', 'filter', filterTo('qlik')],
  ['Filter work: Power BI', 'filter', filterTo('powerbi')],
  ['Filter work: Snowflake', 'filter', filterTo('snowflake')],
  ['Filter work: Leadership', 'filter', filterTo('lead')],
  ['Copy email address', 'action', copyEmail],
  ['Download resume', 'action', () => { const a = document.createElement('a'); a.href = RESUME; a.download = ''; a.click(); }],
  ['Open LinkedIn', 'link', () => window.open('https://www.linkedin.com/in/laladitya/', '_blank', 'noopener')],
  ['Open GitHub', 'link', () => window.open('https://github.com/adiey26', '_blank', 'noopener')],
  ['Switch light / dark theme', 'action', toggleTheme],
];
const palette = $('palette'), pInput = $('paletteInput'), pList = $('paletteList');
let pItems = [], pSel = 0;
function renderPalette() {
  const q = pInput.value.trim().toLowerCase();
  pItems = COMMANDS.filter(c => c[0].toLowerCase().includes(q));
  pSel = Math.min(pSel, Math.max(0, pItems.length - 1));
  pList.innerHTML = pItems.length
    ? pItems.map((c, i) => `<li role="option" data-i="${i}" class="${i === pSel ? 'sel' : ''}" aria-selected="${i === pSel}">${c[0]}<small>${c[1]}</small></li>`).join('')
    : '<li>No match</li>';
}
function openPalette() { palette.hidden = false; pInput.value = ''; pSel = 0; renderPalette(); pInput.focus(); }
function closePalette() { palette.hidden = true; }
function runSel() { const c = pItems[pSel]; if (!c) return; closePalette(); c[2](); }
$('openPalette').addEventListener('click', openPalette);
pInput.addEventListener('input', () => { pSel = 0; renderPalette(); });
pList.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) { pSel = +li.dataset.i; runSel(); } });
palette.addEventListener('click', e => { if (e.target === palette) closePalette(); });
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.hidden ? openPalette() : closePalette(); return; }
  if (palette.hidden) return;
  if (e.key === 'Escape') closePalette();
  else if (e.key === 'ArrowDown') { e.preventDefault(); pSel = (pSel + 1) % Math.max(1, pItems.length); renderPalette(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); pSel = (pSel - 1 + pItems.length) % Math.max(1, pItems.length); renderPalette(); }
  else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
});

/* ---------- Custom cursor ---------- */
if (finePointer && !reduceMotion) {
  document.body.classList.add('has-cursor');
  const cursor = $('cursor'), dot = cursor.querySelector('.cursor-dot'), ring = cursor.querySelector('.cursor-ring');
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; }, { passive: true });
  (function loop() {
    rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-cursor]');
    cursor.classList.toggle('big', !!t);
    ring.textContent = t ? t.dataset.cursor : '';
  });
}

$('year').textContent = new Date().getFullYear();
