// Εικόνες διαφήμισης Chronos (Ελλάδα, Κύπρος): μία συνολική με 10 οθόνες και 9 κάρτες, μία οθόνη η καθεμία.
// Τρέξιμο: node _tools/ad_chronos.js  →  _social/images/ad-chronos/ (1620×2025, αναλογία 4:5, κάτω από το όριο των 2048 του Facebook)
// Χωρίς τις οθόνες «Συνδρομές» (λογότυπα τρίτων) και «Φάρμακα» (δείχνει κυρίως προειδοποιήσεις).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..'), out = path.join(root, '_social/images/ad-chronos');
const shots = [
  ['01-home', 'Όλη η μέρα σου<br>με μια ματιά'],
  ['06-quickadd', 'Γράψε<br>όπως μιλάς'],
  ['02-week', 'Η εβδομάδα σου,<br>με τον καιρό'],
  ['07-weather', 'Καιρός<br>ώρα με την ώρα'],
  ['08-countdown', 'Αντίστροφη μέτρηση<br>για ό,τι περιμένεις', 'Αντίστροφη<br>μέτρηση'],
  ['10-tracking', 'Όλα όσα πρέπει<br>να θυμάσαι'],
  ['13-car', 'Service, ΚΤΕΟ<br>και ασφάλεια'],
  ['14-pharmacies', 'Εφημερεύοντα<br>φαρμακεία κοντά σου', 'Εφημερεύοντα<br>φαρμακεία'],
  ['15-onthisday', 'Γιορτές και<br>«Σαν σήμερα»'],
  ['04-year', 'Όλο το έτος<br>σε μία οθόνη'],
];
const phone = (s, w) => `<div class="p" style="width:${w}px;border-radius:${w * .145}px;padding:${w * .022}px"><img style="border-radius:${w * .125}px" src="file://${root}/assets/screens/chronos/iphone/el/chronos-iphone-${s}.webp"></div>`;
const page = body => `<meta charset="utf-8"><link rel="stylesheet" href="file://${root}/assets/fonts.css"><style>
@font-face{font-family:N;src:url(file://${root}/assets/fonts/noto-sans-greek.woff2);font-weight:400 700;unicode-range:U+370-3FF}
@font-face{font-family:N;src:url(file://${root}/assets/fonts/noto-sans-latin.woff2);font-weight:400 700;unicode-range:U+0-2FF,U+2000-206F}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;font-family:N;color:#14204a;text-align:center;background:linear-gradient(#fff,#cfdafa)}
.p{background:#0b0d14;box-shadow:0 12px 30px #14204a40}.p img{display:block;width:100%}
.h{display:flex;align-items:center;justify-content:center;gap:22px;padding-top:72px}.h img{width:128px;border-radius:29px;box-shadow:0 6px 18px #14204a30}.h b{font-size:76px;line-height:1.1}.h span{display:block;font-size:32px;text-align:left}
.g{display:grid;grid-template-columns:repeat(5,196px);justify-content:center;gap:44px 12px;margin-top:58px}.g h3{font-size:20px;line-height:1.25;height:60px}
.c h1{font-size:62px;line-height:1.16;padding:42px 0 34px}.c .p{margin:auto}</style>${body}`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1.5 });
  const tmp = path.join(out, '_tmp.html');
  const snap = async (html, name) => {
    fs.writeFileSync(tmp, page(html));
    await p.goto('file://' + tmp, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 92 });
  };
  await snap(`<div class="h"><img src="file://${root}/assets/icons/chronos.png"><div style="text-align:left"><b>Chronos</b><span>Όλη η καθημερινότητα σε ένα ημερολόγιο</span></div></div>
    <div class="g">${shots.map(([s, t, short]) => `<div><h3>${short || t}</h3>${phone(s, 196)}</div>`).join('')}</div>`, '00-all');
  for (const [i, [s, t]] of shots.slice(0, 9).entries())
    await snap(`<div class="c"><h1>${t}</h1>${phone(s, 508)}</div>`, `0${i + 1}-${s.slice(3)}`);
  fs.unlinkSync(tmp);
  await b.close();
})();
