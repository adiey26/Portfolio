const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = id => document.getElementById(id);
const cssVar = name => getComputedStyle(root).getPropertyValue(name).trim();

/* ---------- Theme toggle ---------- */
$('themeToggle').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  particles && particles.recolor();
});

/* ---------- Mobile menu ---------- */
const menuBtn = $('menuBtn'), navLinks = $('navLinks');
menuBtn.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}));

/* ---------- Scroll: nav state, progress bar, timeline fill ---------- */
const nav = $('nav'), bar = $('scrollProgress'), timeline = $('timeline');
const jobs = [...document.querySelectorAll('.job')];
function onScroll() {
  nav.classList.toggle('scrolled', scrollY > 10);
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const r = timeline.getBoundingClientRect();
  const fill = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
  timeline.style.setProperty('--fill', fill.toFixed(3));
  jobs.forEach(j => j.classList.toggle('lit', j.getBoundingClientRect().top < innerHeight * 0.6));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- Active nav link ---------- */
const links = [...navLinks.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

/* ---------- Count-up ---------- */
function animateNumber(el, end, { pre = '', suf = '', dec = 0, dur = 1200 } = {}) {
  const startVal = parseFloat(el.dataset.v || 0);
  el.dataset.v = end;
  if (reduceMotion) { el.textContent = pre + end.toFixed(dec) + suf; return; }
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = pre + (startVal + (end - startVal) * e).toFixed(dec) + suf;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Split headings into words ---------- */
document.querySelectorAll('.split').forEach(h => {
  const words = h.textContent.trim().split(/\s+/);
  h.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
});

/* ---------- Reveal on scroll (with stagger inside grids) ---------- */
document.querySelectorAll('.skills-grid, .projects-grid, .certs-grid, .timeline').forEach(g => {
  [...g.children].forEach((c, i) => c.style.setProperty('--delay', (i % 3) * 0.1 + 's'));
});
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(n => animateNumber(n, +n.dataset.count, { suf: n.dataset.suffix || '' }));
    // drop the stagger delay afterwards so hover tilt stays snappy
    setTimeout(() => el.style.removeProperty('--delay'), 1200);
    reveal.unobserve(el);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

/* ---------- Typewriter roles ---------- */
const roles = ['Senior BI Developer', 'Qlik Sense & Power BI specialist', 'Snowflake migration lead', 'Dashboard performance tuner', 'Data storyteller'];
(async function typeRoles() {
  const el = $('typed');
  if (reduceMotion) return;
  await sleep(2200);
  let i = 0;
  while (true) {
    const word = roles[i];
    for (let n = el.textContent.length; n >= 0; n--) { el.textContent = el.textContent.slice(0, n); await sleep(28); }
    i = (i + 1) % roles.length;
    const next = roles[i];
    for (let n = 1; n <= next.length; n++) { el.textContent = next.slice(0, n); await sleep(55 + Math.random() * 40); }
    await sleep(2400);
  }
})();

/* ---------- Live SQL → dashboard console ---------- */
const queries = [
  {
    file: 'revenue.sql',
    sql: ['SELECT region, SUM(revenue) AS revenue', 'FROM sales.fact_orders', "WHERE fiscal_year = 2026", 'GROUP BY region;'],
    status: '6 rows · 0.42s · warehouse BI_WH',
    kpis: [['Revenue', 48.2, '₹', ' Cr', 1, '▲ 12.4%', true], ['Orders', 1.36, '', ' L', 2, '▲ 8.1%', true], ['Margin', 23.6, '', '%', 1, '▼ 0.4%', false]],
    barTitle: 'Revenue by region', bars: [55, 80, 42, 92, 66, 74],
    lineTitle: 'Monthly trend', line: [48, 40, 44, 30, 34, 20, 24, 12, 8],
    donutTitle: 'vs target', donut: 86,
  },
  {
    file: 'forecast.sql',
    sql: ['SELECT month, forecast, actual', 'FROM analytics.sales_forecast', "WHERE channel = 'secondary'", 'ORDER BY month;'],
    status: '12 rows · 0.31s · API source merged',
    kpis: [['Forecast', 91.4, '', '%', 1, '▲ accuracy', true], ['Reports', 5, '', '+', 0, 'automated', true], ['Hours saved', 500, '', '+', 0, 'per year', true]],
    barTitle: 'Actual by quarter', bars: [48, 58, 71, 88, 63, 79],
    lineTitle: 'Forecast vs actual', line: [44, 42, 36, 38, 28, 26, 18, 16, 10],
    donutTitle: 'accuracy', donut: 91,
  },
  {
    file: 'reload_log.sql',
    sql: ['-- after the data model redesign', 'SELECT app, AVG(reload_secs) AS secs', 'FROM qlik.reload_log', 'GROUP BY app;'],
    status: '4 rows · 0.18s · reload time ↓ 70%',
    kpis: [['Reload', 38, '', ' s', 0, '▼ 70%', true], ['Before', 127, '', ' s', 0, 'legacy model', false], ['Apps', 4, '', '', 0, 'optimised', true]],
    barTitle: 'Seconds per app', bars: [30, 24, 36, 18, 28, 22],
    lineTitle: 'Reload time by week', line: [8, 10, 12, 18, 34, 42, 46, 50, 52],
    donutTitle: 'faster', donut: 70,
  },
];

function highlight(line) {
  const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  if (esc.trim().startsWith('--')) return `<span class="cm">${esc}</span>`;
  return esc
    .replace(/('[^']*')/g, '<span class="str">$1</span>')
    .replace(/\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|AS|AND)\b/g, '<span class="kw">$1</span>')
    .replace(/\b(SUM|AVG|COUNT)\b/g, '<span class="fn">$1</span>')
    .replace(/\b(\d+)\b/g, '<span class="num">$1</span>');
}

function linePath(vals) {
  const step = 120 / (vals.length - 1);
  return vals.map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)} ${v}`).join(' ');
}

const barsEl = $('bars');
barsEl.innerHTML = '<span></span>'.repeat(6);
const barSpans = [...barsEl.children];

function renderDashboard(q) {
  q.kpis.forEach(([label, val, pre, suf, dec, delta, good], i) => {
    $('k' + i + 'l').textContent = label;
    animateNumber($('k' + i), val, { pre, suf, dec, dur: 1000 });
    const d = $('k' + i + 'd');
    d.textContent = delta;
    d.className = good ? 'up' : 'down';
  });
  $('barTitle').textContent = q.barTitle;
  barSpans.forEach((s, i) => setTimeout(() => s.style.setProperty('--h', q.bars[i] + '%'), i * 70));
  $('lineTitle').textContent = q.lineTitle;
  const lp = $('linePath'), area = $('area');
  const d = linePath(q.line);
  lp.setAttribute('d', d);
  area.setAttribute('d', d + ' L120 60 L0 60 Z');
  lp.classList.remove('draw'); area.classList.remove('show');
  void lp.getBoundingClientRect();
  lp.classList.add('draw'); area.classList.add('show');
  $('donutTitle').textContent = q.donutTitle;
  $('donut').style.setProperty('--p', q.donut);
  animateNumber($('donutVal'), q.donut, { suf: '%', dur: 1100 });
}

let consoleVisible = true;
new IntersectionObserver(([e]) => { consoleVisible = e.isIntersecting; }).observe($('code'));

(async function runConsole() {
  const code = $('code'), status = $('status'), file = $('fileName');
  let qi = 0;
  await sleep(reduceMotion ? 0 : 900);
  while (true) {
    while (!consoleVisible || document.hidden) await sleep(400);
    const q = queries[qi];
    file.textContent = q.file;
    status.className = 'console-status mono';
    status.innerHTML = '<span class="spinner"></span>typing query…';
    if (reduceMotion) {
      code.innerHTML = q.sql.map((l, i) => `<span class="ln">${i + 1}</span>${highlight(l)}`).join('\n');
    } else {
      code.innerHTML = '';
      const done = [];
      for (let li = 0; li < q.sql.length; li++) {
        const line = q.sql[li];
        for (let c = 1; c <= line.length; c++) {
          code.innerHTML = [...done, `<span class="ln">${li + 1}</span>${highlight(line.slice(0, c))}<span class="cursor"></span>`].join('\n');
          await sleep(line[c - 1] === ' ' ? 10 : 22 + Math.random() * 28);
        }
        done.push(`<span class="ln">${li + 1}</span>${highlight(line)}`);
        await sleep(120);
      }
      code.innerHTML = done.join('\n');
      status.innerHTML = '<span class="spinner"></span>running on Snowflake…';
      await sleep(900);
    }
    status.className = 'console-status mono ok';
    status.textContent = '✓ ' + q.status;
    renderDashboard(q);
    await sleep(reduceMotion ? 8000 : 5200);
    qi = (qi + 1) % queries.length;
  }
})();

/* ---------- Hero particle network ---------- */
const particles = (function () {
  const canvas = $('heroCanvas');
  if (!canvas || reduceMotion) return null;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, pts = [], color = '45,212,191', running = true;
  const mouse = { x: -999, y: -999 };

  function hexToRgb(hex) {
    const m = hex.replace('#', '').match(/.{2}/g);
    return m ? m.map(x => parseInt(x, 16)).join(',') : '45,212,191';
  }
  function recolor() { color = hexToRgb(cssVar('--accent')); }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(90, Math.floor((w * h) / 15000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.6 + 0.6,
    }));
  }
  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y, dist = Math.hypot(dx, dy);
      if (dist < 180) { p.x += dx * 0.004; p.y += dy * 0.004; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) {
          ctx.strokeStyle = `rgba(${color},${(1 - d / 120) * 0.35})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(${color},${(1 - md / 180) * 0.6})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = `rgba(${color},0.85)`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  const hero = $('home');
  hero.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(frame);
  }).observe(hero);
  addEventListener('resize', resize);
  recolor(); resize(); requestAnimationFrame(frame);
  return { recolor };
})();

/* ---------- Tilt + spotlight, magnetic buttons, cursor glow ---------- */
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.tilt').forEach(el => {
    const max = el.classList.contains('console') ? 6 : 7;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((px - 0.5) * max).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - py) * max).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.style.transition += ', transform .25s ease-out';
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });

  const glow = $('cursorGlow');
  let gx = 0, gy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => glow.classList.remove('on'));
  (function follow() {
    gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
    glow.style.transform = `translate(${gx - 260}px, ${gy - 260}px)`;
    requestAnimationFrame(follow);
  })();
}

/* ---------- Copy email ---------- */
const toast = $('toast');
$('copyEmail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('adityalal87@gmail.com'); toast.textContent = '✓ email copied: adityalal87@gmail.com'; }
  catch (e) { toast.textContent = 'adityalal87@gmail.com'; }
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
});

$('year').textContent = new Date().getFullYear();
