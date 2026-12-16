const { chromium } = require('playwright');
// Phones held upright (web only: the app is locked to landscape; "Tetap main tegak") and short landscape. Every screen and
// one game per kind: no control off-screen, no two controls on top of each other. Run like interact.js.
const OUT = process.env.SHOTS || 'e2e-shots';
const URL = process.env.URL || 'http://localhost:8090/';
const SIZES = (process.env.SIZES || '390x844,360x640,568x320').split(',').map(s => s.split('x').map(Number));
const GAMES = ['Pasangan Hewan', 'Puzzle Taman', 'Puzzle Malam', 'Mewarnai Kiki', 'Makan Siang', 'Rapikan Mainan', 'Kancing',
  'Gelembung', 'Lompat Tali', 'Tebak Warna', 'Bobok Kiki', 'Kiki dan Hujan', 'Dandan Kiki'];
require('fs').mkdirSync(OUT, { recursive: true });
const results = [];
const ok = (name, pass, info = '') => { results.push(`${pass ? 'PASS' : 'FAIL'} ${name} ${info}`); };

/** Controls (buttons, progress stars) that are off-screen or overlap each other. Bubbles float freely, so they are left out. */
const audit = page => page.evaluate(() => {
  // the progress stars row is as wide as the screen but lets touches through: measure the stars themselves
  function box(e) {
    if (!/ dari /.test(e.getAttribute('aria-label') || '')) return e.getBoundingClientRect();
    const rs = [...e.children].map(c => c.getBoundingClientRect());
    const left = Math.min(...rs.map(r => r.left)), top = Math.min(...rs.map(r => r.top)), right = Math.max(...rs.map(r => r.right)), bottom = Math.max(...rs.map(r => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }
  const els = [...document.querySelectorAll('[role="button"], [aria-label$=" dari 5"], [aria-label*=" dari "]')]
    .filter(e => !e.closest('[inert]') && e.getAttribute('aria-label') !== 'Gelembung')
    .map(e => ({ e, l: e.getAttribute('aria-label') || e.textContent.slice(0, 20), r: box(e) }))
    .filter(x => x.r.width > 1 && x.r.height > 1 && x.r.width * x.r.height < 0.5 * innerWidth * innerHeight); // not a whole-screen tap area
  const W = innerWidth, H = innerHeight;
  const scrolls = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX + s.overflowY) && (p.scrollWidth > p.clientWidth || p.scrollHeight > p.clientHeight)) return true; } return false; };
  const off = els.filter(({ e, r }) => !scrolls(e) && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)).map(x => x.l);
  const overlap = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 2 && h > 2) overlap.push(`${a.l} / ${b.l} ${Math.round(w)}x${Math.round(h)}`);
  }
  return { off, overlap };
});

(async () => {
  const browser = await chromium.launch();
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const L = l => page.locator(`[aria-label="${l}"]`).first();
    const check = async name => {
      await page.waitForTimeout(250);
      const { off, overlap } = await audit(page);
      ok(`${w}x${h} ${name}: nothing off-screen`, off.length === 0, off.join(', '));
      ok(`${w}x${h} ${name}: nothing overlaps`, overlap.length === 0, overlap.join(', '));
      await page.screenshot({ path: `${OUT}/pt-${w}x${h}-${name.replace(/ /g, '_')}.png` });
    };
    // a dialog card (found by its heading) keeps >= 12px from every edge of the screen
    const margin = async (heading, name) => {
      const r = await page.getByText(heading, { exact: true }).evaluate(e => { const b = e.parentElement.getBoundingClientRect(); return { l: b.left, t: b.top, r: innerWidth - b.right, b: innerHeight - b.bottom }; });
      const m = Math.round(Math.min(r.l, r.t, r.r, r.b));
      ok(`${w}x${h} ${name}: card >= 12px from the edges`, m >= 12, `${m}px`);
    };
    const upright = async () => { if (h > w) await L('Tetap main tegak').click(); }; // landscape sizes work too
    const start = async () => { await page.goto(URL); await upright(); await L('Ayo main').waitFor(); };
    const toGame = async title => {
      for (let p = 0; p < 8 && !(await L(title).count()); p++) { await L('Halaman berikutnya').click(); await page.waitForTimeout(150); }
      await L(title).click(); await L('Dengar petunjuk').waitFor(); await page.waitForTimeout(1000);
    };

    await start();
    await check('title');
    await L('Ayo main').click(); await L('Halaman berikutnya').waitFor();
    await check('hub');
    await L('Favoritku').click(); await page.waitForTimeout(200); await check('favourites'); await L('Kembali').click();
    await L('Cari permainan').click(); await page.waitForTimeout(200); await check('search'); await L('Kembali').click();
    await L('Pengaturan orang tua').click(); await page.getByText('Untuk orang tua').waitFor(); await check('gate'); await margin('Untuk orang tua', 'gate');
    {
      const word = await page.locator('text=/Tekan dan tahan angka/').innerText();
      const n = ['SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA', 'ENAM', 'TUJUH', 'DELAPAN', 'SEMBILAN'].findIndex(x => word.includes(` ${x} `)) + 1;
      const b = await L(`Angka ${n}`).boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(2300); await page.mouse.up();
      await page.getByText('Batas waktu main').waitFor();
      await check('settings');
      { // privacy policy link: a real touch target that opens the policy
        const b = await L('Kebijakan privasi').boundingBox();
        await page.context().route('https://fadhelgunawan87-byte.github.io/**', r => r.fulfill({ contentType: 'text/html', body: 'privasi' })); // no network needed
        const [tab] = await Promise.all([page.waitForEvent('popup'), L('Kebijakan privasi').click()]);
        ok(`${w}x${h} settings: privacy policy link opens the policy`, b.height >= 48 && tab.url().endsWith('/Dunia-Kiki/privasi.html'), `${Math.round(b.height)}px ${tab.url()}`);
        await tab.close();
      }
      await L('Kembali').click(); await L('Halaman berikutnya').waitFor();
    }
    for (const g of GAMES) {
      await toGame(g);
      await check(g);
      // what a toddler taps most: dress-up tabs >= 60px, colouring stickers >= 56px (short phones have no room for more)
      const big = { 'Dandan Kiki': [/^(Topi|Baju|Sepatu|Aksesori)$/, 60, 'tabs'], 'Mewarnai Kiki': [/^Stiker /, 56, 'stickers'] }[g];
      if (big) {
        const m = await page.evaluate(re => Math.round(Math.min(...[...document.querySelectorAll('[aria-label]')]
          .filter(e => new RegExp(re).test(e.getAttribute('aria-label'))).map(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); }))), big[0].source);
        ok(`${w}x${h} ${g}: ${big[2]} >= ${big[1]}px`, m >= big[1], `${m}px`);
      }
      if (g === 'Dandan Kiki') { await L('Selesai').click(); await page.getByText('Hore!').waitFor(); await check('celebration'); await margin('Hore!', 'celebration'); }
      await page.locator('[aria-label="Kembali ke menu"]').last().click(); await L('Halaman berikutnya').waitFor();
    }
    await page.evaluate(() => localStorage.setItem('timer', JSON.stringify({ endsAt: Date.now() - 1000 })));
    await page.goto(URL); await upright();
    await page.getByText('Waktunya istirahat!').waitFor();
    await check('time up');
    ok(`${w}x${h} page errors`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.close();
  }
  console.log(results.join('\n'));
  await browser.close();
})().catch(e => { console.log(results.join('\n')); console.error('CRASH', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
