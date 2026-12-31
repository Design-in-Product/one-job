// scripts/smoke-built-app.mjs
// A browser check of the BUILT web app (the `app/` folder), for use
// before and after a build-tool or router upgrade. It starts its own
// `vite preview` on 127.0.0.1, loads the app in Chromium with a seeded
// deck, and checks the things an upgrade could break without any unit
// test noticing:
//
//   1. the page loads with no console error and no failed request
//   2. the seeded top card shows, and every seeded card is still saved
//   3. a swipe finishes the top card and the save records it
//   4. a web link in a description is a real link, opened outside
//   5. the service worker takes control, and the app reloads offline
//   6. the page served at /demo.html's bundle paths exists
//   7. an unknown address shows the not-found page
//
// Run `npm run build` first. Then:
//
//   PLAYWRIGHT_DIR=<dir with node_modules/playwright> node scripts/smoke-built-app.mjs
//
// Playwright is not a project dependency (see capture-store-shots.mjs).
// What this does NOT show: how the app looks, an installed app on a
// real phone or laptop, or an update arriving over an older install.
// A person still has to look.

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PW_DIR = process.env.PLAYWRIGHT_DIR
  ?? (() => { throw new Error('Set PLAYWRIGHT_DIR to a folder where playwright@1.61.0 is installed.'); })();
const PORT = Number(process.env.SMOKE_PORT ?? 4319);
const BASE = `http://127.0.0.1:${PORT}/app/`;
const { chromium } = createRequire(resolve(PW_DIR, 'package.json'))('playwright');

if (!existsSync(resolve(root, 'app/index.html'))) {
  console.error('smoke: app/index.html is missing. Run `npm run build` first.');
  process.exit(2);
}

const iso = (d) => `2026-07-${String(d).padStart(2, '0')}T10:00:00.000Z`;
const SEED = {
  schemaVersion: 3,
  decks: [{
    id: 'r1', name: 'deck-1', createdAt: iso(1),
    cards: [
      { id: 'c1', title: 'Smoke card one', description: 'Read https://example.com/ first', completed: false, createdAt: iso(20), sortOrder: 0 },
      { id: 'c2', title: 'Smoke card two', completed: false, createdAt: iso(18), sortOrder: 1 },
      { id: 'c3', title: 'Smoke card three', completed: false, createdAt: iso(19), sortOrder: 2 },
      { id: 'c4', title: 'Smoke card done', completed: true, createdAt: iso(2), completedAt: iso(26) },
    ],
  }],
};
const SEED_IDS = ['c1', 'c2', 'c3', 'c4'];

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });

const waitForServer = async () => {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(BASE); if (r.ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`preview server did not answer at ${BASE}\n${serverLog}`);
};

const savedCards = (page) => page.evaluate(() => {
  const doc = JSON.parse(localStorage.getItem('oneJobTasks') ?? 'null');
  const out = [];
  const walk = (decks) => (decks ?? []).forEach((d) => (d.cards ?? []).forEach((c) => {
    out.push({ id: c.id, completed: !!c.completed }); walk(c.decks);
  }));
  walk(doc?.decks);
  return { schemaVersion: doc?.schemaVersion, cards: out };
});

