const { chromium } = require('playwright-core');
const fs = require('fs');
const [,, rawDir, outDir, repo] = process.argv;
const caps = JSON.parse(fs.readFileSync(__dirname + '/captions.json'));
const CODES = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr', de: 'de', it: 'it' };
const font = (f) => 'data:font/ttf;base64,' + fs.readFileSync(`${repo}/node_modules/@expo-google-fonts/${f}`).toString('base64');
const css = `
@font-face { font-family: Corm; src: url(${font('cormorant-garamond/600SemiBold/CormorantGaramond_600SemiBold.ttf')}); }
@font-face { font-family: Inter; src: url(${font('inter/500Medium/Inter_500Medium.ttf')}); }
* { margin: 0; box-sizing: border-box; }
body { background: #0B0A1A; color: #F2EEE6; font-family: Inter; overflow: hidden; }
.bg { position: absolute; inset: 0; background:
  radial-gradient(ellipse at 50% 18%, rgba(180,140,255,.30), transparent 55%),
  radial-gradient(ellipse at 50% 100%, rgba(217,181,106,.22), transparent 55%), #0B0A1A; }
.stars { position: absolute; inset: 0; background-image:
  radial-gradient(1.5px 1.5px at 10% 20%, #fff8 50%, transparent 51%), radial-gradient(1px 1px at 30% 70%, #fff6 50%, transparent 51%),
  radial-gradient(1.5px 1.5px at 80% 30%, #fff8 50%, transparent 51%), radial-gradient(1px 1px at 60% 85%, #fff6 50%, transparent 51%),
  radial-gradient(1px 1px at 90% 60%, #fff6 50%, transparent 51%), radial-gradient(1.5px 1.5px at 20% 90%, #fff7 50%, transparent 51%),
  radial-gradient(1px 1px at 45% 12%, #fff6 50%, transparent 51%), radial-gradient(1px 1px at 70% 50%, #fff5 50%, transparent 51%);
  background-size: 360px 360px; }
`;
const img = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [l, list] of Object.entries(caps)) {
    fs.mkdirSync(`${outDir}/${l}`, { recursive: true });
    for (let i = 0; i < 6; i++) {
      const [title, sub] = list[i];
      const shot = img(`${rawDir}/${l}-${i + 1}.png`);
      const card = i === 5;
      await page.setContent(`<html><head><style>${css}
        .t { position: absolute; top: 120px; left: 80px; right: 80px; text-align: center; }
        h1 { font-family: Corm; font-weight: 600; font-size: 88px; line-height: 1.05; color: #F2EEE6; }
        p { margin-top: 22px; font-size: 34px; line-height: 1.35; color: rgba(242,238,230,.75); }
        .dot { color: #D9B56A; font-size: 30px; display: block; margin-bottom: 18px; letter-spacing: 8px; }
        .phone { position: absolute; left: 50%; transform: translateX(-50%); top: 520px; width: ${card ? 720 : 820}px;
          border-radius: 56px; overflow: hidden; border: 3px solid rgba(217,181,106,.55);
          box-shadow: 0 40px 120px rgba(0,0,0,.6), 0 0 80px rgba(180,140,255,.25); }
        .phone img { display: block; width: 100%; }
      </style></head><body><div class="bg"></div><div class="stars"></div>
      <div class="t"><span class="dot">✦ ✦ ✦</span><h1>${title}</h1><p>${sub}</p></div>
      <div class="phone"><img src="${shot}"></div></body></html>`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${outDir}/${l}/${i + 1}.png` });
    }
  }
  // Gráfico de recursos 1024 × 500.
  await page.setViewportSize({ width: 1024, height: 500 });
  const icon = img(`${repo}/assets/images/icon.png`);
  for (const [l, code] of Object.entries(CODES)) {
    const app = JSON.parse(fs.readFileSync(`${repo}/src/i18n/locales/${code}.json`)).app;
    const shot = img(`${rawDir}/${l}-1.png`);
    await page.setContent(`<html><head><style>${css}
      .logo { position: absolute; left: 70px; top: 110px; width: 120px; height: 120px; border-radius: 28px; border: 2px solid rgba(217,181,106,.5); }
      h1 { position: absolute; left: 70px; top: 250px; width: 520px; font-family: Corm; font-size: 64px; line-height: 1.0; }
      p { position: absolute; left: 72px; top: 400px; width: 500px; font-size: 22px; line-height: 1.35; color: rgba(242,238,230,.75); }
      .phone { position: absolute; right: 70px; top: 40px; width: 300px; border-radius: 30px; overflow: hidden; transform: rotate(4deg);
        border: 2px solid rgba(217,181,106,.55); box-shadow: 0 30px 80px rgba(0,0,0,.6), 0 0 60px rgba(180,140,255,.3); }
      .phone img { display: block; width: 100%; }
    </style></head><body><div class="bg"></div><div class="stars"></div>
    <img class="logo" src="${icon}"><h1>${app.name}</h1><p>${app.tagline}</p>
    <div class="phone"><img src="${shot}"></div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${outDir}/${l}/feature-graphic.png` });
  }
  await b.close();
})();
