// Records the 60-second vertical (1080×1920) portfolio tour, one screenshot per video frame, into
// .cache/video/frames-v (see README.md in this folder). Needs Playwright with Chromium.
//
// The phone layout is a 432×768 viewport at 2.5× (1080×1920 pixels). The DevTools screencast only
// gives CSS pixels, so every frame is a full-resolution screenshot instead (Chromium is started at
// that scale, or each one would be rendered again and take three times as long); to keep 30 frames
// per second smooth, the page runs in slow motion (SLOW times slower: animations through the
// DevTools playback rate, timers through a wrapped setTimeout) and one screenshot is taken per slot.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const W = 432, H = 768, DPR = 2.5, FPS = 30;
const SITE = process.env.SITE || 'http://localhost:4173/';
const OUT = path.resolve(process.env.OUT || '.cache/video');
const K = +(process.env.SLOW || 15);
const TOTAL = 60 * FPS;
const UNTIL = process.env.UNTIL || ''; // stop after this part (for trying a change)
// Record again from this part to the end, keeping the earlier frames: 'to-news' or 'up', the two parts
// that open on the home page (already in English, Disco and dark).
const FROM = process.env.FROM || '';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {
    console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
    process.exit(1);
  }
}
const FRAMES = path.join(OUT, 'frames-v');
if (!FROM) fs.rmSync(FRAMES, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });
const before = FROM ? JSON.parse(fs.readFileSync(path.join(FRAMES, 'segs.json'), 'utf8')) : [];
if (FROM && !['to-news', 'up'].includes(FROM)) { console.error("FROM can be 'to-news' or 'up'."); process.exit(1); }

const b = await chromium.launch({ args: [`--force-device-scale-factor=${DPR}`], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, locale: 'es-ES', colorScheme: 'light' });
const p = await ctx.newPage();

// On every page: timers that can run in slow motion, a drawn fingertip in place of the cursor,
// no skip link and no smooth scrolling of the page's own.
await ctx.addInitScript((slow) => {
  window.__K = localStorage.getItem('__fast') ? 1 : slow;
  const st = window.setTimeout.bind(window), si = window.setInterval.bind(window);
  window.setTimeout = (fn, ms = 0, ...args) => st(fn, ms * window.__K, ...args);
  window.setInterval = (fn, ms = 0, ...args) => si(fn, ms * window.__K, ...args);
  const setup = () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const style = document.createElement('style');
    style.textContent = `.skip-link { display: none !important; }
      #__touch { position: fixed; left: 0; top: 0; width: 42px; height: 42px; margin: -21px 0 0 -21px; border-radius: 50%;
        z-index: 2147483647; pointer-events: none; background: rgba(255,255,255,.4); border: 2px solid rgba(255,255,255,.95);
        box-shadow: 0 0 0 1.5px rgba(0,0,0,.42), 0 3px 10px rgba(0,0,0,.35); opacity: 0; transition: opacity .2s ease, scale .1s ease; }
      #__touch.on { opacity: 1; }
      #__touch.down { scale: .76; background: rgba(255,255,255,.65); }`;
    document.head.appendChild(style);
    const dot = document.createElement('div');
    dot.id = '__touch';
    document.documentElement.appendChild(dot);
    addEventListener('mousemove', (e) => { dot.style.translate = `${e.clientX}px ${e.clientY}px`; }, true);
    addEventListener('mousedown', () => dot.classList.add('down'), true);
    addEventListener('mouseup', () => dot.classList.remove('down'), true);
    document.body.style.transformOrigin = '0 0';
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', setup) : setup();
}, K);

const cdp = await ctx.newCDPSession(p);
await cdp.send('Animation.enable');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** How many times slower than life the page runs on camera, and so how long a frame's slot is. */
let k = K;
const slot = () => 1000 * k / FPS; // real milliseconds per video frame
/** Off camera the page runs at its real speed; on camera, k times slower. */
const speed = async (fast) => {
  await p.evaluate(([fast, slow]) => {
    if (fast) localStorage.setItem('__fast', '1'); else localStorage.removeItem('__fast');
    window.__K = fast ? 1 : slow;
  }, [fast, k]);
  await cdp.send('Animation.setPlaybackRate', { playbackRate: fast ? 1 : 1 / k });
};

