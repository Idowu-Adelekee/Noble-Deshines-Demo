/**
 * Builds a 1200x630 social preview card (Open Graph / X) for every page.
 *
 *   npm run build && npm run og
 *
 * Reads each built page in dist/, takes its card data from
 * <meta name="nd:card" content='{"label","title","image"}'>, renders a branded
 * card in a headless browser and saves it to public/og/<slug>.jpg and
 * dist/og/<slug>.jpg (the slug matches og:image in BaseLayout).
 * Needs playwright-core and Microsoft Edge or Chrome installed.
 */
const fs = require('fs');
const path = require('path');

let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require(path.join(require('os').homedir(), 'node_modules', 'playwright-core'))); }

const root = path.resolve(__dirname, '..');
// with the Node adapter the static pages live in dist/client
const dist = fs.existsSync(path.join(root, 'dist', 'client')) ? path.join(root, 'dist', 'client') : path.join(root, 'dist');
const outs = [path.join(root, 'public', 'og'), path.join(dist, 'og')];
outs.forEach((d) => fs.mkdirSync(d, { recursive: true }));

// images are inlined as data URIs (a page built from a string cannot read file:// URLs)
const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const dataUri = (rel) => {
  const p = path.join(dist, rel.replace(/^\//, ''));
  return `data:${mime[path.extname(p).toLowerCase()] || 'image/png'};base64,${fs.readFileSync(p).toString('base64')}`;
};
const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function pages(dir, base = '') {
  const list = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory() && !['_astro', 'images', 'icons', 'og'].includes(f.name)) list.push(...pages(path.join(dir, f.name), `${base}/${f.name}`));
    else if (f.name === 'index.html' || f.name === '404.html') list.push({ file: path.join(dir, f.name), route: f.name === '404.html' ? '/404/' : `${base}/` });
  }
  return list;
}

const card = ({ label, title, image }) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600&family=Sora:wght@400;600&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;overflow:hidden;background:#050020;color:#fff;font-family:Manrope,sans-serif;position:relative}
  .glow{position:absolute;right:-120px;top:-160px;width:820px;height:820px;border-radius:50%;background:radial-gradient(circle,rgba(248,43,251,.32),transparent 62%)}
  .glow2{position:absolute;left:-200px;bottom:-320px;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,rgba(255,157,0,.14),transparent 65%)}
  .left{position:absolute;left:64px;top:56px;bottom:56px;width:600px;display:flex;flex-direction:column;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:14px;font-family:Sora;font-weight:600;font-size:24px;letter-spacing:-.03em}
  .brand img{width:46px;height:46px;border-radius:50%}
  .brand b{color:#F82BFB;font-weight:600}
  .label{display:inline-block;padding:9px 16px;border-radius:100px;background:rgba(248,43,251,.16);color:#F3C9F5;font-weight:600;font-size:17px;letter-spacing:.08em;text-transform:uppercase}
  h1{margin-top:22px;font-family:Sora;font-weight:400;font-size:${title.length > 48 ? 46 : title.length > 28 ? 56 : 66}px;line-height:1.08;letter-spacing:-.045em;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
  .foot{display:flex;gap:28px;font-size:18px;color:rgba(255,255,255,.62);font-weight:500}
  .foot span:first-child{color:#fff}
  .pic{position:absolute;right:56px;top:56px;width:430px;height:518px;border-radius:32px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.08)}
  .pic img{width:100%;height:100%;object-fit:cover}
</style></head><body>
<div class="glow"></div><div class="glow2"></div>
<div class="left">
  <div class="brand"><img src="${dataUri('/icons/logo-mark.png')}"><span>Noble <b>Deshines</b></span></div>
  <div><span class="label">${esc(label)}</span><h1>${esc(title)}</h1></div>
  <div class="foot"><span>nobledeshines.com</span><span>Branding · Web design · Marketing</span></div>
</div>
<div class="pic"><img src="${dataUri(image)}"></div>
</body></html>`;

(async () => {
  const browser = await chromium.launch({ channel: process.env.OG_BROWSER || 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  let n = 0;
  for (const { file, route } of pages(dist)) {
    const html = fs.readFileSync(file, 'utf8');
    const m = html.match(/<meta name="nd:card" content="([^"]*)"/);
    if (!m) continue;
    const data = JSON.parse(unescape(m[1]));
    const slug = route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '-');
    await page.setContent(card(data), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const buf = await page.screenshot({ type: 'jpeg', quality: 86 });
    outs.forEach((d) => fs.writeFileSync(path.join(d, `${slug}.jpg`), buf));
    n++;
  }
  await browser.close();
  console.log(`og-images: ${n} cards written to public/og and dist/og`);
})();
