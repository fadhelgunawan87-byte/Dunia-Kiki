const { chromium } = require('playwright');
// Run against a served web build: npm run build:web, serve dist/ on :8090, then node e2e/<file>.js
const OUT = process.env.SHOTS || 'e2e-shots';
const URL = process.env.URL || 'http://localhost:8090/';
require('fs').mkdirSync(OUT, { recursive: true });
const results = [];
const ok = (name, pass, info = '') => { results.push(`${pass ? 'PASS' : 'FAIL'} ${name} ${info}`); };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  const L = l => page.locator(`[aria-label="${l}"]`).first();
  const box = async l => { const b = await L(l).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }; };
  async function drag(from, to) {
    await page.mouse.move(from.x, from.y); await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.up();
    await page.waitForTimeout(700);
  }
  const tap = async l => { const b = await box(l); await page.mouse.click(b.x, b.y); }; // draggables may be nudging
  const celebrated = async (ms = 8000) => { try { await page.getByText('Hore!').waitFor({ timeout: ms }); return true; } catch { return false; } };
  async function openGame(title) {
    await page.goto(URL);
    await L('Ayo main').click();
    await L('Halaman berikutnya').waitFor();
    for (let p = 0; p < 4; p++) {
      if (await L(title).count()) break;
      await L('Halaman berikutnya').click(); await page.waitForTimeout(200);
    }
    await L(title).click(); await L('Kembali ke menu').waitFor(); await page.waitForTimeout(900);
  }

  // ---- pairs: memory solver reading card faces
  await openGame('Pasangan Hewan');
  {
    const cards = page.locator('[role="button"][aria-label^="Kartu"]');
    const n = await cards.count(); const known = {}; const solved = new Set();
    for (let guard = 0; guard < 30 && solved.size < n; guard++) {
      const labels = await cards.evaluateAll(es => es.map(e => e.getAttribute('aria-label')));
      let i = labels.findIndex((l, k) => l === 'Kartu tertutup' && !solved.has(k) && known[k] === undefined);
      // a known pair?
      const byFace = {}; let pair = null;
      for (const [k, f] of Object.entries(known)) if (!solved.has(+k)) { if (byFace[f] !== undefined) pair = [byFace[f], +k]; byFace[f] = +k; }
      if (pair) { await cards.nth(pair[0]).click(); await cards.nth(pair[1]).click(); await page.waitForTimeout(900); pair.forEach(k => solved.add(k)); continue; }
      if (i < 0) break;
      await cards.nth(i).click(); await page.waitForTimeout(350);
      known[i] = (await cards.nth(i).getAttribute('aria-label'));
      const face = known[i]; const match = Object.entries(known).find(([k, f]) => f === face && +k !== i && !solved.has(+k));
      let j = match ? +match[0] : (await cards.evaluateAll(es => es.map(e => e.getAttribute('aria-label')))).findIndex((l, k) => l === 'Kartu tertutup' && k !== i && known[k] === undefined && !solved.has(k));
      await cards.nth(j).click(); await page.waitForTimeout(350);
      known[j] = await cards.nth(j).getAttribute('aria-label');
      if (known[j] === known[i]) { solved.add(i); solved.add(j); await page.waitForTimeout(600); } else await page.waitForTimeout(1300);
    }
    ok('pairs solved -> celebration', await celebrated());
    const seen = [];
    for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); seen.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || 'body')); }
    ok('celebration: Tab stays on its own buttons', seen.every(l => ['Main lagi', 'Kembali ke menu', 'body'].includes(l)), seen.join(' > '));
    await page.screenshot({ path: `${OUT}/i-pairs-done.png` });
  }

  // ---- sort: try each item on each bin
  await openGame('Makan Siang');
  {
    const bins = ['Tempat merah', 'Tempat hijau', 'Tempat oranye'];
    const names = ['tomat', 'apel', 'brokoli', 'pir', 'wortel', 'jeruk'];
    for (let guard = 0; guard < 30; guard++) {
      let label = null;
      for (const n of names) if (await L(n).count()) { label = n; break; }
      if (!label) break;
      for (const b of bins) {
        if (!(await L(label).count())) break;
        await drag(await box(label), await box(b));
        await page.waitForTimeout(300);
      }
    }
    await page.screenshot({ path: `${OUT}/i-sort-progress.png` });
    ok('sort lunch -> celebration', await celebrated());
  }

  // ---- tap to place, no dragging: tap a thing, then tap where it goes
  await openGame('Makan Siang');
  {
    await tap('brokoli'); await page.waitForTimeout(300);
    ok('tap: picking shows the drop spots', (await L('Taruh di tempat hijau').count()) > 0 && (await L('brokoli').getAttribute('aria-selected')) === 'true');
    await page.screenshot({ path: `${OUT}/i-tap-picked.png` });
    await L('Taruh di tempat merah').click(); await page.waitForTimeout(900);
    ok('tap: wrong bin keeps it picked', (await L('brokoli').count()) > 0 && (await L('Taruh di tempat hijau').count()) > 0);
    await L('Taruh di tempat hijau').click();
    await L('brokoli').waitFor({ state: 'detached', timeout: 4000 }).catch(() => {});
    ok('tap: right bin places it', (await L('brokoli').count()) === 0 && (await L('Taruh di tempat hijau').count()) === 0);
    await tap('tomat'); await page.waitForTimeout(200); await tap('tomat'); await page.waitForTimeout(200);
    ok('tap: tapping again puts it back', (await L('Taruh di tempat merah').count()) === 0);
  }

  // ---- jigsaw 2x2: try each piece on each cell of the board
  await openGame('Puzzle Taman');
  {
    const board = (await box('Papan puzzle')).b;
    const cells = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) cells.push({ x: board.x + 8 + (board.width - 16) * (c + 0.5) / 2, y: board.y + 8 + (board.height - 16) * (r + 0.5) / 2 });
    for (let guard = 0; guard < 20; guard++) {
      const pcs = page.locator('[aria-label^="Potongan puzzle"]');
      if (!(await pcs.count())) break;
      const label = await pcs.first().getAttribute('aria-label');
      for (const cell of cells) { if (!(await L(label).count())) break; await drag(await box(label), cell); }
    }
    ok('jigsaw solved -> celebration', await celebrated());
  }

  // ---- keyboard only: Enter picks a piece, Enter on a board cell places it
  await openGame('Puzzle Taman');
  {
    ok('keyboard: pieces are in the Tab order', (await L('Potongan puzzle 1').evaluate(e => e.tabIndex)) === 0);
    for (let i = 1; i <= 4; i++) {
      const r = Math.floor((i - 1) / 2) + 1, c = ((i - 1) % 2) + 1;
      await L(`Potongan puzzle ${i}`).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
      if (i === 1) await page.screenshot({ path: `${OUT}/i-jigsaw-picked.png` });
      await L(`Kotak baris ${r} kolom ${c}`).focus(); await page.keyboard.press('Enter');
      await L(`Potongan puzzle ${i}`).waitFor({ state: 'detached', timeout: 4000 }).catch(() => {});
    }
    ok('keyboard: jigsaw solved with Enter only', await celebrated());
    const replay = await L('Main lagi').boundingBox();
    const home = await page.locator('[aria-label="Kembali ke menu"]').last().boundingBox();
    ok('celebration: "Main lagi" is the big button', replay.width > home.width, `${replay.width} vs ${home.width}`);
    await page.screenshot({ path: `${OUT}/i-celebration.png` });
  }

  // ---- bedtime: full routine
  await openGame('Bobok Kiki');
  {
    const kiki = await box('Kiki');
    for (const it of ['Spons', 'Piyama', 'Sikat gigi']) { await L(it).waitFor({ timeout: 6000 }); await drag(await box(it), kiki); await page.waitForTimeout(400); }
    await L('Buku cerita').waitFor({ timeout: 6000 }); await L('Buku cerita').click();
    await L('Lampu').waitFor({ timeout: 10000 }); await page.screenshot({ path: `${OUT}/i-bedtime-light.png` }); await L('Lampu').click();
    await page.waitForTimeout(1200); await page.screenshot({ path: `${OUT}/i-bedtime-night.png` });
    ok('bedtime routine -> celebration', await celebrated(8000));
  }

  // ---- rain dress-up
  await openGame('Kiki dan Hujan');
  {
    const kiki = await box('Kiki');
    for (const it of ['jas hujan', 'sepatu bot', 'payung']) { await drag(await box(it), kiki); }
    await page.waitForTimeout(800); await page.screenshot({ path: `${OUT}/i-rain-done.png` });
    ok('rain dress-up -> celebration', await celebrated(8000));
  }

  // ---- free dress-up
  await openGame('Dandan Kiki');
  {
    const kiki = await box('Kiki');
    await drag(await box('mahkota'), kiki);
    await L('Baju').click(); await page.waitForTimeout(200); await drag(await box('kaus garis'), kiki);
    await L('Sepatu').click(); await page.waitForTimeout(200); await drag(await box('sepatu bot'), kiki);
    await L('Aksesori').click(); await page.waitForTimeout(200); await drag(await box('kacamata'), kiki);
    await page.screenshot({ path: `${OUT}/i-dressup.png` });
    await L('Selesai').click();
    ok('dress-up done -> celebration', await celebrated(4000));
  }

  // ---- colouring: draw, stamp, undo
  await openGame('Mewarnai Kiki');
  {
    const cv = (await box('Kanvas mewarnai')).b;
    const P = (fx, fy) => ({ x: cv.x + cv.width * fx, y: cv.y + cv.height * fy });
    await drag(P(0.4, 0.45), P(0.6, 0.55));
    await page.mouse.move(P(0.3, 0.3).x, P(0.3, 0.3).y); await page.mouse.down();
    for (let k = 0; k <= 20; k++) await page.mouse.move(P(0.3 + 0.4 * k / 20, 0.3 + 0.1 * Math.sin(k)).x, P(0.3 + 0.4 * k / 20, 0.3 + 0.1 * Math.sin(k)).y);
    await page.mouse.up();
    await L('Warna biru').click(); await L('Krayon').click(); await drag(P(0.2, 0.8), P(0.8, 0.8));
    await L('Stiker bintang').click(); await page.mouse.click(P(0.85, 0.2).x, P(0.85, 0.2).y);
    const paths = await page.locator('[aria-label="Kanvas mewarnai"] path').count();
    await page.screenshot({ path: `${OUT}/i-colouring.png` });
    await L('Urungkan').click(); await page.waitForTimeout(200);
    const paths2 = await page.locator('[aria-label="Kanvas mewarnai"] path').count();
    ok('colouring draws and undo removes', paths2 < paths, `paths ${paths} -> ${paths2}`);
    await L('Hapus semua').click(); await page.waitForTimeout(200);
    const cleared = await page.locator('[aria-label="Kanvas mewarnai"] path').count();
    await L('Urungkan').click(); await page.waitForTimeout(200);
    const restored = await page.locator('[aria-label="Kanvas mewarnai"] path').count();
    ok('clear then undo restores', cleared < restored && restored === paths2, `${cleared} -> ${restored}`);
  }

  // ---- colour quiz works without sound: Kiki's balloon shows the colour asked for
  await openGame('Tebak Warna');
  {
    const balloon = page.locator('[aria-label^="Kiki memegang balon "]').first();
    await balloon.waitFor();
    const colour = (await balloon.getAttribute('aria-label')).replace('Kiki memegang balon ', '');
    await L(`Warna ${colour}`).click(); await page.waitForTimeout(1700);
    ok('colour quiz: balloon names an option and picking it scores', (await L('1 dari 6').count()) > 0, colour);
    await page.screenshot({ path: `${OUT}/i-colours.png` });
  }

  // ---- keyboard stays inside overlays
  const tabNames = async (n = 8) => {
    const seen = [];
    for (let i = 0; i < n; i++) { await page.keyboard.press('Tab'); seen.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || 'body')); }
    return seen;
  };
  ok('html lang is id', (await page.evaluate(() => document.documentElement.lang)) === 'id');

  async function openSettings() {
    await L('Pengaturan orang tua').click();
    await page.getByText('Untuk orang tua').waitFor();
    const word = await page.locator('text=/Tekan dan tahan angka/').innerText();
    const words = ['SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA', 'ENAM', 'TUJUH', 'DELAPAN', 'SEMBILAN'];
    const n = words.findIndex(w => word.includes(` ${w} `)) + 1;
    const at = await box(`Angka ${n}`);
    await page.mouse.move(at.x, at.y); await page.mouse.down(); await page.waitForTimeout(2300); await page.mouse.up();
    await page.waitForTimeout(400);
    return at;
  }

  // ---- favourites: empty state, then parents pick them in Settings
  await page.goto(URL); await L('Ayo main').click(); await L('Favoritku').waitFor();
  ok('hub tiles have no favourite toggle', (await page.locator('[aria-label$=" favorit"]').count()) === 0);
  await L('Favoritku').click(); await page.waitForTimeout(300);
  ok('favourites empty state', await page.getByText('Belum ada favorit.').count() > 0);
  await page.screenshot({ path: `${OUT}/i-fav-empty.png` });
  await L('Kembali').click();

  // ---- parent gate, opened from the keyboard: focus moves into it and stays, a quick tap does nothing, a hold opens settings
  await L('Pengaturan orang tua').focus(); await page.keyboard.press('Enter');
  await page.getByText('Untuk orang tua').waitFor(); await page.waitForTimeout(200);
  const gateFocus = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || 'body');
  ok('gate: opening moves focus into it', /^Angka \d$/.test(gateFocus), gateFocus);
  await page.screenshot({ path: `${OUT}/i-gate.png` });
  const gateTabs = await tabNames();
  ok('gate: Tab stays inside the gate', gateTabs.every(l => /^Angka |^Batal$|^body$/.test(l)), gateTabs.join(' > '));
  {
    const word = await page.locator('text=/Tekan dan tahan angka/').innerText();
    const words = ['SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA', 'ENAM', 'TUJUH', 'DELAPAN', 'SEMBILAN'];
    const n = words.findIndex(w => word.includes(` ${w} `)) + 1;
    const quick = await box(`Angka ${n}`); await page.mouse.click(quick.x, quick.y); await page.waitForTimeout(300);
    ok('gate: a quick tap does not open', await page.getByText('Untuk orang tua').count() > 0);
    const wrong = (await page.locator('[aria-label^="Angka "]').evaluateAll(es => es.map(e => e.getAttribute('aria-label')))).find(l => l !== `Angka ${n}`);
    const w = await box(wrong); await page.mouse.move(w.x, w.y); await page.mouse.down(); await page.waitForTimeout(2300); await page.mouse.up();
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || 'body');
    ok('gate: after a wrong answer focus is back on a number', /^Angka \d$/.test(after), after);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    ok('gate: Escape closes it', await page.getByText('Untuk orang tua').count() === 0);
  }
  await openSettings();
  ok('gate: hold opens settings', await page.getByText('Batas waktu main').count() > 0);
  await L('Jadikan Gelembung favorit').click(); await L('Jadikan Puzzle Taman favorit').click();
  ok('settings: two favourites on', (await page.locator('[aria-label^="Hapus "][aria-label$=" dari favorit"]').count()) === 2);
  await L('Kembali').click(); await L('Favoritku').click(); await page.waitForTimeout(300);
  ok('favourites shows 2', (await L('Gelembung').count()) + (await L('Puzzle Taman').count()) === 2);
  await page.screenshot({ path: `${OUT}/i-fav.png` });
  await page.reload(); await L('Ayo main').click(); await L('Favoritku').click(); await page.waitForTimeout(300);
  ok('favourites persist after reload', (await L('Gelembung').count()) + (await L('Puzzle Taman').count()) === 2);
  await L('Kembali').click();
  await openSettings();
  await L('5 menit').click(); await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/i-settings.png` });
  ok('timer started', await page.getByText(/terkunci dalam 4:5\d|terkunci dalam 5:00/).count() > 0);

  // ---- time's up: move the stored end time into the past, reload
  await page.evaluate(() => localStorage.setItem('timer', JSON.stringify({ endsAt: Date.now() - 1000 })));
  await page.reload(); await page.waitForTimeout(1500);
  ok('locked after reload', await page.getByText('Waktunya istirahat!').count() > 0);
  await page.screenshot({ path: `${OUT}/i-timeup.png` });
  const lockTabs = await tabNames();
  ok('lock: Tab reaches only the unlock button', lockTabs.every(l => l === 'Buka (orang tua)' || l === 'body'), lockTabs.join(' > '));

  // ---- phone size
  // hub titles: none cut off with "…" (one line: wider than its box; two lines: taller)
  const clipped = pg => pg.evaluate(() => [...document.querySelectorAll('[role="button"]')].flatMap(b => {
    const t = [...b.querySelectorAll('div[dir="auto"]')].find(d => d.textContent === b.getAttribute('aria-label'));
    return t && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1) ? [t.textContent] : [];
  }));
  for (const [w, h] of [[844, 390], [667, 375], [844, 320]]) {
    const pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.goto(URL); await pg.locator('[aria-label="Ayo main"]').click(); await pg.locator('[aria-label="Halaman berikutnya"]').waitFor();
    const cut = [];
    for (let k = 0; k < 4; k++) { await pg.waitForTimeout(250); cut.push(...await clipped(pg)); await pg.locator('[aria-label="Halaman berikutnya"]').click(); }
    ok(`phone ${w}x${h}: hub titles not cut off`, cut.length === 0, cut.join(', '));
    await pg.screenshot({ path: `${OUT}/p-hub-${w}x${h}.png` });
    await pg.close();
  }

  // ---- held upright: ask to turn the phone, a parent can carry on, turning it hides the ask
  {
    const tall = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await tall.goto(URL);
    ok('portrait: asks to turn the phone', await tall.getByText('Putar HP ke samping').waitFor({ timeout: 8000 }).then(() => true, () => false));
    await tall.screenshot({ path: `${OUT}/p-portrait.png` });
    const seen = [];
    for (let i = 0; i < 4; i++) { await tall.keyboard.press('Tab'); seen.push(await tall.evaluate(() => document.activeElement?.getAttribute('aria-label') || 'body')); }
    ok('portrait: Tab stays on the hint', seen.every(l => l === 'Tetap main tegak' || l === 'body'), seen.join(' > '));
    await tall.setViewportSize({ width: 844, height: 390 }); await tall.waitForTimeout(300);
    ok('portrait: turning the phone hides the ask', (await tall.getByText('Putar HP ke samping').count()) === 0);
    await tall.setViewportSize({ width: 390, height: 844 }); await tall.waitForTimeout(300);
    await tall.locator('[aria-label="Tetap main tegak"]').click(); await tall.waitForTimeout(300);
    ok('portrait: a parent can carry on upright', (await tall.getByText('Putar HP ke samping').count()) === 0 && (await tall.locator('[aria-label="Ayo main"]').count()) > 0);
    await tall.close();
  }

  const phone = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await phone.goto(URL);
  const PL = l => phone.locator(`[aria-label="${l}"]`).first();
  // title Kiki: does it move over ~1 s?
  const kikiYs = async pg => {
    const ys = new Set();
    for (let i = 0; i < 7; i++) { ys.add(Math.round((await pg.locator('svg[width="260"]').first().boundingBox()).y)); await pg.waitForTimeout(150); }
    return ys.size;
  };
  await PL('Ayo main').waitFor();
  ok('motion on: title Kiki bounces', (await kikiYs(phone)) > 1);
  const calm = await browser.newPage({ viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' });
  await calm.goto(URL); await calm.locator('[aria-label="Ayo main"]').waitFor(); await calm.waitForTimeout(300);
  ok('reduced motion: title Kiki stays still', (await kikiYs(calm)) === 1);
  await calm.close();
  await PL('Ayo main').click(); await PL('Halaman berikutnya').waitFor(); await phone.waitForTimeout(400);
  await phone.screenshot({ path: `${OUT}/p-hub.png` });
  await PL('Mewarnai Kiki').click(); await phone.waitForTimeout(900); await phone.screenshot({ path: `${OUT}/p-colouring.png` });
  const sw = await PL('Warna biru').boundingBox();
  ok('phone: each colour is a >= 44x48 touch area', sw.width >= 44 && sw.height >= 48, `${Math.round(sw.width)}x${Math.round(sw.height)}`);
  for (const [w, h] of [[667, 375], [568, 320]]) { // small phones: the palette takes the full width
    await phone.setViewportSize({ width: w, height: h }); await phone.waitForTimeout(400);
    const s = await PL('Warna biru').boundingBox();
    ok(`phone ${w}x${h}: each colour is a >= 44x48 touch area`, s.width >= 44 && s.height >= 48, `${Math.round(s.width)}x${Math.round(s.height)}`);
  }
  await phone.setViewportSize({ width: 844, height: 390 }); await phone.waitForTimeout(300);
  await PL('Kembali ke menu').click(); await PL('Halaman berikutnya').click(); await phone.waitForTimeout(300);
  await PL('Dandan Kiki').click(); await phone.waitForTimeout(900); await phone.screenshot({ path: `${OUT}/p-dressup.png` });
  await PL('Kembali ke menu').click(); await PL('Halaman berikutnya').click(); await phone.waitForTimeout(300);
  await PL('Tebak Warna').click(); await phone.waitForTimeout(1200); await phone.screenshot({ path: `${OUT}/p-colours.png` });
  await PL('Kembali ke menu').click(); await PL('Halaman berikutnya').waitFor();
  for (let p = 0; p < 4 && !(await PL('Puzzle Malam').count()); p++) { await PL('Halaman berikutnya').click(); await phone.waitForTimeout(200); }
  await PL('Puzzle Malam').click(); await phone.waitForTimeout(900);
  const piece = await PL('Potongan puzzle 1').boundingBox();
  ok('phone: 3x3 puzzle tray pieces are big enough', piece.width >= 90, `${Math.round(piece.width)}x${Math.round(piece.height)}`);
  await phone.screenshot({ path: `${OUT}/p-jigsaw.png` });

  console.log(results.join('\n'));
  console.log('page errors:', errors.length, errors.slice(0, 5).join(' | '));
  await browser.close();
})().catch(e => { console.log(results.join('\n')); console.error('CRASH', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
