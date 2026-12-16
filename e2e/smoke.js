const { chromium } = require('playwright');
// Run against a served web build: npm run build:web, serve dist/ on :8090, then node e2e/<file>.js
const OUT = process.env.SHOTS || 'e2e-shots';
const URL = process.env.URL || 'http://localhost:8090/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await page.goto(URL);
  const L = l => page.locator(`[aria-label="${l}"]`).first();
  await L('Ayo main').waitFor();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/01-title.png` });
  await L('Ayo main').click();
  await L('Halaman berikutnya').waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/02-hub.png` });
  // open every activity on every page
  const seen = [];
  for (let p = 0; p < 4; p++) {
    const tiles = await page.locator('[role="button"][aria-label]').evaluateAll(els => els.map(e => e.getAttribute('aria-label')));
    const names = tiles.filter(t => !/^(Layar awal|Favoritku|Cari permainan|Pengaturan orang tua|Halaman|Jadikan|Hapus)/.test(t));
    for (const n of names) {
      await L(n).click();
      await L('Kembali ke menu').waitFor();
      await page.waitForTimeout(1200);
      const file = `${OUT}/act-${String(seen.length + 1).padStart(2, '0')}-${n.replace(/\W+/g, '_')}.png`;
      await page.screenshot({ path: file });
      seen.push(n);
      await L('Kembali ke menu').click();
      await L('Halaman berikutnya').waitFor();
    }
    await L('Halaman berikutnya').click();
    await page.waitForTimeout(300);
  }
  console.log('activities opened:', seen.length, seen.join(', '));
  console.log('errors:', errors.length); errors.slice(0, 20).forEach(e => console.log('  ', e));
  await browser.close();
})();
