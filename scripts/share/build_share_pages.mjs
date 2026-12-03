// ════════════════════════════════════════════════════════════════
//  Genera una página por link externo de Social: dist/s/<token>/index.html
//  (después de `vite build` y `vite build -c vite.share.config.js`).
//  Cada página = dist/share.html + un <script id="share-data"> con SOLO los
//  datos de ese link (src/share/sharePayload.js). Corre en cada deploy, así
//  que los links siempre muestran lo último cargado.
//  Uso: node scripts/share/build_share_pages.mjs
// ════════════════════════════════════════════════════════════════
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = path.join(ROOT, 'dist');
const TEMPLATE = path.join(DIST, 'share.html');
const MANIFEST = path.join(DIST, 'share-modules.json');

const template = fs.readFileSync(TEMPLATE, 'utf8');
const used = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
if (!template.includes('<!--SHARE_DATA-->')) throw new Error('share.html sin el marcador <!--SHARE_DATA-->');

// Vite en modo SSR para cargar el seed con los alias de siempre (@/…).
const vite = await createServer({ root: ROOT, configFile: path.join(ROOT, 'vite.config.js'), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { SOCIAL_SHARE_LINKS } = await vite.ssrLoadModule('/src/constants/shareLinks.js');
  const { moduleFor, embedFor } = await vite.ssrLoadModule('/src/share/sharePayload.js');
  const modules = {};
  for (const key of Object.keys(used)) modules[key] = await vite.ssrLoadModule(`/src/data/${key}.js`);

  const generatedAt = new Date().toISOString();
  const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  fs.rmSync(path.join(DIST, 's'), { recursive: true, force: true });
  for (const link of SOCIAL_SHARE_LINKS) {
    const data = {};
    for (const [key, names] of Object.entries(used)) {
      const full = moduleFor(key, modules[key], link);
      data[key] = Object.fromEntries(names.map((n) => [n, full[n]]));
    }
    const embed = embedFor(link, generatedAt);
    const title = `MarComms · Social Media · ${embed.share.accName}${embed.share.countryName ? ` · ${embed.share.countryName}` : ''}`;
    const tag = `<script id="share-data">window.__SHARE_DATA__=${json(data)};window.__REPORT_EMBED__=${json(embed)};</script>`;
    const html = template
      .replace('<!--SHARE_DATA-->', tag)
      .replace(/<title>[^<]*<\/title>/, `<title>${title.replace(/</g, '&lt;')}</title>`)
      .replace('<html lang="es">', `<html lang="${link.lang}">`);
    const dir = path.join(DIST, 's', link.token);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    console.log(`  /s/${link.token}/  ${link.account}${link.country ? '/' + link.country : ''}  ${link.lang}  ${embed.share.periods.length} períodos  ${(html.length / 1024).toFixed(0)} KB`);
  }
  // La plantilla y el manifiesto no se publican.
  fs.rmSync(TEMPLATE);
  fs.rmSync(MANIFEST);
  console.log(`Links externos de Social: ${SOCIAL_SHARE_LINKS.length} páginas en dist/s/`);
} finally {
  await vite.close();
}
