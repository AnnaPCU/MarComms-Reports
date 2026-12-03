// ════════════════════════════════════════════════════════════════
//  IDIOMAS DEL REPORTE
//  · 'es' (base) y 'en': todos los pilares.
//  · 'pt-BR' y 'pt-PT': por ahora solo Social Media (pedido del 3/12/2026,
//    para los links externos de Brasil y Portugal). Dos variantes a pedido
//    del equipo: cada país en la suya (ej. «usuário» / «utilizador»).
//  Patrón para textos sueltos (generadores de insights, notas):
//      const L = tr(lang);
//      L('Texto', 'Text', 'Texto BR', 'Texto PT')
//  Si falta la variante pt-PT cae en pt-BR; si falta pt-BR, en español.
// ════════════════════════════════════════════════════════════════

export const LANGS = ['es', 'en', 'pt-BR', 'pt-PT'];

export const isEn = (lang) => lang === 'en';
export const isPt = (lang) => lang === 'pt-BR' || lang === 'pt-PT';

// Locale de Intl para números y fechas.
export const LOCALE = { es: 'es-AR', en: 'en-US', 'pt-BR': 'pt-BR', 'pt-PT': 'pt-PT' };
export const localeOf = (lang) => LOCALE[lang] ?? LOCALE.es;

// Idioma válido o el de respaldo.
export const normLang = (lang, supported = LANGS, fallback = 'es') => (supported.includes(lang) ? lang : fallback);

// Elige el texto del idioma: tr(lang)(es, en, ptBR, ptPT).
export function tr(lang) {
  return (es, en, br, pt) => {
    if (lang === 'en') return en ?? es;
    if (lang === 'pt-BR') return br ?? es;
    if (lang === 'pt-PT') return pt ?? br ?? es;
    return es;
  };
}

// Diccionario por idioma con respaldo: dict[lang] → pt-PT cae en pt-BR → es.
export function dictOf(dict, lang) {
  return dict[lang] ?? (lang === 'pt-PT' ? dict['pt-BR'] : null) ?? dict.es;
}

// Botonera de idioma.
export const LANG_LABEL = { es: 'ES', en: 'EN', 'pt-BR': 'PT', 'pt-PT': 'PT' };

// ── Países en portugués: nombre y artículo («do Brasil», «na Argentina»,
//    «nos Estados Unidos»; Portugal sin artículo). Para textos de Social.
export const COUNTRY_PT = {
  Argentina: 'Argentina',
  Brasil: 'Brasil',
  Chile: 'Chile',
  'Perú': 'Peru',
  'México': 'México',
  Ecuador: 'Equador',
  USA: 'Estados Unidos',
  'Estados Unidos': 'Estados Unidos',
  'Canadá': 'Canadá',
  'España': 'Espanha',
  Portugal: 'Portugal',
};
const PT_ARTICLE = {
  Argentina: 'a', Brasil: 'o', Chile: 'o', Peru: 'o', 'México': 'o', Equador: 'o',
  'Estados Unidos': 'os', 'Canadá': 'o', Espanha: 'a', Portugal: '',
};
// Nombre del país en portugués (desde el nombre en español del seed).
export const countryPt = (name) => COUNTRY_PT[name] ?? name;
// «do Brasil» / «da Argentina» / «dos Estados Unidos» / «de Portugal».
export function ptDe(ptName) {
  const a = PT_ARTICLE[ptName];
  return a ? `d${a} ${ptName}` : `de ${ptName}`;
}
// «no Brasil» / «na Argentina» / «nos Estados Unidos» / «em Portugal».
export function ptEm(ptName) {
  const a = PT_ARTICLE[ptName];
  return a ? `n${a} ${ptName}` : `em ${ptName}`;
}
// «ao Brasil» / «à Argentina» / «aos Estados Unidos» / «a Portugal».
export function ptA(ptName) {
  const a = PT_ARTICLE[ptName];
  return { o: `ao ${ptName}`, a: `à ${ptName}`, os: `aos ${ptName}`, as: `às ${ptName}` }[a] ?? `a ${ptName}`;
}
