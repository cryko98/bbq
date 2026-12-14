/* ------------------------------------------------------------------
   BBQ•COIN — edit launch details here. Everything else reads from it.
------------------------------------------------------------------- */
const CONFIG = {
  ca: '',                                   // Solana token mint address. Empty = "not live yet".
  etchy: 'https://x.com/EtchydotFun',       // replace with the BBQ•COIN page on Etchy at launch
  x: '',                                    // project X / Twitter URL
  miner: '',                                // browser miner URL
  bitcointalk: 'https://bitcointalk.org/index.php?topic=93437.0',     // original 2012 announcement
  bitcointalkDead: 'https://bitcointalk.org/index.php?topic=95787.0', // "BBQCoin is dead, cool!"
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- links + contract address ---------- */
$$('[data-link]').forEach(a => {
  const url = CONFIG[a.dataset.link];
  if (url) a.href = url;
  else { a.removeAttribute('target'); a.href = '#get'; a.title = 'Coming soon'; }
});
if (CONFIG.ca) {
  const btn = $('#caCopy');
  $('#caText').textContent = CONFIG.ca;
  btn.disabled = false;
  btn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(CONFIG.ca);
    btn.textContent = 'Copied';
    setTimeout(() => (btn.textContent = 'Copy'), 1600);
  });
}

/* ---------- coin thickness (stacked discs) ---------- */
const coin = $('#coin');
for (let z = -9; z <= 9; z += 1.5) {
  const d = document.createElement('div');
  d.className = 'coin__edge';
  d.style.transform = `translateZ(${z}px)`;
  coin.prepend(d);
}

