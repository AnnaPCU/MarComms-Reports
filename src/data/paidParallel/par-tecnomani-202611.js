// ════════════════════════════════════════════════════════════════
//  SEED — Paid Media · campaña en paralelo (Google Ads + Meta Ads) · TecnoManí · Nov 2026
//  GENERADO con scripts/paid/build_parallel.py desde
//  metricas/paid-media/TECNOMANI-2026-11/. No editar a mano: corregir
//  el export (o campaña.json) y volver a correr.
//  La vista general suma solo lo comparable (docs/DECISIONES.md §22).
// ════════════════════════════════════════════════════════════════

export default {
  period: {
    id: 'par-tecnomani-202611',
    label: 'TecnoManí · Nov 2026',
    labelEn: 'TecnoManí · Nov 2026',
    start: '2026-11-24',
    end: '2026-11-27',
    platforms: [
      'google',
      'meta',
    ],
  },
  accounts: {
    psar: {
      google: {
        mo: {
          channel: 'Google Ads Search',
          objetivo: 'Generación de leads',
          totals: {
            impressions: 935,
            clicks: 92,
            ctr: 9.84,
            cpc: 974.57,
            cost: 89660.07,
            conversions: 0,
            convRate: 0,
            costPerConv: 0,
            currency: 'ARS',
          },
          campaigns: [
            {
              name: 'Evento TecnoManí',
              impressions: 935,
              clicks: 92,
              ctr: 9.84,
              cpc: 974.57,
              cost: 89660.07,
              conversions: 0,
              convRate: 0,
              costPerConv: 0,
            },
          ],
        },
        detail: {
          groups: [
            {
              camp: 'Evento TecnoManí',
              name: 'Organizadores',
              weeks: [
                { w: '2026-11-23', imp: 89, clk: 8, cost: 8899.88, conv: 0, is: 55.24, lr: 36.19 },
              ],
              kws: [
                { k: 'camara del mani', imp: 9, clk: 1, cost: 1016.96, conv: 0 },
                { k: 'fundacion mani argentino', imp: 11, clk: 0, cost: 0, conv: 0 },
                { k: 'camara argentina del mani', imp: 8, clk: 0, cost: 0, conv: 0 },
              ],
              nKws: 3,
              terms: [
                {
                  t: 'noticia sobre el mani',
                  match: 'Concordancia de frase (ligera variación)',
                  imp: 3,
                  clk: 1,
                  cost: 1016.96,
                  conv: 0,
                },
                { t: 'fundacion mani argentino', match: 'Concordancia exacta', imp: 11, clk: 0, cost: 0, conv: 0 },
                { t: 'camara argentina del mani', match: 'Concordancia exacta', imp: 5, clk: 0, cost: 0, conv: 0 },
                { t: 'camara del mani', match: 'Concordancia exacta', imp: 3, clk: 0, cost: 0, conv: 0 },
                { t: 'camara de mani', match: 'Concordancia exacta (ligera variación)', imp: 2, clk: 0, cost: 0, conv: 0 },
                {
                  t: 'circuito productivo del mani en argentina',
                  match: 'Concordancia de frase (ligera variación)',
                  imp: 2,
                  clk: 0,
                  cost: 0,
                  conv: 0,
                },
                {
                  t: 'camara argentina de mani',
                  match: 'Concordancia exacta (ligera variación)',
                  imp: 1,
                  clk: 0,
                  cost: 0,
                  conv: 0,
                },
                { t: 'mani camara', match: 'Concordancia de frase (ligera variación)', imp: 1, clk: 0, cost: 0, conv: 0 },
              ],
              nTerms: 8,
            },
            {
              camp: 'Evento TecnoManí',
              name: 'Sede Espacio Muñiz',
              weeks: [
                { w: '2026-11-16', imp: 32, clk: 2, cost: 3290.61, conv: 0, is: 90.48, lr: 9.52 },
                { w: '2026-11-23', imp: 106, clk: 6, cost: 7375.79, conv: 0, is: 95.24, lr: 1.59 },
              ],
              kws: [
                { k: 'espacio muñiz', imp: 69, clk: 6, cost: 8046.58, conv: 0 },
                { k: 'espacio muñiz rio cuarto', imp: 45, clk: 1, cost: 891.63, conv: 0 },
              ],
              nKws: 2,
              terms: [
                { t: 'espacio muñiz', match: 'Concordancia exacta', imp: 67, clk: 6, cost: 8046.58, conv: 0 },
                { t: 'espacio muñiz rio cuarto', match: 'Concordancia exacta', imp: 45, clk: 1, cost: 891.63, conv: 0 },
                { t: 'fotos de espacio muñiz', match: 'Concordancia de frase', imp: 2, clk: 0, cost: 0, conv: 0 },
              ],
              nTerms: 3,
            },
            {
              camp: 'Evento TecnoManí',
              name: 'TecnoManí 2026',
              weeks: [
                { w: '2026-11-16', imp: 14, clk: 1, cost: 1869.83, conv: 0, is: 100, lr: 0 },
                { w: '2026-11-23', imp: 694, clk: 75, cost: 68223.96, conv: 0, is: 95.62, lr: 3.19 },
              ],
              kws: [
                { k: 'tecnomani', imp: 233, clk: 19, cost: 8701.66, conv: 0 },
                { k: 'tecnomani 2026', imp: 152, clk: 15, cost: 18509.57, conv: 0 },
                { k: 'tecno mani', imp: 73, clk: 10, cost: 11039.54, conv: 0 },
              ],
              nKws: 3,
              terms: [
                { t: 'tecnomani', match: 'Concordancia exacta', imp: 224, clk: 18, cost: 6722.08, conv: 0 },
                { t: 'tecnomani 2026', match: 'Concordancia exacta', imp: 152, clk: 15, cost: 18509.57, conv: 0 },
                { t: 'tecno mani', match: 'Concordancia exacta', imp: 71, clk: 10, cost: 11039.54, conv: 0 },
                { t: 'tecno mani rio cuarto', match: 'Concordancia de frase', imp: 9, clk: 1, cost: 1979.58, conv: 0 },
                { t: 'tecno mani rio cuarto', match: 'Concordancia de frase', imp: 2, clk: 0, cost: 0, conv: 0 },
              ],
              nTerms: 5,
            },
          ],
        },
        weeks: [
          '2026-11-16',
          '2026-11-23',
        ],
        range: 'November 1, 2026 - November 30, 2026',
      },
      meta: {
        currency: 'USD',
        event: 'TecnoManí 2026',
        campaigns: [
          {
            id: 'geo',
            kind: 'whatsapp',
            name: 'PS - ARG - Tecnomani - Campaña GEO',
            label: { es: 'GEO · WhatsApp', en: 'GEO · WhatsApp' },
            budget: null,
            results: { value: 12 },
            days: [
              { d: '2026-11-24', spend: 1.08, imp: 456, reach: 337, freq: 1.35, lc: 2, ulc: 2, out: 1 },
              { d: '2026-11-25', spend: 8.26, imp: 1778, reach: 990, freq: 1.8, lc: 19, ulc: 18, out: 18 },
              { d: '2026-11-26', spend: 37.56, imp: 8010, reach: 3957, freq: 2.02, lc: 40, ulc: 39, out: 32 },
              { d: '2026-11-27', spend: 3.84, imp: 660, reach: 486, freq: 1.36, lc: 6, ulc: 6, out: 3 },
            ],
            periodReach: { reach: 4626, freq: 2.36 },
            platforms: [
              { p: 'Audience Network', reach: 429, imp: 1461, spend: 7.1, lc: 29, results: 7 },
              { p: 'Facebook', reach: 1408, imp: 2711, spend: 15.47, lc: 13, results: 2 },
              { p: 'Instagram', reach: 3079, imp: 6732, spend: 28.17, lc: 25, results: 3 },
            ],
            gender: [
              { g: 'male', reach: 2738, imp: 6669, spend: 33.28, lc: 40, results: 9 },
              { g: 'female', reach: 1845, imp: 4147, spend: 16.64, lc: 26, results: 3 },
              { g: 'unknown', reach: 28, imp: 88, spend: 0.82, lc: 1, results: 0 },
            ],
            age: [
              { a: '25-34', reach: 1284, imp: 2992, spend: 6.41, lc: 17, results: 1 },
              { a: '35-44', reach: 1103, imp: 2607, spend: 11.9, lc: 12, results: 2 },
              { a: '45-54', reach: 982, imp: 2589, spend: 14.8, lc: 10, results: 2 },
              { a: '55-64', reach: 585, imp: 1495, spend: 7.71, lc: 11, results: 3 },
              { a: '65+', reach: 563, imp: 1221, spend: 9.92, lc: 17, results: 4 },
            ],
            ads: [
              { name: 'Anuncio 1 - imagen - tecnomani', spend: 6.37, imp: 1553, lc: 16, out: 13, dest: 'whatsapp', reach: 783 },
              {
                name: 'Anuncio 2 - imagen - tecnomani',
                spend: 32.44,
                imp: 5968,
                lc: 50,
                out: 40,
                dest: 'whatsapp',
                reach: 2848,
              },
              { name: 'Anuncio 3 - Video - tecnomani', spend: 3.5, imp: 1108, lc: 0, out: 0, dest: 'whatsapp', reach: 724 },
              { name: 'Anuncio 4 - Video - tecnomani', spend: 8.43, imp: 2275, lc: 1, out: 1, dest: 'whatsapp', reach: 1426 },
            ],
          },
        ],
      },
    },
  },
};