// ------------------------------------------------------------------ frames
let n = 0, anchorAt = 0, anchorN = 0, late = 0, done = false, skip = !!FROM;
const segs = [];
const pad = (i) => String(i).padStart(5, '0');
/** Start (or start again, after something off camera) the one-frame-per-slot rhythm. */
const anchor = () => { anchorAt = performance.now(); anchorN = n; };
const frame = async () => {
  if (skip) return;
  if (done || n >= TOTAL) { done = true; return; }
  const due = anchorAt + (n - anchorN) * slot(), now = performance.now();
  if (now < due) await sleep(due - now);
  else if (now - due > slot() * 0.5) { late += 1; anchorAt += now - due; }
  const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true });
  fs.writeFileSync(path.join(FRAMES, `${pad(n)}.jpg`), Buffer.from(shot.data, 'base64'));
  n += 1;
};
const seg = (name) => {
  if (UNTIL && segs.length && segs.at(-1).name === UNTIL) done = true;
  if (skip) {
    // Parts before FROM keep the frames they have; FROM itself starts where it started last time.
    const was = before.find((s) => s.name === name);
    if (name !== FROM) { segs.push(was); return; }
    skip = false;
    n = was.at;
  }
  segs.push({ name, at: n });
};
const hold = async (s) => { for (let i = 0, f = Math.round(s * FPS); i < f && !done && !skip; i++) await frame(); };

// ------------------------------------------------------------------ the finger
let mx = W * 0.62, my = H * 0.7;
const ease2 = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const ease3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const finger = async (on) => { if (!skip) await p.evaluate((on) => document.getElementById('__touch')?.classList.toggle('on', on), on); };
const place = async () => { await p.mouse.move(mx + 1, my); await p.mouse.move(mx, my); };
const glide = async (x, y, s) => {
  if (skip) return;
  const f = Math.max(1, Math.round(s * FPS)), sx = mx, sy = my;
  for (let i = 1; i <= f && !done; i++) { const e = ease2(i / f); await p.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e); await frame(); }
  mx = x; my = y;
};
const centre = async (sel) => { const r = await p.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
/** The finger comes in, goes to the thing and presses it. `leaves`: the tap opens another page, which
    loads off camera at its real speed. */
const tap = async (sel, s = 0.55, leaves = false) => {
  if (done || skip) return;
  const [x, y] = await centre(sel);
  await finger(true);
  await glide(x, y, s);
  await p.mouse.down();
  await hold(0.1);
  if (leaves) await speed(true);
  await p.mouse.up();
};
/** While the page scrolls by itself nothing is under a finger: no hover states flicker past. */
const hover = async (on) => { if (!skip) await p.evaluate((on) => { document.body.style.pointerEvents = on ? '' : 'none'; }, on); };
const scrollTo = async (to, s, sel) => {
  if (skip) return;
  const from = await p.evaluate((sel) => (sel ? document.querySelector(sel).scrollTop : scrollY), sel);
  for (let i = 1, f = Math.max(1, Math.round(s * FPS)); i <= f && !done; i++) {
    await p.evaluate(([y, sel]) => { if (sel) document.querySelector(sel).scrollTop = y; else scrollTo(0, y); }, [from + (to - from) * ease3(i / f), sel]);
    await frame();
  }
};
const top = (sel, n = 0) => p.evaluate(([sel, n]) => document.querySelectorAll(sel)[n].getBoundingClientRect().top + scrollY, [sel, n]);
const bottom = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);

/** The home page, off camera: every picture decoded and every block already faded in, then at the top
    (or with `at`, a selector, just under the top edge). */
const home = async (at) => {
  await speed(true);
  await p.goto(SITE, { waitUntil: 'networkidle' });
  await speed(true);
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); }
  });
  await p.evaluate((at) => scrollTo(0, at ? document.querySelector(at).getBoundingClientRect().top + scrollY - 16 : 0), at);
  await sleep(900);
};
/** Back on camera. */
const roll = async () => { await speed(false); await place(); await sleep(150); anchor(); };
/** A heavier part: slower still, so that no frame comes late. Set before anything in it starts a timer. */
const pace = async (times) => { if (skip || done) return; k = K * times; await speed(false); anchor(); };

