// ════════════════════════════════════════════════════════════════
//  BUILD DE LOS LINKS EXTERNOS DE SOCIAL (/s/<token>/)
//  Segundo build, después del de la app: genera share.html + un único JS
//  (assets/share-*.js, sin división en chunks para poder embeberlo en la
//  descarga). Este bundle NO lleva el seed: cada módulo de src/data/ se
//  reemplaza por uno que lee sus exports de window.__SHARE_DATA__, que cada
//  página del link trae con SOLO sus datos (scripts/share/build_share_pages.mjs).
//  Tampoco lleva la lista de tokens (src/constants/shareLinks.js).
// ════════════════════════════════════════════════════════════════
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const DATA_DIR = path.join(ROOT, 'src', 'data') + path.sep;
const SHARE_LINKS = path.join(ROOT, 'src', 'constants', 'shareLinks.js');
const MANIFEST = path.join(ROOT, 'dist', 'share-modules.json');

// Nombres exportados por un módulo de datos (export const / let / default).
function exportNames(file) {
  const src = fs.readFileSync(file, 'utf8');
  const names = [...src.matchAll(/^export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  if (/^export\s+default\b/m.test(src)) names.push('default');
  const fns = [...src.matchAll(/^export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  if (/^export\s*[{*]/m.test(src)) throw new Error(`${file}: re-exports no soportados en el link externo`);
  return { names, fns };
}

function shareDataStubs() {
  const used = {};
  return {
    name: 'share-data-stubs',
    enforce: 'pre',
    load(id) {
      const file = id.split('?')[0];
      if (file === SHARE_LINKS) {
        return "export const SOCIAL_SHARE_LINKS = [];\nexport const findShareLink = () => null;\nexport const sharePath = (t) => `/s/${t}/`;\n";
      }
      if (!file.startsWith(DATA_DIR) || !file.endsWith('.js')) return null;
      const key = path.relative(DATA_DIR, file).replace(/\\/g, '/').replace(/\.js$/, '');
      const { names, fns } = exportNames(file);
      // Una función de un módulo de datos no puede viajar como JSON: si el
      // link la necesitara, el build corta acá.
      fns.forEach((f) => {
        throw new Error(`El link externo importa la función ${f} de src/data/${key}.js`);
      });
      used[key] = names;
      const lines = [`const M = (globalThis.__SHARE_DATA__ && globalThis.__SHARE_DATA__[${JSON.stringify(key)}]) || {};`];
      for (const n of names) {
        lines.push(n === 'default' ? 'export default M.default;' : `export const ${n} = M[${JSON.stringify(n)}];`);
      }
      return lines.join('\n') + '\n';
    },
    writeBundle() {
      fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
      fs.writeFileSync(MANIFEST, JSON.stringify(used, null, 2));
    },
  };
}

export default defineConfig({
  plugins: [shareDataStubs(), react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: path.join(ROOT, 'share.html'),
      output: {
        inlineDynamicImports: true,
        entryFileNames: 'assets/share-[hash].js',
        assetFileNames: 'assets/share-[hash][extname]',
      },
    },
  },
});
