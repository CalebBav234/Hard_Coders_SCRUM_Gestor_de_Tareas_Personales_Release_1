const { chromium } = require(process.argv[2] + '/node_modules/playwright');
const E = process.argv[3];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5 });
  const shot = async (url, out, opts = {}) => { await p.goto(url); await p.waitForTimeout(800); await p.screenshot({ path: out, ...opts }); console.log(out); };
  const rep = 'file://' + E + '/playwright/report-html/index.html';
  await shot(rep, E + '/playwright/PW-01_resumen_reporte_html.png');
  for (const [q, n] of [['bdd', 'PW-02_proyecto_bdd'], ['s:failed', 'PW-03_fallidos'], ['e2e', 'PW-04_proyecto_e2e_legacy']]) {
    await shot(rep + '#?q=' + encodeURIComponent(q.startsWith('s:') ? q : 'p:' + q), E + '/playwright/' + n + '.png', { fullPage: true });
  }
  await shot('file://' + E + '/cobertura/jacoco/index.html', E + '/cobertura/COV-01_jacoco_index.png', { fullPage: true });
  await shot('file://' + E + '/cobertura/vitest/index.html', E + '/cobertura/COV-02_vitest_index.png', { fullPage: true });
  await b.close();
})();
