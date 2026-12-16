// Renders app icons from the Kiki SVG on the web build's title screen.
const { chromium } = require('playwright');
const OUT = require('path').join(__dirname, '..', 'assets');
const URL = process.env.URL || 'http://localhost:8090/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  await p.goto(URL);
  await p.getByLabel('Ayo main', { exact: true }).first().click();
  await p.getByLabel('Halaman berikutnya').click();
  await p.waitForTimeout(400);
  await p.getByLabel('Dandan Kiki', { exact: true }).first().click();
  await p.waitForTimeout(1200);
  const kiki = await p.$eval('[aria-label="Kiki"] svg', el => el.outerHTML);
  console.log('viewBox', kiki.match(/viewBox="[^"]*"/)[0]);
  await b.close();
  const svg = (px) => kiki.replace(/width="[^"]*"/, `width="${px}"`).replace(/height="[^"]*"/, `height="${px}"`);
  const shots = [
    // name, canvas, background css, kiki px, extra css on the svg, transparent
    ['icon.png', 1024, 'radial-gradient(circle at 50% 35%, #e6f6ff 0%, #9fdbff 55%, #5cb8f0 100%)', 860, '', false],
    ['android-icon-background.png', 512, 'radial-gradient(circle at 50% 35%, #e6f6ff 0%, #9fdbff 55%, #5cb8f0 100%)', 0, '', false],
    ['android-icon-foreground.png', 512, 'transparent', 330, '', true],
    ['android-icon-monochrome.png', 432, 'transparent', 280, 'filter: brightness(0) invert(1);', true],
    ['splash-icon.png', 1024, 'transparent', 900, '', true],
    ['favicon.png', 48, '#9fdbff', 44, '', false],
  ];
  const b2 = await chromium.launch();
  for (const [name, size, bg, k, css, transparent] of shots) {
    const pg = await b2.newPage({ viewport: { width: size, height: size } });
    await pg.setContent(`<html><body style="margin:0;width:${size}px;height:${size}px;background:${bg};display:flex;align-items:center;justify-content:center;overflow:hidden">
      ${k ? `<div style="width:${k}px;height:${k}px;${css}">${svg(k)}</div>` : ''}</body></html>`);
    await pg.screenshot({ path: `${OUT}/${name}`, omitBackground: transparent });
    await pg.close();
    console.log('wrote', name);
  }
  await b2.close();
})();