/* ---------- fire: flames + embers on a canvas ---------- */
function sprite(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.4, `rgba(${rgb},.45)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}
const SPRITES = [sprite('255,214,110'), sprite('255,140,30'), sprite('255,70,15'), sprite('150,25,5')];

class Fire {
  constructor(canvas, { intensity = 1 } = {}) {
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.k = intensity;
    this.flames = [];
    this.embers = [];
    this.running = false;
    this.resize();
    addEventListener('resize', () => this.resize());
    const host = canvas.parentElement;
    host.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      for (let i = 0; i < 2; i++) this.ember(e.clientX - r.left, e.clientY - r.top, true);
    });
    new IntersectionObserver(([en]) => {
      this.running = en.isIntersecting;
      if (this.running) this.loop();
    }).observe(canvas);
  }
  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.w = this.c.clientWidth;
    this.h = this.c.clientHeight;
    this.c.width = this.w * dpr;
    this.c.height = this.h * dpr;
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  ember(x, y, fromPointer) {
    if (this.embers.length > 260) return;
    this.embers.push({
      x, y,
      vx: (Math.random() - 0.5) * (fromPointer ? 2.4 : 0.8),
      vy: -(0.6 + Math.random() * (fromPointer ? 2.2 : 2.6)),
      s: 1 + Math.random() * 2.2,
      life: 70 + Math.random() * 150, age: 0,
      ph: Math.random() * 6.28,
    });
  }
  loop() {
    if (!this.running) return;
    const { g, w, h } = this;
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';

    // spawn
    const n = Math.ceil((w / 70) * this.k);
    for (let i = 0; i < n; i++) {
      this.flames.push({
        x: Math.random() * w, y: h + 20,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(1.4 + Math.random() * 3.2),
        r: 34 + Math.random() * 70,
        life: 46 + Math.random() * 64, age: 0,
      });
    }
    if (Math.random() < 0.5 * this.k) this.ember(Math.random() * w, h - 30);

    // flames
    for (let i = this.flames.length - 1; i >= 0; i--) {
      const p = this.flames[i];
      p.age++;
      const t = p.age / p.life;
      if (t >= 1) { this.flames.splice(i, 1); continue; }
      p.x += p.vx + Math.sin(p.age * 0.12 + p.r) * 0.7;
      p.y += p.vy;
      const r = p.r * (1 - t * 0.75);
      g.globalAlpha = (1 - t) * (w < 600 ? 0.2 : 0.42);
      g.drawImage(SPRITES[Math.min(3, (t * 4) | 0)], p.x - r, p.y - r, r * 2, r * 2);
    }

    // embers
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const p = this.embers[i];
      p.age++;
      const t = p.age / p.life;
      if (t >= 1 || p.y < -10) { this.embers.splice(i, 1); continue; }
      p.x += p.vx + Math.sin(p.age * 0.05 + p.ph) * 0.6;
      p.y += p.vy;
      p.vy *= 0.997;
      g.globalAlpha = (1 - t) * (0.55 + 0.45 * Math.sin(p.age * 0.4 + p.ph));
      g.fillStyle = t < 0.5 ? '#ffc65a' : '#ff5a1c';
      g.fillRect(p.x, p.y, p.s, p.s);
    }
    g.globalAlpha = 1;
    requestAnimationFrame(() => this.loop());
  }
}
if (!reduced) {
  new Fire($('#heroFire'), { intensity: 1 });
  new Fire($('#footFire'), { intensity: 0.8 });
}

/* ---------- manifesto: split into words ---------- */
const lines = $$('#manifesto p').map(p => {
  const words = p.textContent.trim().split(/\s+/);
  p.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
  return { el: p, words: $$('.w', p) };
});

/* ---------- letters of the rune get an index for the branding delay ---------- */
$$('.block__rune span').forEach((s, i) => s.style.setProperty('--i', i));

/* ---------- in-view triggers ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    if (en.target.id === 'receipt') countUp($('#supply'));
    io.unobserve(en.target);
  });
}, { threshold: 0.35 });
$$('[data-reveal], #forum, #ecg, #block, #receipt, #slab, #burner').forEach(el => io.observe(el));

function countUp(el) {
  const to = +el.dataset.to;
  const fmt = n => Math.round(n).toLocaleString('en-US');
  if (reduced) { el.textContent = fmt(to); return; }
  const t0 = performance.now() + 1400, dur = 1600; // wait for the printer to reach the line
  (function tick(now) {
    const t = clamp((now - t0) / dur);
    el.textContent = fmt(to * (1 - Math.pow(1 - t, 4)));
    if (t < 1) requestAnimationFrame(tick);
  })(performance.now());
}

/* ---------- mining share slider ---------- */
const shareRange = $('#shareRange');
const START_RATE = 800; // BQC per minute at the starting rate
const paintShare = () => {
  $('#shareOut').textContent = shareRange.value + '%';
  $('#shareBqc').textContent = (START_RATE * shareRange.value / 100).toLocaleString('en-US');
};
shareRange.addEventListener('input', paintShare);
paintShare();

/* ---------- bridge demo: 100 BQC, locked on one side = released on the other ---------- */
const vaults = $('#vaults'), bridgeBtn = $('#bridgeBtn');
const cells = { solWallet: $('#solWallet'), solVault: $('#solVault'), btcWallet: $('#btcWallet'), btcVault: $('#btcVault') };
let onBtc = false, busy = false;
bridgeBtn.addEventListener('click', () => {
  if (busy) return;
  busy = true;
  onBtc = !onBtc;
  vaults.classList.remove('to-btc', 'to-sol');
  void vaults.offsetWidth; // restart the wire animation
  vaults.classList.add(onBtc ? 'to-btc' : 'to-sol');
  const t0 = performance.now(), dur = reduced ? 1 : 1200;
  (function tick(now) {
    const t = clamp((now - t0) / dur);
    const moved = Math.round((onBtc ? t : 1 - t) * 100); // BQC currently on the Bitcoin side
    cells.solWallet.textContent = 100 - moved;
    cells.solVault.textContent = moved;
    cells.btcWallet.textContent = moved;
    cells.btcVault.textContent = 100 - moved;
    if (t < 1) return requestAnimationFrame(tick);
    bridgeBtn.textContent = onBtc ? 'Move 100 BQC back to Solana' : 'Move 100 BQC to Bitcoin';
    busy = false;
  })(t0);
});

/* ---------- scroll-driven bits: thermometer, manifesto, skewer ---------- */
const thermoFill = $('#thermoFill'), thermoLabel = $('#thermoLabel'), thermoYear = $('#thermoYear');
const STAGES = [[0.12, 'RAW'], [0.36, 'RARE'], [0.6, 'MEDIUM'], [0.86, 'WELL DONE'], [2, 'ETCHED']];
const skewer = $('#skewer'), track = $('#skewerTrack');
const desktop = matchMedia('(min-width: 901px)');
let travel = 0;

function layout() {
  if (desktop.matches) {
    travel = Math.max(0, track.scrollWidth - innerWidth);
    skewer.style.height = `${innerHeight + travel}px`;
  } else {
    travel = 0;
    skewer.style.height = '';
    track.style.transform = '';
  }
  update();
}

function update() {
  const vh = innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const p = max > 0 ? clamp(scrollY / max) : 0;

  thermoFill.style.height = `${p * 100}%`;
  thermoLabel.textContent = STAGES.find(s => p < s[0])[1];
  thermoYear.textContent = Math.round(2012 + p * 14);

  for (const l of lines) {
    const r = l.el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const lp = reduced ? 1 : clamp((vh * 0.86 - r.top) / (vh * 0.42));
    const lit = Math.round(lp * l.words.length);
    l.words.forEach((w, i) => w.classList.toggle('lit', i < lit));
  }

  if (travel) {
    const sp = clamp(-skewer.getBoundingClientRect().top / travel);
    track.style.transform = `translate3d(${-sp * travel}px,0,0)`;
  }
}

let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { update(); ticking = false; });
}, { passive: true });
addEventListener('resize', layout);
addEventListener('load', layout);
document.fonts?.ready.then(layout);
layout();