// ------------------------------------------------------------------ the tour
// Warm the cache for the subpages, then start fresh on the home page in Spanish, light and blue.
for (const u of ['calendar.html', 'ai-radar.html']) await p.goto(SITE + u, { waitUntil: 'networkidle' });
await p.goto(SITE, { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
if (FROM) {
  await p.evaluate(() => { localStorage.setItem('lang', 'en'); localStorage.setItem('accent', 'rainbow'); localStorage.setItem('theme', 'dark'); });
} else {
  await home();
  await p.waitForFunction(() => document.documentElement.lang === 'es', null, { timeout: 15000 }).catch(() => console.warn('The page did not switch to Spanish.'));
  await roll();
}

seg('intro');
await hold(1.0);

// The portrait's easter egg, as the page itself hints: tap it, change the accent, tap it again.
seg('egg');
await tap('.hero-portrait', 0.7);
await hold(1.5);

seg('accent');
await tap('.site-header .picker >> nth=1 >> .picker-trigger', 0.55);
await hold(0.5);
await tap('#accent-menu .picker-option:has([data-accent="rainbow"])', 0.5);
await hold(0.8);

seg('egg2');
await tap('.hero-portrait', 0.55);
await hold(1.5);

seg('language');
await tap('.site-header .picker >> nth=0 >> .picker-trigger', 0.55);
await hold(0.5);
await tap('#language-menu .picker-option[lang^="en"]', 0.45);
await hold(0.7);

// The phone menu: its sections, then dark mode at its foot.
seg('menu');
await tap('.mobile-menu-trigger', 0.55);
await hold(0.9);
await finger(false);
await scrollTo(await p.evaluate(() => { const m = document.querySelector('.mobile-menu-panel'); return m.scrollHeight - m.clientHeight; }), 0.7, '.mobile-menu-panel');
await tap('.mobile-theme-toggle', 0.45);
await hold(0.8);
await finger(false);
await scrollTo(0, 0.5, '.mobile-menu-panel');
await tap('.mobile-menu-close', 0.4);
await finger(false);
await hold(0.6);

// Down the whole page: a stop at Experience, slowly through the first projects, a stop on GitHub.
await hover(false);
seg('down1');
await scrollTo((await top('#experience')) - 16, 1.6);
await hold(0.5);
seg('down2');
await scrollTo((await top('#work')) - 16, 2.6);
await hold(0.4);
seg('down3');
await scrollTo((await top('#work .work-item', 3)) - 120, 6.0);
seg('down4');
const gh = await p.evaluate(() => { const r = document.querySelector('.gh').getBoundingClientRect(); return r.top + scrollY - (innerHeight - r.height) / 2; });
await scrollTo(gh, 3.6);
seg('gh');
await hold(1.5);
seg('down5');
await scrollTo(await bottom(), 3.2);
seg('bottom');
await hold(0.5);
await hover(true);

// Menu → Life: the calendar, paged back three years.
seg('to-life');
await tap('.mobile-menu-trigger', 0.6);
await hold(0.8);
await tap('.mobile-menu-nav a[href="./calendar.html"]', 0.5, true);
if (!done && !skip) {
  await p.waitForURL('**/calendar.html'); await p.waitForLoadState('networkidle'); await speed(true); await sleep(900);
  await roll();
}
seg('calendar');
await hold(0.8);
for (let year = 0; year < 3; year++) { await tap('.cal-icon-btn >> nth=1', year ? 0.25 : 0.45); await hold(1.0); }
await finger(false);
await hold(0.3);

// Work → News: the reading list.
seg('to-news');
if (!done && !skip) { await home('#work'); await roll(); }
await hold(0.5);
await tap('#work a.section-action[href="./ai-radar.html"]', 0.6, true);
if (!done && !skip) {
  await p.waitForURL('**/ai-radar.html'); await p.waitForLoadState('networkidle'); await speed(true); await sleep(900);
  await roll();
}
seg('news');
await finger(false);
await hover(false);
await hold(0.7);
await scrollTo(1500, 2.8);
await hold(0.5);
await scrollTo(3400, 2.8);
await hold(0.8);

// Home again: up to the top, one last tap on the portrait, and into it.
seg('up');
if (!done && !skip) { await home('#work'); await roll(); }
await hover(false);
await hold(0.3);
await scrollTo(0, 1.8);
await hover(true);
await hold(0.2);
seg('final');
// Zoomed in, the portrait's glow takes over a second to draw for each frame (at SLOW 15 a frame has
// half a second, and the zoom came out rushed): this part runs four times slower still.
await pace(4);
await tap('.hero-portrait', 0.6);
if (!done) {
  const [px, py] = await centre('.hero-portrait');
  const Z = 1.75;
  await finger(false);
  await hover(false);
  await p.evaluate(([x, y, z]) => {
    // Everything but the portrait fades away as the page closes in on it.
    for (const el of document.querySelectorAll('.site-header, .mobile-menu-trigger, .hero-copy, .hero-hint, #about, .scroll-progress')) {
      el.style.transition = 'opacity .7s ease';
      el.style.opacity = '0';
    }
    document.body.style.transition = 'transform 2.4s cubic-bezier(.45,0,.2,1)';
    document.body.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
  }, [W / 2 - px * Z, H / 2 - py * Z, Z]);
}
await hold(3.4);
seg('end');
while (!done && n < TOTAL) await frame();

fs.writeFileSync(path.join(FRAMES, 'segs.json'), JSON.stringify(segs));
await b.close();
console.log(`frames ${n} (${(n / FPS).toFixed(1)} s), ${late} late`);
console.log(segs.map((s) => `${s.name}@${(s.at / FPS).toFixed(1)}`).join(' '));
