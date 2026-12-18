// Fige chaque aperçu autonome (apercu/version-*.html) en HTML statique pour l'import Figma (html_to_figma) :
// JavaScript déjà exécuté (statut à jeudi 19h40), media queries résolues pour la largeur choisie,
// unités vw/vh converties en px, repères « à confirmer » masqués.
// Usage : node outils/figer-pour-figma.js [dossier-de-sortie]   (Playwright requis)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const racine = path.resolve(__dirname, '..');
const sortie = path.resolve(process.argv[2] || path.join(racine, 'apercu', 'figma'));
fs.mkdirSync(sortie, { recursive: true });
const T = '2026-12-17T19:40:00+01:00';
const V = { soleil: 'version-a-soleil', compo: 'version-b-compo', borne: 'version-c-borne' };
(async () => {
  const b = await chromium.launch();
  for (const [site, fichier] of Object.entries(V)) {
    for (const [nom, w, h] of [['mobile', 390, 844], ['ordinateur', 1440, 900]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, timezoneId: 'Europe/Paris', locale: 'fr-FR', reducedMotion: 'reduce', hasTouch: w < 800, isMobile: w < 800 });
      const p = await ctx.newPage();
      await p.clock.install({ time: new Date(T) });
      await p.goto('file://' + racine + '/apercu/' + fichier + '.html');
      await p.clock.runFor(2000); await p.waitForTimeout(300);
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      // pas de défilement : les images sont intégrées, et la navigation garde son état initial
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
      const html = await p.evaluate(([vw, vh]) => {
        const conv = s => s.split(/(url\([^)]*\))/).map((x, k) => k % 2 ? x : x.replace(/(-?\d*\.?\d+)(vw|vh|svh|dvh|lvh)\b/g, (m, n, u) => (parseFloat(n) * (u === 'vw' ? vw : vh) / 100).toFixed(2) + 'px')).join('');
        const aplatir = css => { let o = '', i = 0;
          for (;;) { const k = css.indexOf('@media', i); if (k < 0) { o += css.slice(i); break; }
            o += css.slice(i, k); const ac = css.indexOf('{', k); const cond = css.slice(k + 6, ac).trim();
            let d = 1, j = ac + 1; while (d > 0) { const c = css[j]; if (c === '{') d++; else if (c === '}') d--; j++; }
            if (matchMedia(cond).matches) o += aplatir(css.slice(ac + 1, j - 1)); i = j; }
          return o; };
        let out = [...document.querySelectorAll('style')].map(s => conv(aplatir(s.textContent.replace(/\/\*[\s\S]*?\*\//g, '')))).join('\n');
        out += `html,body{width:${vw}px!important;max-width:${vw}px!important;margin:0!important;overflow:visible!important}
*,*::before,*::after{animation:none!important;transition:none!important}
.barre-bas,dialog:not([open]){display:none!important}
html .ac{display:none!important}\n`;
        const doc = document.documentElement.cloneNode(true);
        doc.querySelectorAll('script,style,link,noscript').forEach(n => n.remove());
        doc.querySelectorAll('[loading]').forEach(n => n.removeAttribute('loading'));
        doc.classList.add('propre');
        const st = document.createElement('style'); st.textContent = out;
        doc.querySelector('head').appendChild(st);
        return '<!DOCTYPE html>\n' + doc.outerHTML;
      }, [w, h]);
      const f = `${sortie}/${site}-${nom}.html`;
      fs.writeFileSync(f, html);
      // vérification : rendu du HTML figé, sans JS, dans un viewport large
      const c2 = await b.newContext({ viewport: { width: 1600, height: 1000 }, javaScriptEnabled: false });
      const p2 = await c2.newPage();
      await p2.goto('file://' + f);
      await p2.evaluate(() => document.fonts.ready); await p2.waitForTimeout(800);
      await (await p2.$('body')).screenshot({ path: `${sortie}/${site}-${nom}.png` });
      console.log(f, (html.length / 1024).toFixed(0) + ' Ko');
      await ctx.close(); await c2.close();
    }
  }
  await b.close();
})();
