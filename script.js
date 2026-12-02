/* ============================================================
   Blobo — interactions
   ============================================================ */
(() => {
const COLORS = { red:'#ff5a5f', yellow:'#ffc93c', blue:'#3bc4e6', purple:'#9b7bff', green:'#4cd07d' };
const NAMES  = { red:'Momo', yellow:'Pipi', blue:'Lulu', purple:'Nini', green:'Kiki' };
const INK = '#18181b';
const NUBS = 10;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Mascot (SVG) ---------- */
function blobSVG(color, { look = [0, 0], id = '' } = {}) {
  const c = 50, r = 34, nr = 7.5;
  let nubs = '';
  for (let k = 0; k < NUBS; k++) {
    const a = k / NUBS * Math.PI * 2 - Math.PI / 2;
    nubs += `<circle cx="${(c + Math.cos(a) * r).toFixed(2)}" cy="${(c + Math.sin(a) * r).toFixed(2)}" r="${nr}"/>`;
  }
  const shape = `<circle cx="${c}" cy="${c}" r="${r}"/>${nubs}`;
  const lx = look[0] * 3, ly = look[1] * 3;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="${INK}" stroke="${INK}" stroke-width="7">${shape}</g>
    <g fill="${color}">${shape}</g>
    <ellipse cx="${c - 9}" cy="${c - 14}" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 ${c - 9} ${c - 14})"/>
    <ellipse cx="38" cy="48" rx="7" ry="8.5" fill="#fff"/><ellipse cx="62" cy="48" rx="7" ry="8.5" fill="#fff"/>
    <circle cx="${38 + lx}" cy="${49 + ly}" r="4" fill="${INK}"/><circle cx="${62 + lx}" cy="${49 + ly}" r="4" fill="${INK}"/>
    <ellipse cx="30" cy="60" rx="4.5" ry="2.6" fill="#ff8fa3" opacity=".7"/><ellipse cx="70" cy="60" rx="4.5" ry="2.6" fill="#ff8fa3" opacity=".7"/>
    <path d="M45 61 Q50 66 55 61" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
}

document.querySelectorAll('[data-blob]').forEach(el => {
  el.innerHTML = blobSVG(COLORS[el.dataset.blob]);
  el.title = NAMES[el.dataset.blob] || '';
});
document.querySelectorAll('.closing-crowd .avatar').forEach((el, i) => el.style.setProperty('--i', i));
const slot = document.querySelector('.hero-slot');
if (slot) slot.innerHTML = blobSVG(COLORS.yellow, { look: [1, -0.4] });
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Text splitting ---------- */
function splitChars(el) {
  let i = 0;
  [...el.childNodes].forEach(node => {
    if (node.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    for (const ch of node.textContent) {
      if (ch === ' ') { frag.append(' '); continue; }
      const m = document.createElement('span'); m.className = 'mask';
      const s = document.createElement('span'); s.className = 'char'; s.textContent = ch;
      s.style.setProperty('--i', i++);
      m.append(s); frag.append(m);
    }
    node.replaceWith(frag);
  });
  return i;
}
let offset = 0;
document.querySelectorAll('[data-split]').forEach(el => {
  // continue the stagger index across lines
  const n = splitChars(el);
  el.querySelectorAll('.char').forEach(c => c.style.setProperty('--i', +c.style.getPropertyValue('--i') + offset));
  offset += n;
});
document.querySelectorAll('[data-reveal]').forEach(el => { el.setAttribute('aria-label', el.textContent); splitChars(el); });

/* ---------- Rolling hover labels ---------- */
document.querySelectorAll('[data-roll]').forEach(el => {
  const text = el.textContent.trim();
  const row = cls => `<span class="roll-row ${cls}" aria-hidden="true">${[...text].map((c, i) => `<span class="roll-char" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</span>`;
  el.setAttribute('aria-label', text);
  el.innerHTML = `<span class="roll">${row('')}${row('clone')}</span>`;
});

/* ---------- Reveal on view ---------- */
requestAnimationFrame(() => setTimeout(() => document.querySelector('.hero').classList.add('is-in'), 80));
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: 0.3 });
document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

const rail = document.querySelector('.dev-rail');
rail.querySelectorAll('.dev-stop').forEach((s, i) => s.style.setProperty('--i', i));
new IntersectionObserver(([e], obs) => {
  if (e.isIntersecting) { rail.classList.add('is-in'); rail.style.setProperty('--fill', '100%'); obs.disconnect(); }
}, { threshold: 0.4 }).observe(rail);

/* ---------- Menus ---------- */
const navBtn = document.querySelector('.nav-menu > button');
const navPanel = document.querySelector('.nav-menu-panel');
const langWrap = document.querySelector('.lang-select');
const langBtn = langWrap.querySelector('.lang-trigger');
const langMenu = langWrap.querySelector('.lang-menu');
function closeMenus(except) {
  if (except !== navPanel) { navPanel.hidden = true; navBtn.setAttribute('aria-expanded', 'false'); }
  if (except !== langMenu) langMenu.hidden = true;
}
navBtn.addEventListener('click', e => { e.stopPropagation(); const open = navPanel.hidden; closeMenus(navPanel); navPanel.hidden = !open; navBtn.setAttribute('aria-expanded', open); });
langBtn.addEventListener('click', e => { e.stopPropagation(); const open = langMenu.hidden; closeMenus(langMenu); langMenu.hidden = !open; });
langMenu.querySelectorAll('li').forEach(li => li.addEventListener('click', () => {
  langMenu.querySelectorAll('li').forEach(x => x.dataset.active = 'false');
  li.dataset.active = 'true';
  const label = li.querySelector('span').firstChild.textContent;
  langWrap.querySelector('.lang-value').textContent = label === '自動' ? '繁體中文' : label;
  langMenu.hidden = true;
}));
document.addEventListener('click', () => closeMenus());
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenus(); mobileMenu.hidden = true; } });

const mobileMenu = document.querySelector('.mobile-menu');
document.querySelector('.nav-toggle').addEventListener('click', () => mobileMenu.hidden = false);
mobileMenu.querySelector('.mobile-close').addEventListener('click', () => mobileMenu.hidden = true);
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.hidden = true));

document.querySelector('.scroll-hint').addEventListener('click', () =>
  document.getElementById('devices').scrollIntoView({ behavior: 'smooth' }));

/* ---------- Join-code widgets ---------- */
document.querySelectorAll('.join').forEach(join => {
  const face = join.querySelector('.join-face');
  const form = join.querySelector('.join-field');
  const input = join.querySelector('.join-input');
  const cells = [...join.querySelectorAll('.join-cell')];
  const go = join.querySelector('.join-go');
  const paint = () => {
    const v = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    input.value = v;
    cells.forEach((c, i) => {
      c.textContent = v[i] || '';
      c.classList.toggle('filled', !!v[i]);
      c.classList.toggle('caret', i === v.length && document.activeElement === input);
    });
    go.disabled = v.length < 4;
  };
  face.addEventListener('click', () => { join.dataset.open = 'true'; input.focus(); paint(); });
  input.addEventListener('input', paint);
  input.addEventListener('focus', paint);
  input.addEventListener('blur', () => { paint(); if (!input.value) join.dataset.open = 'false'; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value.length !== 4) return;
    let note = join.querySelector('.join-note');
    if (!note) { note = document.createElement('span'); note.className = 'join-note'; join.append(note); }
    note.textContent = `正在加入派對 ${input.value}…（示範）`;
    note.classList.add('show');
    setTimeout(() => note.classList.remove('show'), 2400);
  });
});

/* ---------- Scroll-driven sections ---------- */
const devSec = document.querySelector('.sec-devices');
const device = document.querySelector('.device');
const kinds = ['desktop', 'mobile', 'tv'];
const places = [...document.querySelectorAll('.devices-place')];
const steps = [...document.querySelectorAll('.devices-step')];
const partySec = document.querySelector('.sec-party');
const games = [...document.querySelectorAll('.party-game')];
const dots = [...document.querySelectorAll('.party-dots i')];
let lastDev = -1, lastGame = -1;

function progress(sec) {
  const r = sec.getBoundingClientRect();
  const span = r.height - innerHeight;
  return Math.min(1, Math.max(0, -r.top / span));
}
function onScroll() {
  const d = Math.min(2, Math.floor(progress(devSec) * 3));
  if (d !== lastDev) {
    lastDev = d;
    device.dataset.kind = kinds[d];
    places.forEach((p, i) => { p.classList.toggle('active', i === d); p.classList.toggle('past', i < d); });
    steps.forEach((s, i) => s.classList.toggle('active', i === d));
  }
  const g = Math.min(2, Math.floor(progress(partySec) * 3));
  if (g !== lastGame) {
    lastGame = g;
    games.forEach((x, i) => x.classList.toggle('active', i === g));
    dots.forEach((x, i) => x.classList.toggle('active', i === g));
  }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
steps.forEach((s, i) => s.addEventListener('click', () => {
  const top = devSec.offsetTop + (devSec.offsetHeight - innerHeight) * (i + .5) / 3;
  scrollTo({ top, behavior: 'smooth' });
}));
dots.forEach((s, i) => s.addEventListener('click', () => {
  const top = partySec.offsetTop + (partySec.offsetHeight - innerHeight) * (i + .5) / 3;
  scrollTo({ top, behavior: 'smooth' });
}));

/* ---------- Game cover illustrations ---------- */
const mini = (color, x, y, s, look) =>
  `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100">${blobSVG(color, { look }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const covers = [
  // BounceBrawl — trampolines
  `<svg viewBox="0 0 600 840" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="c0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffb02e"/></linearGradient></defs>
   <rect width="600" height="840" fill="url(#c0)"/>
   <g fill="#fff" opacity=".35"><circle cx="90" cy="120" r="50"/><circle cx="140" cy="110" r="40"/><circle cx="470" cy="200" r="44"/><circle cx="520" cy="190" r="34"/></g>
   <g stroke="${INK}" stroke-width="8" stroke-linejoin="round">
     <rect x="60" y="610" width="200" height="30" rx="15" fill="#ff5a5f"/><path d="M90 640 l-10 80 M230 640 l10 80" stroke-linecap="round"/>
     <rect x="340" y="470" width="200" height="30" rx="15" fill="#3bc4e6"/><path d="M370 500 l-10 80 M510 500 l10 80" stroke-linecap="round"/>
     <rect x="160" y="300" width="180" height="30" rx="15" fill="#9b7bff"/>
   </g>
   <path d="M150 560 q60 -200 180 -230" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>
   ${mini(COLORS.red, 100, 470, 140, [0.6, -0.6])}${mini(COLORS.blue, 380, 330, 140, [-0.6, 0.2])}${mini(COLORS.purple, 190, 150, 150, [0, 1])}
   <rect y="760" width="600" height="80" fill="${INK}" opacity=".08"/></svg>`,
  // BubbleTurf — bubbles
  `<svg viewBox="0 0 600 840" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8be3f5"/><stop offset="1" stop-color="#2196c9"/></linearGradient></defs>
   <rect width="600" height="840" fill="url(#c1)"/>
   <path d="M0 520 Q150 460 300 540 T600 500 V840 H0Z" fill="#ff5a5f" opacity=".9"/>
   <path d="M0 640 Q180 580 340 650 T600 620 V840 H0Z" fill="#ffc93c"/>
   <g fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="5"><circle cx="140" cy="180" r="70"/><circle cx="450" cy="140" r="46"/><circle cx="480" cy="330" r="90"/><circle cx="110" cy="380" r="34"/><circle cx="300" cy="90" r="24"/></g>
   <g fill="#fff"><circle cx="115" cy="155" r="12"/><circle cx="445" cy="295" r="16"/></g>
   ${mini(COLORS.yellow, 90, 520, 170, [0.8, -0.4])}${mini(COLORS.red, 350, 430, 160, [-0.8, -0.2])}
   </svg>`,
  // RocketRelay — space
  `<svg viewBox="0 0 600 840" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1b5e"/><stop offset="1" stop-color="#7a5cff"/></linearGradient></defs>
   <rect width="600" height="840" fill="url(#c2)"/>
   <g fill="#fff">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 137) % 600}" cy="${(i * 251) % 840}" r="${1 + (i % 3)}" opacity="${.4 + (i % 5) / 10}"/>`).join('')}</g>
   <circle cx="470" cy="140" r="80" fill="#f1edff" stroke="${INK}" stroke-width="8"/><circle cx="440" cy="120" r="16" fill="#d9d1ff"/><circle cx="500" cy="170" r="10" fill="#d9d1ff"/>
   <g transform="translate(250 430) rotate(30)" stroke="${INK}" stroke-width="8" stroke-linejoin="round">
     <path d="M0 -150 C60 -90 60 40 40 90 H-40 C-60 40 -60 -90 0 -150Z" fill="#fff"/>
     <path d="M-40 40 L-80 110 L-40 90Z M40 40 L80 110 L40 90Z" fill="#ff5a5f"/>
     <circle cx="0" cy="-40" r="26" fill="#3bc4e6"/>
     <path d="M-24 96 Q0 190 24 96Z" fill="#ffc93c"/>
   </g>
   <g fill="#8f8f93" stroke="${INK}" stroke-width="6"><circle cx="110" cy="230" r="40"/><circle cx="520" cy="620" r="30"/></g>
   ${mini(COLORS.purple, 60, 600, 160, [0.7, -0.7])}${mini(COLORS.green, 380, 690, 120, [-0.6, -0.8])}
   </svg>`
];
document.querySelectorAll('[data-cover]').forEach(el => el.innerHTML = covers[+el.dataset.cover]);

/* ---------- Canvas mascot renderer ---------- */
function drawBlob(ctx, b, t) {
  const { x, y, r, color } = b;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(b.rot || 0);
  ctx.scale(b.sx || 1, b.sy || 1);
  const R = r * 0.82, nr = r * 0.18;
  const path = new Path2D();
  path.arc(0, 0, R, 0, Math.PI * 2);
  for (let k = 0; k < NUBS; k++) {
    const a = k / NUBS * Math.PI * 2 - Math.PI / 2 + Math.sin(t * 2 + k) * 0.02;
    const px = Math.cos(a) * R, py = Math.sin(a) * R;
    path.moveTo(px + nr, py); path.arc(px, py, nr, 0, Math.PI * 2);
  }
  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.17; ctx.strokeStyle = INK; ctx.stroke(path);
  ctx.fillStyle = INK; ctx.fill(path);
  ctx.fillStyle = color; ctx.fill(path);
  // shine
  ctx.globalAlpha = .35; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(-r * .22, -r * .34, r * .19, r * .12, -.45, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  // face drawn un-rotated-ish so eyes stay readable
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((b.rot || 0) * 0.3);
  ctx.scale(b.sx || 1, b.sy || 1);
  const blink = b.blink > 0 ? 0.12 : 1;
  const ex = r * .29, ey = -r * .05;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(-ex, ey, r * .17, r * .2 * blink, 0, 0, 7); ctx.ellipse(ex, ey, r * .17, r * .2 * blink, 0, 0, 7); ctx.fill();
  if (blink === 1) {
    const lx = (b.lookX || 0) * r * .08, ly = (b.lookY || 0) * r * .08;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-ex + lx, ey + ly + r * .02, r * .095, 0, 7); ctx.arc(ex + lx, ey + ly + r * .02, r * .095, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = .7; ctx.fillStyle = '#ff8fa3';
  ctx.beginPath(); ctx.ellipse(-r * .48, r * .24, r * .11, r * .065, 0, 0, 7); ctx.ellipse(r * .48, r * .24, r * .11, r * .065, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = INK; ctx.lineWidth = r * .065; ctx.lineCap = 'round';
  ctx.beginPath();
  if (b.happy > 0) { ctx.arc(0, r * .2, r * .14, 0.1, Math.PI - 0.1); ctx.fillStyle = INK; ctx.fill(); }
  else { ctx.moveTo(-r * .12, r * .26); ctx.quadraticCurveTo(0, r * .38, r * .12, r * .26); ctx.stroke(); }
  ctx.restore();
}

function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const state = { w: 0, h: 0, dpr: 1 };
  const fit = () => {
    const rect = canvas.getBoundingClientRect();
    state.dpr = Math.min(devicePixelRatio || 1, 2);
    state.w = rect.width; state.h = rect.height;
    canvas.width = rect.width * state.dpr; canvas.height = rect.height * state.dpr;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  };
  fit();
  return { ctx, state, fit };
}
const pointer = { x: -9999, y: -9999 };

/* ---------- HERO: physics playground ---------- */
(function hero() {
  const canvas = document.querySelector('.hero-stage');
  const heroEl = document.querySelector('.hero');
  const { ctx, state, fit } = setupCanvas(canvas);
  const keys = ['red', 'yellow', 'blue', 'purple'];
  let blobs = [], obstacles = [], floorY = 0, grabbed = null, last = performance.now();

  function layout() {
    fit();
    const base = Math.max(46, Math.min(state.w, state.h) * (state.w < 700 ? .11 : .085));
    const cr = canvas.getBoundingClientRect();
    obstacles = [...document.querySelectorAll('.hero-line')].map(l => {
      const r = l.getBoundingClientRect();
      return { x: r.left - cr.left, y: r.top - cr.top + r.height * .12, w: r.width, h: r.height * .8 };
    });
    // on narrow screens, let mascots land on top of the copy instead of covering the buttons
    floorY = state.h;
    if (state.w < 700) floorY = document.querySelector('.hero-sub').getBoundingClientRect().top - cr.top - 8;
    if (!blobs.length) {
      blobs = keys.map((k, i) => ({
        key: k, color: COLORS[k], r: base * (0.9 + (i % 2) * .2),
        x: state.w * (0.15 + i * 0.23) + (Math.random() - .5) * 40,
        y: -base * (2 + i * 1.6), vx: (Math.random() - .5) * 2, vy: 0,
        rot: 0, sx: 1, sy: 1, blink: 0, happy: 0, lookX: 0, lookY: 0
      }));
    } else blobs.forEach((b, i) => { b.r = base * (0.9 + (i % 2) * .2); });
  }

  function step(dt) {
    const g = 1800;
    for (const b of blobs) {
      if (b === grabbed) continue;
      b.vy += g * dt;
      b.vx *= 0.995;
      b.x += b.vx * dt; b.y += b.vy * dt;
      // floor & walls
      if (b.y + b.r > floorY) { b.y = floorY - b.r; if (b.vy > 200) squish(b, b.vy); b.vy *= -0.45; b.vx *= 0.9; }
      if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * .6; }
      if (b.x + b.r > state.w) { b.x = state.w - b.r; b.vx = -Math.abs(b.vx) * .6; }
      // title blocks
      for (const o of obstacles) {
        const cx = Math.max(o.x, Math.min(b.x, o.x + o.w));
        const cy = Math.max(o.y, Math.min(b.y, o.y + o.h));
        const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
        if (d < b.r && d > 0) {
          const nx = dx / d, ny = dy / d, pen = b.r - d;
          b.x += nx * pen; b.y += ny * pen;
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) { if (-vn > 250) squish(b, -vn); b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; b.vx *= .96; }
        }
      }
      b.rot += b.vx * dt / b.r * 0.6;
    }
    // blob-blob
    for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) {
      const a = blobs[i], c = blobs[j];
      const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), min = (a.r + c.r) * .92;
      if (d < min && d > 0) {
        const nx = dx / d, ny = dy / d, pen = (min - d) / 2;
        const wa = a === grabbed ? 0 : 1, wc = c === grabbed ? 0 : 1;
        a.x -= nx * pen * wa * (wc ? 1 : 2); a.y -= ny * pen * wa * (wc ? 1 : 2);
        c.x += nx * pen * wc * (wa ? 1 : 2); c.y += ny * pen * wc * (wa ? 1 : 2);
        const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (rv < 0) {
          const imp = -1.4 * rv / 2;
          if (wa) { a.vx -= imp * nx; a.vy -= imp * ny; }
          if (wc) { c.vx += imp * nx; c.vy += imp * ny; }
        }
      }
    }
    // squash recovery, eyes, blinking
    for (const b of blobs) {
      b.sx += (1 - b.sx) * Math.min(1, dt * 10); b.sy += (1 - b.sy) * Math.min(1, dt * 10);
      const dx = pointer.hx - b.x, dy = pointer.hy - b.y, d = Math.hypot(dx, dy) || 1;
      const tx = isFinite(dx) ? dx / Math.max(d, 120) : 0, ty = isFinite(dy) ? dy / Math.max(d, 120) : 0;
      b.lookX += (tx - b.lookX) * .15; b.lookY += (ty - b.lookY) * .15;
      b.blink -= dt; if (b.blink < -(b.nb ??= 1 + Math.random() * 4)) { b.blink = .12; b.nb = 2 + Math.random() * 4; }
      b.happy -= dt;
    }
  }
  function squish(b, v) {
    const k = Math.min(.35, v / 3000);
    b.sx = 1 + k; b.sy = 1 - k;
  }

  function frame(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (visible) {
      step(dt);
      ctx.clearRect(0, 0, state.w, state.h);
      const t = now / 1000;
      blobs.forEach(b => drawBlob(ctx, b, t));
    }
    requestAnimationFrame(frame);
  }
  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(heroEl);

  // pointer interactions — only capture when grabbing a mascot (so page still scrolls)
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let prev = null;
  heroEl.addEventListener('pointermove', e => {
    const [x, y] = local(e); pointer.hx = x; pointer.hy = y;
    if (grabbed) {
      const now = performance.now();
      if (prev) { const dtm = Math.max(1, now - prev.t) / 1000; grabbed.vx = (x - prev.x) / dtm; grabbed.vy = (y - prev.y) / dtm; }
      grabbed.x = x; grabbed.y = y; prev = { x, y, t: now };
    }
  });
  canvas.addEventListener('pointerdown', e => {
    const [x, y] = local(e);
    const hit = blobs.find(b => Math.hypot(b.x - x, b.y - y) < b.r);
    if (!hit) return;
    e.preventDefault();
    grabbed = hit; hit.happy = 1.5; prev = { x, y, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
  });
  const release = () => {
    if (!grabbed) return;
    grabbed.vx = Math.max(-2500, Math.min(2500, grabbed.vx));
    grabbed.vy = Math.max(-2500, Math.min(2500, grabbed.vy));
    grabbed = null; prev = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    canvas.style.cursor = grabbed ? 'grabbing' : blobs.some(b => Math.hypot(b.x - x, b.y - y) < b.r) ? 'grab' : 'default';
  });
  // let clicks pass through to buttons where there's no mascot
  canvas.style.pointerEvents = 'auto';

  addEventListener('resize', () => { layout(); });
  // wait for fonts so title obstacle boxes are correct
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(layout, 300));
  layout();
  if (reduced) blobs.forEach((b, i) => { b.y = floorY - b.r; });
  requestAnimationFrame(frame);
})();

/* ---------- BRAND: floating crew ---------- */
(function brand() {
  const canvas = document.querySelector('.brand-stage');
  const sec = document.querySelector('.sec-brand');
  const tip = document.querySelector('.brand-tip');
  const { ctx, state, fit } = setupCanvas(canvas);
  const keys = ['red', 'yellow', 'blue', 'purple', 'green'];
  let crew = [], hover = null, last = performance.now(), visible = false;
  const lp = { x: -9999, y: -9999 };

  function layout() {
    fit();
    const mobile = state.w < 900;
    const areaX = mobile ? state.w * .5 : state.w * .7;
    const areaY = mobile ? state.h * .68 : state.h * .5;
    const spread = mobile ? state.w * .34 : state.w * .2;
    const base = mobile ? state.w * .11 : Math.min(state.w * .06, 110);
    const spots = [[-.9, -.5], [.15, -.85], [.95, -.3], [-.45, .55], [.6, .7]];
    crew = keys.map((k, i) => ({
      key: k, color: COLORS[k], r: base * (i === 1 ? 1.25 : 1 - (i % 2) * .12),
      hx: areaX + spots[i][0] * spread, hy: areaY + spots[i][1] * spread * .9,
      x: areaX + spots[i][0] * spread, y: areaY + spots[i][1] * spread * .9,
      vx: 0, vy: 0, ph: i * 1.3, rot: 0, sx: 1, sy: 1, blink: 0, happy: 0, lookX: 0, lookY: 0
    }));
  }

  function frame(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (visible) {
      const t = now / 1000;
      hover = null;
      for (const b of crew) {
        // spring toward a bobbing home
        const tx = b.hx + Math.sin(t * .8 + b.ph) * b.r * .25;
        const ty = b.hy + Math.cos(t * 1.1 + b.ph) * b.r * .3;
        b.vx += (tx - b.x) * 18 * dt; b.vy += (ty - b.y) * 18 * dt;
        // shy of the cursor
        const dx = b.x - lp.x, dy = b.y - lp.y, d = Math.hypot(dx, dy);
        if (d < b.r * 2.2 && d > 0) { const f = (1 - d / (b.r * 2.2)) * 2400 * dt; b.vx += dx / d * f; b.vy += dy / d * f; }
        if (d < b.r * 1.1) hover = b;
        b.vx *= .9; b.vy *= .9;
        b.x += b.vx * dt * 10; b.y += b.vy * dt * 10;
        b.rot = Math.sin(t + b.ph) * .12 + b.vx * .002;
        b.sx += (1 - b.sx) * dt * 8; b.sy += (1 - b.sy) * dt * 8;
        const lx = lp.x - b.x, ly = lp.y - b.y, ld = Math.hypot(lx, ly) || 1;
        const ok = lp.x > -9000;
        b.lookX += ((ok ? lx / Math.max(ld, 100) : Math.sin(t * .5 + b.ph)) - b.lookX) * .12;
        b.lookY += ((ok ? ly / Math.max(ld, 100) : 0) - b.lookY) * .12;
        b.blink -= dt; if (b.blink < -(b.nb ??= 1 + Math.random() * 4)) { b.blink = .12; b.nb = 2 + Math.random() * 4; }
        b.happy -= dt;
      }
      ctx.clearRect(0, 0, state.w, state.h);
      crew.forEach(b => drawBlob(ctx, b, t));
      if (hover) { tip.textContent = NAMES[hover.key]; tip.style.left = hover.x + 'px'; tip.style.top = (hover.y - hover.r) + 'px'; tip.classList.add('show'); }
      else tip.classList.remove('show');
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(sec);
  sec.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); lp.x = e.clientX - r.left; lp.y = e.clientY - r.top; });
  sec.addEventListener('pointerleave', () => { lp.x = lp.y = -9999; });
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    // everyone jumps, nearest one jumps highest
    crew.forEach(b => {
      const near = Math.hypot(b.x - x, b.y - y) < b.r * 1.2;
      b.vy -= near ? 70 : 25; b.sx = .82; b.sy = 1.2; b.happy = near ? 1.6 : .8;
    });
  });
  addEventListener('resize', layout);
  layout();
  requestAnimationFrame(frame);
})();
})();
