// ════════════════════════════════════════════════════════════════
//  DESCARGA DESDE EL LINK EXTERNO
//  El archivo es la misma página del link, autocontenida y offline: JS y
//  CSS del deploy vigente + los datos de ESE link (nada de otras cuentas;
//  el bundle del link no trae el seed: ver vite.share.config.js) + logos
//  como data URI. Abre en el idioma y el período que se estaban viendo, y
//  el filtro de período y la botonera de idioma siguen andando.
// ════════════════════════════════════════════════════════════════
import { BRAND_LOGOS, MARCOMMS_LOGO } from '@/constants/brand';

const safeForScript = (s) => s.replace(/<\/script>/gi, '<\\/script>');
const looksLikeHtml = (s) => /^\s*</.test(s || '');

async function fetchText(url) {
  try {
    return await (await fetch(url, { cache: 'no-store' })).text();
  } catch {
    return '';
  }
}

async function dataUri(url) {
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = () => res(null);
      fr.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

// Devuelve 'ok' | 'stale' (deploy nuevo: hay que recargar) | 'error'.
export async function downloadShare({ lang, period, brand, filename, title }) {
  // Página fresca del link: datos y bundle del deploy vigente, coherentes entre sí.
  const page = await fetchText(window.location.pathname);
  const jsSrc = page.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/i)?.[1];
  const cssHrefs = [...page.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]*\/assets\/[^"]+\.css)"/gi)].map((m) => m[1]);
  const dataTag = page.match(/<script id="share-data">[\s\S]*?<\/script>/i)?.[0];
  if (!jsSrc || !dataTag) return 'error';
  const js = await fetchText(jsSrc);
  if (!js || looksLikeHtml(js)) return 'stale';
  let css = '';
  for (const href of cssHrefs) {
    const c = await fetchText(href);
    if (c && !looksLikeHtml(c)) css += c + '\n';
  }
  const [logo, mcLogo, favicon] = await Promise.all([
    brand && BRAND_LOGOS[brand] ? dataUri(BRAND_LOGOS[brand].src) : null,
    dataUri(MARCOMMS_LOGO.full),
    dataUri(MARCOMMS_LOGO.icon),
  ]);
  const extra = JSON.stringify({ lang, period, logoSrc: logo, marcommsLogoSrc: mcLogo }).replace(/</g, '\\u003c');
  const doc = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
<title>${title}</title>
${favicon ? `<link rel="icon" type="image/png" href="${favicon}" />` : ''}
<link href="https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,400&display=swap" rel="stylesheet" />
<style>${css}</style>
${dataTag}
<script>(function(){var x=${extra};var e=window.__REPORT_EMBED__;e.lang=x.lang;e.logoSrc=x.logoSrc;e.marcommsLogoSrc=x.marcommsLogoSrc;e.share.offline=true;e.share.defaultPeriod=x.period;})();</script>
</head>
<body>
<div id="root"></div>
<script type="module">${safeForScript(js)}</script>
</body>
</html>`;
  const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Se libera después: revocarlo en el acto puede perder el nombre del archivo.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'ok';
}
