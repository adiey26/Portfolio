const root = document.documentElement;
const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = 'adityalal87@gmail.com';
const RESUME = '../assets/Aditya_Lal_Resume.pdf';

/* ---------- Toast + copy email ---------- */
const toast = $('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); showToast('Email copied: ' + EMAIL); }
  catch (e) { showToast(EMAIL); }
}
$('copyEmail').addEventListener('click', copyEmail);
$('copyEmailHero').addEventListener('click', copyEmail);

/* ---------- Theme ---------- */
function toggleTheme() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('v2-theme', root.dataset.theme); } catch (e) {}
}
$('theme').addEventListener('click', toggleTheme);

/* ---------- Local time ---------- */
function tick() {
  $('localTime').textContent = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()) + ' IST';
}
tick();
setInterval(tick, 30000);

/* ---------- Count-up ---------- */
function countUp(el) {
  const end = +el.dataset.count;
  if (reduceMotion) { el.textContent = end; return; }
  const t0 = performance.now(), dur = 1400;
  const step = now => {
    const p = Math.min((now - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Reveal on scroll ---------- */
document.querySelectorAll('.results, .cases, .certs').forEach(group => {
  [...group.children].forEach((c, i) => c.style.setProperty('--delay', (i % 3) * 0.1 + 's'));
});
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    revealer.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealer.observe(el));

/* ---------- Nav state, progress bar, timeline ---------- */
const nav = $('nav'), progress = $('progress'), timeline = $('timeline');
const jobs = [...timeline.children];
function onScroll() {
  nav.classList.toggle('solid', scrollY > 10);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? (scrollY / max).toFixed(4) : 0})`;
  const r = timeline.getBoundingClientRect();
  const fill = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
  timeline.style.setProperty('--fill', fill.toFixed(3));
  jobs.forEach(j => j.classList.toggle('lit', j.getBoundingClientRect().top < innerHeight * 0.65));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

const navLinks = [...$('links').querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['results', 'work', 'experience', 'credentials', 'contact'].forEach(id => spy.observe($(id)));

/* ---------- Case study filter ---------- */
const LABELS = { qlik: 'Qlik Sense', powerbi: 'Power BI', snowflake: 'Snowflake', sql: 'SQL', model: 'Data modelling', docs: 'Documentation' };
const filterBtns = [...$('filters').querySelectorAll('button')];
const cases = [...$('cases').children];
function applyFilter(f) {
  filterBtns.forEach(b => {
    const on = b.dataset.f === f;
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on);
  });
  cases.forEach(c => {
    const hit = f === 'all' || c.dataset.tags.split(' ').includes(f);
    c.classList.toggle('dim', !hit);
    c.classList.toggle('match', hit && f !== 'all');
  });
  $('filterNote').textContent = f === 'all' ? '' : `Highlighted: case studies that used ${LABELS[f]}.`;
}
filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.f)));

/* ---------- Quick menu (Ctrl/Cmd + K) ---------- */
const go = id => () => $(id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
const COMMANDS = [
  ['Results', go('results')],
  ['Case studies', go('work')],
  ['Experience', go('experience')],
  ['Credentials', go('credentials')],
  ['Contact', go('contact')],
  ['Copy email address', copyEmail],
  ['Download resume', () => { const a = document.createElement('a'); a.href = RESUME; a.download = ''; a.click(); }],
  ['Open LinkedIn', () => window.open('https://www.linkedin.com/in/laladitya/', '_blank', 'noopener')],
  ['Switch light / dark theme', toggleTheme],
];
const palette = $('palette'), pInput = $('paletteInput'), pList = $('paletteList');
let pItems = [], pSel = 0;
function renderPalette() {
  const q = pInput.value.trim().toLowerCase();
  pItems = COMMANDS.filter(c => c[0].toLowerCase().includes(q));
  pSel = Math.min(pSel, Math.max(0, pItems.length - 1));
  pList.innerHTML = pItems.length
    ? pItems.map((c, i) => `<li role="option" data-i="${i}" class="${i === pSel ? 'sel' : ''}" aria-selected="${i === pSel}">${c[0]}</li>`).join('')
    : '<li>No match</li>';
}
function openPalette() { palette.hidden = false; pInput.value = ''; pSel = 0; renderPalette(); pInput.focus(); }
function closePalette() { palette.hidden = true; }
function runSel() { const c = pItems[pSel]; if (!c) return; closePalette(); c[1](); }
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

$('year').textContent = new Date().getFullYear();