let browser;
let exitCode = 1;
try {
  await waitForServer();
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`); });

  // Seed once, before the app's first script, and never again: a
  // reload must read what the app itself saved.
  await page.goto(BASE, { waitUntil: 'commit' });
  if (new URL(page.url()).hostname !== '127.0.0.1') throw new Error(`refusing to seed at ${page.url()}`);
  await page.evaluate(([s]) => {
    localStorage.setItem('oneJobTasks', JSON.stringify(s));
    localStorage.setItem('oneJobQuietMode', '1');
  }, [SEED]);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  // 1 + 2
  const topShows = await page.getByText('Smoke card one').first().isVisible().catch(() => false);
  check('the seeded top card shows', topShows);
  let saved = await savedCards(page);
  check('every seeded card is still saved', SEED_IDS.every((id) => saved.cards.some((c) => c.id === id)),
    `schemaVersion ${saved.schemaVersion}, ${saved.cards.length} cards`);

  // 4 (before the swipe, while card one is on top): tap to turn it face up
  const cx = 215; const cy = 466;
  // A tap opens the card's details, where the description is shown;
  // a face-down card needs a first tap to turn over.
  const link = page.locator('a[href="https://example.com/"]').first();
  let linkCount = 0;
  for (let tap = 0; tap < 2 && !linkCount; tap++) {
    await page.mouse.click(cx, cy); await page.waitForTimeout(1200);
    linkCount = await link.count();
  }
  if (process.env.SMOKE_SHOT) await page.screenshot({ path: process.env.SMOKE_SHOT.replace(/\.png$/, '-details.png') });
  const target = linkCount ? await link.getAttribute('target') : null;
  const rel = linkCount ? await link.getAttribute('rel') : null;
  check('a web address in a description is a link that opens outside', linkCount > 0 && target === '_blank',
    `found ${linkCount}, target ${target}, rel ${rel}`);

  // Close the details again before swiping.
  await page.keyboard.press('Escape'); await page.waitForTimeout(700);

  // 3: swipe right to finish the top card
  await page.mouse.move(cx, cy); await page.mouse.down();
  for (let i = 1; i <= 14; i++) { await page.mouse.move(cx + i * 16, cy); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(1500);
  saved = await savedCards(page);
  check('a swipe finishes the top card and the save records it', saved.cards.find((c) => c.id === 'c1')?.completed === true);
  check('no other card changed', saved.cards.filter((c) => c.completed).map((c) => c.id).sort().join() === 'c1,c4'
    && saved.cards.length === SEED_IDS.length);

  // 5: service worker, then offline reload
  const swReady = await page.evaluate(() => Promise.race([
    navigator.serviceWorker?.ready.then(() => true),
    new Promise((r) => setTimeout(() => r(false), 10000)),
  ]));
  check('the service worker is ready', swReady === true);
  await page.reload({ waitUntil: 'networkidle' }); // let it take control and finish caching
  const controlled = await page.evaluate(() => !!navigator.serviceWorker?.controller);
  check('the service worker controls the page', controlled);
  await ctx.setOffline(true);
  problems.length = 0;
  let offlineOk = false;
  try {
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(1000);
    offlineOk = await page.getByText(/Smoke card (two|three)/).first().isVisible().catch(() => false);
  } catch (e) { problems.push(`offline reload: ${e.message}`); }
  check('the app reloads with its cards while offline', offlineOk);
  const afterOffline = await savedCards(page);
  check('the save is unchanged after the offline reload', JSON.stringify(afterOffline) === JSON.stringify(saved));
  await ctx.setOffline(false);

  // 6: demo.html's bundle references exist in the build
  const demo = readFileSync(resolve(root, 'demo.html'), 'utf8');
  const refs = [...demo.matchAll(/(?:src|href)="\/?(app\/assets\/[^"]+)"/g)].map((m) => m[1]);
  check('demo.html points at files in this build', refs.length >= 2 && refs.every((r) => existsSync(resolve(root, r))),
    refs.join(', ') || 'no references found');

  // 7: not-found page
  const p2 = await ctx.newPage();
  await p2.goto(`${BASE}no-such-page`, { waitUntil: 'networkidle' });
  const nf = await p2.getByText('404').first().isVisible().catch(() => false);
  check('an unknown address shows the not-found page', nf);
  await p2.close();

  // 1, last, so it covers the whole run up to the offline step
  const real = problems.filter((p) => !/favicon/.test(p));
  check('no console error, page error or failed request', real.length === 0, real.slice(0, 4).join(' | '));

  if (process.env.SMOKE_SHOT) await page.screenshot({ path: process.env.SMOKE_SHOT });
  exitCode = results.every((r) => r.ok) ? 0 : 1;
} catch (e) {
  console.error(`smoke: ${e.stack ?? e}`);
  exitCode = 2;
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
console.log(`${results.filter((r) => r.ok).length} of ${results.length} checks passed`);
process.exit(exitCode);
