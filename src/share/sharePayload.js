// ════════════════════════════════════════════════════════════════
//  DATOS DE CADA LINK EXTERNO (se arma en el build, en Node).
//  Cada página /s/<token>/ lleva SOLO los datos de su vista: la cuenta
//  (vista general) o el país (vista por país). El bundle del link no trae el
//  seed: cada módulo de src/data/ se reemplaza por uno que lee de
//  window.__SHARE_DATA__ (vite.share.config.js). Acá se arma ese contenido:
//  los módulos de Social filtrados al link y el resto vacíos (mismo tipo).
//  Así un cliente no puede ver datos de otra cuenta ni de otra marca.
// ════════════════════════════════════════════════════════════════
import * as social from '@/services/socialService';
import { MO } from '@/data/socialSeed';
import { brandOf } from '@/constants/brand';

// Segmentaciones por país: módulo → cuenta y nombres de sus exports.
const SEG = {
  socialLatam: { account: 'cul', countries: 'LATAM_COUNTRIES', db: 'LATAM_DB' },
  socialNorthAm: { account: 'cuna', countries: 'NA_COUNTRIES', db: 'NA_DB' },
  socialPsIberia: { account: 'pia', countries: 'PIA_COUNTRIES', db: 'PIA_DB' },
};

// Valor vacío del mismo tipo (para los módulos que el link no necesita).
export function emptyLike(v, where) {
  if (Array.isArray(v)) return [];
  if (v === null || v === undefined) return null;
  if (typeof v === 'function') throw new Error(`${where}: una función no puede viajar en los datos del link`);
  if (typeof v === 'object') return {};
  if (typeof v === 'string') return '';
  if (typeof v === 'number') return 0;
  if (typeof v === 'boolean') return false;
  return null;
}

// Cuenta de Social sin lo interno: insights escritos a mano (`ai`) y el
// benchmark de competidores (`comp`, no se muestra). En un link por país,
// de la cuenta solo viaja el nombre: el reporte es el del país.
function accountFor(acc, link) {
  if (link.country) return { name: acc.name, sen: [], job: [], mo: {} };
  const mo = Object.fromEntries(
    Object.entries(acc.mo ?? {}).map(([k, m]) => {
      if (!m || typeof m !== 'object') return [k, m];
      const { comp: _comp, ...rest } = m;
      return [k, rest];
    }),
  );
  const { ai: _ai, ...rest } = acc;
  return { ...rest, mo };
}

// Contenido de un módulo de datos para el link (`ns`: el módulo real).
export function moduleFor(key, ns, link) {
  const out = {};
  for (const [name, v] of Object.entries(ns)) out[name] = emptyLike(v, `${key}.${name}`);
  if (key === 'socialSeed') {
    out.ML = ns.ML;
    out.MO = ns.MO;
    out.DB = { [link.account]: accountFor(ns.DB[link.account], link) };
  }
  const seg = SEG[key];
  if (seg && seg.account === link.account && link.country) {
    out[seg.countries] = ns[seg.countries].filter((c) => c.id === link.country);
    out[seg.db] = Object.fromEntries(
      Object.entries(ns[seg.db]).map(([m, byCountry]) => {
        const row = {};
        if (byCountry?.[link.country]) row[link.country] = byCountry[link.country];
        if (byCountry?._tot) row._tot = byCountry._tot; // base de cálculo del mes (la nota del país la usa)
        return [m, row];
      }),
    );
  }
  return out;
}

// Períodos con datos de la vista, para el filtro: meses (más reciente
// primero), trimestres y el resumen anual. Nunca la comparativa.
export function periodsFor(link) {
  const { account, country } = link;
  const hasCountry = (p) => {
    const d = social.getSegCountry(account, country, p);
    return Boolean(d && (d.np > 0 || d.vis > 0));
  };
  const has = (p) => (country ? hasCountry(p) : social.hasDataFor(account, p));
  const months = [...MO].reverse().filter(has);
  const quarters = [...social.QUARTERS].reverse().map((q) => q.id).filter(has);
  // El resumen anual de un país se arma con sus publicaciones: sin ninguna
  // en el año, no se ofrece (la vista diría «Sin información suficiente»).
  const yearOk = country
    ? MO.some((m) => (social.getSegCountry(account, country, m)?.np ?? 0) > 0)
    : social.hasYearData(account);
  const year = yearOk ? ['year-2026'] : [];
  return [...months, ...quarters, ...year];
}

// Lo que la página del link deja en window.__REPORT_EMBED__ (además de los datos).
export function embedFor(link, generatedAt) {
  const acc = social.listAccounts().find((a) => a.id === link.account);
  const seg = social.getSegConfig(link.account);
  const countryName = link.country ? (seg?.countries.find((c) => c.id === link.country)?.name ?? link.country) : null;
  const periods = periodsFor(link);
  const brand = brandOf(link.account, acc?.name ?? '');
  return {
    pilar: 'social',
    audience: 'external',
    lang: link.lang,
    brand,
    share: {
      token: link.token,
      account: link.account,
      country: link.country ?? null,
      countryName,
      accName: acc?.name ?? link.account,
      ptVariant: link.ptVariant,
      brand,
      periods,
      defaultPeriod: periods.find((p) => /^m\d\d$/.test(p)) ?? periods[0] ?? null,
      generatedAt,
    },
  };
}
