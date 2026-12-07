const { chromium } = require('playwright-core');
const fs = require('fs');
const [,, outDir, repo] = process.argv;
const LANGS = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr', de: 'de', it: 'it' };
const NAMES = { pt: 'Maria Clara Souza', en: 'Emma Rose Carter', es: 'Lucía Fernández Ruiz', fr: 'Camille Laurent Dubois', de: 'Lena Sophie Becker', it: 'Giulia Bianchi Romano' };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  for (const [l, code] of Object.entries(LANGS)) {
    const kicker = JSON.parse(fs.readFileSync(`${repo}/src/i18n/locales/${code}.json`)).share.myCard;
    const ctx = await b.newContext({ viewport: { width: 390, height: 1100 }, deviceScaleFactor: 3 });
    const p = await ctx.newPage();
    await p.goto('http://localhost:8090/inteligencia-transcendental/');
    await p.evaluate(([code, name]) => {
      localStorage.clear();
      localStorage.setItem('profile.v1', JSON.stringify({ fullName: name, birthDate: '1990-07-14', birthTime: '08:30', place: { name: 'São Paulo', state: 'SP', countryCode: 'BR', lat: -23.55, lon: -46.63, timezone: 'America/Sao_Paulo' }, birthUtc: '1990-07-14T11:30:00.000Z', utcOffsetMinutes: -180, createdAt: '2026-01-01T00:00:00Z' }));
      localStorage.setItem('settings.language', code);
    }, [code, NAMES[l]]);
    await p.goto('http://localhost:8090/inteligencia-transcendental/share?template=card', { waitUntil: 'networkidle' });
    await p.waitForTimeout(3000);
    const box = await p.getByText(kicker, { exact: true }).boundingBox();
    const s = 0.95;
    await p.screenshot({ path: `${outDir}/${l}-6.png`, clip: { x: 195 - 180 * s, y: box.y - 52 * s, width: 360 * s, height: 640 * s } });
    await ctx.close();
  }
  await b.close();
})();
