const { chromium } = require('playwright-core');
const [,, outDir] = process.argv;
const LANGS = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr', de: 'de', it: 'it' };
const NAMES = { pt: 'Maria Clara Souza', en: 'Emma Rose Carter', es: 'Lucía Fernández Ruiz', fr: 'Camille Laurent Dubois', de: 'Lena Sophie Becker', it: 'Giulia Bianchi Romano' };
const SCREENS = [['1', '/'], ['2', '/today/card'], ['3', '/map'], ['4', '/reading/synthesis'], ['5', '/reading/astrology'], ['6', '/share?template=day']];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  for (const [l, code] of Object.entries(LANGS)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 720 }, deviceScaleFactor: 3 });
    const p = await ctx.newPage();
    await p.goto('http://localhost:8090/inteligencia-transcendental/');
    await p.evaluate(([code, name]) => {
      const d = new Date();
      localStorage.clear();
      localStorage.setItem('profile.v1', JSON.stringify({ fullName: name, birthDate: '1990-07-14', birthTime: '08:30', place: { name: 'São Paulo', state: 'SP', countryCode: 'BR', lat: -23.55, lon: -46.63, timezone: 'America/Sao_Paulo' }, birthUtc: '1990-07-14T11:30:00.000Z', utcOffsetMinutes: -180, createdAt: '2026-01-01T00:00:00Z' }));
      localStorage.setItem('settings.language', code);
      localStorage.setItem('prefs.v1', JSON.stringify({ houseSystem: 'placidus', reversals: true, notifications: true, notifyHour: 8, notifyMinute: 30, revealedDay: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }));
      localStorage.setItem('streak.v1', JSON.stringify({ last: null, count: 12, best: 21, days: [] }));
    }, [code, NAMES[l]]);
    for (const [n, route] of SCREENS) {
      await p.goto('http://localhost:8090/inteligencia-transcendental' + route, { waitUntil: 'networkidle' });
      await p.waitForTimeout(3000);
      await p.screenshot({ path: `${outDir}/${l}-${n}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
