// ════════════════════════════════════════════════════════════════
//  TIPOS DE CAMBIO — para descargar los reportes mensuales de Paid Media
//  en otra moneda (ARS / USD / EUR). La app siempre muestra la moneda
//  original del export (cómo factura Google Ads); la conversión es SOLO
//  una opción del descargable, como importe aproximado de referencia
//  (docs/DECISIONES.md §19).
//
//  Criterio, al CIERRE del último día hábil del mes del reporte:
//  · USD: dólar oficial Banco de la Nación Argentina, billete VENDEDOR
//    (ARS por 1 USD), validado en 2+ fuentes.
//  · usdPerEur: cambio oficial euro/dólar del Banco Central Europeo de ese
//    día (resolución del Banco de España en el BOE).
//  · EUR (ARS por 1 EUR) = USD × usdPerEur. El euro billete del BNA no se
//    publica de forma consistente en fuentes verificables, así que el euro se
//    calcula con el dólar BNA y el euro/dólar oficial del BCE.
//  Se cargan al procesar las métricas del mes (metricas/paid-media/README.md).
//  Si el euro/dólar del BCE no se puede verificar en 2 fuentes, se carga
//  `usdPerEur: null, eurPending: true`: el mes se publica y la descarga en
//  EUR queda deshabilitada hasta completarlo (nunca se estima).
//
//  Campañas fuera del flujo mensual (en paralelo `par-…` y de Meta
//  `geo-…`/`meta-…`): mismo criterio, con la clave del período de la
//  campaña y la fecha de CIERRE DE LA CAMPAÑA (último día hábil del vuelo).
// ════════════════════════════════════════════════════════════════

export const FX_RATES = {
  // 27/02: Ámbito (cierre BNA) · Rava · Diario de Cuyo · BCE BOE-A-2026-4777
  m02: { date: '2026-02-27', USD: 1420, usdPerEur: 1.1805 },
  // 31/03: Rava · Diario Río Negro · Dólar Histórico · BCE BOE-A-2026-7431
  m03: { date: '2026-03-31', USD: 1405, usdPerEur: 1.1498 },
  // 30/04: Rava · Río Negro · Perfil · indicadores.ar (Ámbito, Infobae y
  // La Nación dan 1.410) · BCE BOE-A-2026-9519
  m04: { date: '2026-04-30', USD: 1405, usdPerEur: 1.1702 },
  // 29/05: La Nación (cierre BNA) · Rava · Dólar Histórico · BCE BOE-A-2026-11690
  m05: { date: '2026-05-29', USD: 1430, usdPerEur: 1.1644 },
  // 30/06: Rava · Dólar Histórico · BCE BOE-A-2026-14328
  m06: { date: '2026-06-30', USD: 1500, usdPerEur: 1.1394 },
  // 31/07: Ámbito (cierre BNA) · Rava · Qpasó · La Nación · BCE BOE-A-2026-16840
  m07: { date: '2026-07-31', USD: 1510, usdPerEur: 1.1485 },
  // 31/08: Rava (cierre) · La Nación (BNA, 17 h) · BCE BOE-A-2026-18423
  m08: { date: '2026-08-31', USD: 1530, usdPerEur: 1.1596 },
  // 30/09: Ámbito (cierre) · Rava · Estudio de la Mano · BCE BOE-A-2026-20464
  m09: { date: '2026-09-30', USD: 1540, usdPerEur: 1.1355 },
  // 30/10: Río Negro · Ámbito (cierre) · El Cronista · La Nación · MinutoYa
  // (BNA 1.510 / 1.560) · BCE BOE-A-2026-22881 + tipos de referencia del BCE
  // (api.frankfurter.dev): 1,1172. El euro quedó pendiente al cargar octubre
  // (17/11) y se completó el 25/11 al poder verificarlo en las 2 fuentes.
  m10: { date: '2026-10-30', USD: 1560, usdPerEur: 1.1172 },
  // 30/11: Canal 26 · Minuto Ya · El Litoral (cierre BNA 1.580 / 1.630) ·
  // BCE tipos de referencia (data-api.ecb.europa.eu + api.frankfurter.dev): 1,0894
  m11: { date: '2026-11-30', USD: 1630, usdPerEur: 1.0894 },

  // ── Campañas (cierre de la campaña) ──
  // Aapresid (Meta, 03–07/08): Cronista (cierre BNA) · La Nación · Río Negro ·
  // BCE BOE-A-2026-17373
  'geo-aapresid-2026': { date: '2026-08-07', USD: 1520, usdPerEur: 1.1535 },
  // IFPA (Google + Meta, 01–23/10): Río Negro (cierre BNA) · Ámbito · Cronista ·
  // BCE tipos de referencia del 23/10 (la resolución del BOE no estaba
  // publicada todavía al cargarlo, 26/10/2026)
  'par-ifpa-202610': { date: '2026-10-23', USD: 1550, usdPerEur: 1.1193 },
  // TecnoManí (Google 20/11 + Meta 24–27/11): Ámbito (cierre BNA 1.575 / 1.625) ·
  // Minuto Ya · Canal 26 · BCE tipos de referencia del 27/11
  // (data-api.ecb.europa.eu + api.frankfurter.dev): 1,0957
  'par-tecnomani-202611': { date: '2026-11-27', USD: 1625, usdPerEur: 1.0957 },
};
