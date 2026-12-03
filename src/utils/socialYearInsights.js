// ════════════════════════════════════════════════════════════════
//  [LEGADO] Vista ESTÁNDAR del Resumen del Año — retirada del producto
//  (el reporte anual usa el formato ejecutivo, ver execReview.js).
//  Se conserva para poder restaurar la vista anterior (commit 2c2d10f).
// ════════════════════════════════════════════════════════════════
//  RESUMEN DEL AÑO — Social (LinkedIn).
//  Consolida la serie mensual de una cuenta y genera los agregados y
//  las lecturas (insights / diagnóstico / próximos pasos) del progreso
//  del año. SIN inventar datos: sólo usa los meses que tienen métricas.
// ════════════════════════════════════════════════════════════════

import { classifyESG, ESG_NAME } from '@/utils/esg';
import { tr, isPt, localeOf } from '@/utils/lang';

// Números de los textos: es-AR en español e inglés (como siempre lo hizo
// esta vista legada) y el locale propio en portugués.
const numOf = (lang) => (v) => Number(v || 0).toLocaleString(isPt(lang) ? localeOf(lang) : 'es-AR');
const pct1 = (v) => Number(v || 0).toFixed(1) + '%';
const sum = (arr, f) => arr.reduce((s, x) => s + (f(x) || 0), 0);

// Agregados del año a partir de la serie [{ id, label, short, mo }].
export function yearAggregates(series = []) {
  const months = series.filter((s) => s.mo);
  if (!months.length) return null;
  const first = months[0];
  const last = months[months.length - 1];
  const totalImp = sum(months, (m) => m.mo.imp);
  const totalClk = sum(months, (m) => m.mo.clk);
  const totalFol = sum(months, (m) => m.mo.fol);
  const totalVis = sum(months, (m) => m.mo.vis);
  // Total de publicaciones del período (solo si todos los meses traen el dato).
  const hasPosts = months.every((m) => m.mo.np != null);
  const totalPosts = hasPosts ? sum(months, (m) => m.mo.np) : null;
  // ER promedio ponderado por impresiones (representa mejor el año que un promedio simple).
  const avgER = totalImp ? sum(months, (m) => (m.mo.er || 0) * (m.mo.imp || 0)) / totalImp : 0;
  const bestByEr = months.reduce((a, b) => ((b.mo.er || 0) > (a.mo.er || 0) ? b : a), months[0]);
  const bestByImp = months.reduce((a, b) => ((b.mo.imp || 0) > (a.mo.imp || 0) ? b : a), months[0]);
  const allPosts = months.flatMap((m) => (m.mo.posts || []).map((p) => ({ ...p, month: m.short })));
  const topPosts = allPosts.sort((a, b) => (b.er || 0) - (a.er || 0)).slice(0, 5);
  const erDelta = last.mo.er - first.mo.er; // puntos porcentuales
  const erPct = first.mo.er ? (erDelta / first.mo.er) * 100 : 0;
  const impPct = first.mo.imp ? ((last.mo.imp - first.mo.imp) / first.mo.imp) * 100 : 0;
  return {
    monthsCount: months.length,
    first,
    last,
    totalImp,
    totalClk,
    totalFol,
    totalVis,
    totalPosts,
    avgER,
    bestByEr,
    bestByImp,
    topPosts,
    erDelta,
    erPct,
    impPct,
  };
}

// Datos para los charts de tendencia (incluye meses vacíos como null → hueco).
export function yearChartData(series = []) {
  return series.map((s) => ({
    name: s.short || s.label,
    Impresiones: s.mo ? s.mo.imp : null,
    Clics: s.mo ? s.mo.clk : null,
    ER: s.mo ? Number((s.mo.er || 0).toFixed(2)) : null,
    Seguidores: s.mo ? s.mo.fol : null,
  }));
}

// ── Insights del año (tarjetas tendencia + acción) · ES/EN/PT ──
export function genYearInsights(agg, lang = 'es') {
  if (!agg) return [];
  const L = tr(lang);
  const numEs = numOf(lang);
  const ins = [];

  if (agg.monthsCount >= 2) {
    const up = agg.erDelta >= 0;
    const f = agg.first.short;
    const l = agg.last.short;
    const er = `${up ? '+' : ''}${agg.erDelta.toFixed(1)} pts`;
    const erRange = `(${pct1(agg.first.mo.er)} → ${pct1(agg.last.mo.er)})`;
    ins.push({
      m: L(
        `Engagement Rate ${er} de ${f} a ${l} ${erRange}`,
        `Engagement Rate ${er} from ${f} to ${l} ${erRange}`,
        `Engagement Rate ${er} de ${f} a ${l} ${erRange}`,
      ),
      a: up
        ? L(
            'La relevancia del contenido crece en el año ➜ <strong>Consolidar la línea editorial que impulsó la mejora</strong> y documentarla como playbook para sostener la tendencia.',
            'Content relevance is growing through the year ➜ <strong>Consolidate the editorial line that drove the improvement</strong> and document it as a playbook to sustain the trend.',
            'A relevância do conteúdo cresce ao longo do ano ➜ <strong>Consolidar a linha editorial que impulsionou a melhoria</strong> e documentá-la como playbook para sustentar a tendência.',
          )
        : L(
            'La relevancia cayó respecto del arranque del año ➜ <strong>Revisar el mix de contenido</strong> y volver a los formatos que rindieron en los mejores meses.',
            'Relevance dropped versus the start of the year ➜ <strong>Review the content mix</strong> and return to the formats that performed in the best months.',
            'A relevância caiu em relação ao início do ano ➜ <strong>Revisar o mix de conteúdo</strong> e voltar aos formatos que renderam nos melhores meses.',
            'A relevância desceu face ao início do ano ➜ <strong>Rever o mix de conteúdos</strong> e voltar aos formatos que funcionaram nos melhores meses.',
          ),
    });
    const imp = `${agg.impPct >= 0 ? '+' : ''}${agg.impPct.toFixed(0)}%`;
    ins.push({
      m: L(
        `Alcance ${imp} comparando ${f} vs ${l}`,
        `Reach ${imp} comparing ${f} vs ${l}`,
        `Alcance ${imp} comparando ${f} vs ${l}`,
      ),
      a:
        agg.impPct >= 0
          ? L(
              'El alcance orgánico se expande ➜ <strong>Amplificar con pauta los meses de mayor tracción</strong> para acelerar el crecimiento de base.',
              'Organic reach is expanding ➜ <strong>Amplify the strongest months with paid boosts</strong> to accelerate audience growth.',
              'O alcance orgânico está se expandindo ➜ <strong>Amplificar com mídia paga os meses de maior tração</strong> para acelerar o crescimento da base.',
              'O alcance orgânico está a expandir-se ➜ <strong>Amplificar com publicidade paga os meses de maior tração</strong> para acelerar o crescimento da base.',
            )
          : L(
              'El alcance se contrajo ➜ <strong>Recuperar frecuencia y horarios de publicación</strong> de los meses de mejor desempeño.',
              'Reach contracted ➜ <strong>Recover the posting frequency and time slots</strong> of the best-performing months.',
              'O alcance se contraiu ➜ <strong>Recuperar a frequência e os horários de publicação</strong> dos meses de melhor desempenho.',
              'O alcance contraiu-se ➜ <strong>Recuperar a frequência e os horários de publicação</strong> dos meses com melhor desempenho.',
            ),
    });
  }

  const b = agg.bestByEr.short;
  ins.push({
    m: L(
      `Mejor mes por engagement: ${b} (${pct1(agg.bestByEr.mo.er)})`,
      `Best month by engagement: ${b} (${pct1(agg.bestByEr.mo.er)})`,
      `Melhor mês por engagement: ${b} (${pct1(agg.bestByEr.mo.er)})`,
    ),
    a: L(
      `Ese mes marca el techo del año ➜ <strong>Auditar qué se publicó en ${b}</strong> (temas, formatos, cadencia) y replicarlo en el próximo trimestre.`,
      `That month sets the year's ceiling ➜ <strong>Audit what was published in ${b}</strong> (topics, formats, cadence) and replicate it next quarter.`,
      `Esse mês marca o teto do ano ➜ <strong>Auditar o que foi publicado em ${b}</strong> (temas, formatos, cadência) e replicá-lo no próximo trimestre.`,
    ),
  });

  ins.push({
    m: L(
      `+${numEs(agg.totalFol)} seguidores y ${numEs(agg.totalImp)} impresiones acumuladas en el año`,
      `+${numEs(agg.totalFol)} followers and ${numEs(agg.totalImp)} impressions accumulated this year`,
      `+${numEs(agg.totalFol)} seguidores e ${numEs(agg.totalImp)} impressões acumuladas no ano`,
    ),
    a: L(
      'Base y alcance en crecimiento ➜ <strong>Activar campañas de seguidores por vertical</strong> para convertir el alcance en audiencia propia segmentada.',
      'Audience and reach are growing ➜ <strong>Run follower campaigns per vertical</strong> to turn reach into a segmented owned audience.',
      'Base e alcance em crescimento ➜ <strong>Ativar campanhas de seguidores por vertical</strong> para converter o alcance em audiência própria segmentada.',
    ),
  });

  return ins;
}

// ── Diagnóstico del año (Lectura de Performance) · ES/EN/PT ──
export function genYearConclusions(agg, lang = 'es') {
  if (!agg) return [];
  const L = tr(lang);
  const numEs = numOf(lang);
  const out = [];
  const one = agg.monthsCount === 1;
  out.push({
    label: L('Alcance acumulado', 'Accumulated reach', 'Alcance acumulado'),
    text: L(
      `En el año la cuenta acumuló <strong>${numEs(agg.totalImp)} impresiones</strong> y <strong>${numEs(agg.totalClk)} clics</strong> a lo largo de ${agg.monthsCount} ${one ? 'mes con datos' : 'meses con datos'}.`,
      `Over the year the page accumulated <strong>${numEs(agg.totalImp)} impressions</strong> and <strong>${numEs(agg.totalClk)} clicks</strong> across ${agg.monthsCount} ${one ? 'month with data' : 'months with data'}.`,
      `No ano, a conta acumulou <strong>${numEs(agg.totalImp)} impressões</strong> e <strong>${numEs(agg.totalClk)} cliques</strong> ao longo de ${agg.monthsCount} ${one ? 'mês com dados' : 'meses com dados'}.`,
    ),
  });
  out.push({
    label: L('Evolución del engagement', 'Engagement evolution', 'Evolução do engagement'),
    text:
      agg.monthsCount >= 2
        ? L(
            `El ER pasó de <strong>${pct1(agg.first.mo.er)}</strong> (${agg.first.short}) a <strong>${pct1(agg.last.mo.er)}</strong> (${agg.last.short}), con un promedio ponderado de <strong>${pct1(agg.avgER)}</strong>.`,
            `ER went from <strong>${pct1(agg.first.mo.er)}</strong> (${agg.first.short}) to <strong>${pct1(agg.last.mo.er)}</strong> (${agg.last.short}), with a weighted average of <strong>${pct1(agg.avgER)}</strong>.`,
            `O ER passou de <strong>${pct1(agg.first.mo.er)}</strong> (${agg.first.short}) para <strong>${pct1(agg.last.mo.er)}</strong> (${agg.last.short}), com uma média ponderada de <strong>${pct1(agg.avgER)}</strong>.`,
          )
        : L(
            `ER promedio ponderado de <strong>${pct1(agg.avgER)}</strong> (aún con un solo mes cargado; sumar más meses para leer la tendencia).`,
            `Weighted average ER of <strong>${pct1(agg.avgER)}</strong> (only one month loaded; add more months to read the trend).`,
            `ER médio ponderado de <strong>${pct1(agg.avgER)}</strong> (ainda com um único mês carregado; adicionar mais meses para ler a tendência).`,
            `ER médio ponderado de <strong>${pct1(agg.avgER)}</strong> (ainda com um único mês carregado; acrescentar mais meses para ler a tendência).`,
          ),
  });
  out.push({
    label: L('Mes destacado', 'Standout month', 'Mês em destaque'),
    text: L(
      `El pico de engagement fue en <strong>${agg.bestByEr.short}</strong> (${pct1(agg.bestByEr.mo.er)}); el de mayor alcance, <strong>${agg.bestByImp.short}</strong> (${numEs(agg.bestByImp.mo.imp)} impresiones).`,
      `Engagement peaked in <strong>${agg.bestByEr.short}</strong> (${pct1(agg.bestByEr.mo.er)}); the highest reach came in <strong>${agg.bestByImp.short}</strong> (${numEs(agg.bestByImp.mo.imp)} impressions).`,
      `O pico de engagement foi em <strong>${agg.bestByEr.short}</strong> (${pct1(agg.bestByEr.mo.er)}); o de maior alcance, <strong>${agg.bestByImp.short}</strong> (${numEs(agg.bestByImp.mo.imp)} impressões).`,
    ),
  });
  out.push({
    label: L('Audiencia', 'Audience', 'Audiência'),
    text: L(
      `<strong>+${numEs(agg.totalFol)} seguidores</strong> netos y ${numEs(agg.totalVis)} visitas al perfil sumadas en el período.`,
      `<strong>+${numEs(agg.totalFol)} net followers</strong> and ${numEs(agg.totalVis)} page visits added over the period.`,
      `<strong>+${numEs(agg.totalFol)} seguidores</strong> líquidos e ${numEs(agg.totalVis)} visitas ao perfil somadas no período.`,
      `<strong>+${numEs(agg.totalFol)} seguidores</strong> líquidos e ${numEs(agg.totalVis)} visitas ao perfil acumuladas no período.`,
    ),
  });
  return out;
}

// Nombre del pilar (en español, como lo devuelve ESG_NAME) en cada idioma.
const PILLAR_BY_LANG = {
  en: { Ambiental: 'Environmental', Social: 'Social', Gobernanza: 'Governance', General: 'General' },
  'pt-BR': { Ambiental: 'Ambiental', Social: 'Social', Gobernanza: 'Governança', General: 'Geral' },
  'pt-PT': { Ambiental: 'Ambiental', Social: 'Social', Gobernanza: 'Governação', General: 'Geral' },
};

// ── Próximos pasos del año · ES/EN/PT ──
export function genYearNextSteps(agg, lang = 'es') {
  if (!agg) return [];
  const L = tr(lang);
  const steps = [];
  const pEs = agg.topPosts[0] ? ESG_NAME[agg.topPosts[0].p || classifyESG(agg.topPosts[0].t)] || 'General' : null;
  if (pEs) {
    const p = PILLAR_BY_LANG[lang]?.[pEs] || pEs;
    steps.push(
      L(
        `<strong>Escalar el formato ganador del año</strong>: el contenido de pilar ${p} lideró el engagement. Definir un calendario que garantice al menos 2 piezas mensuales de ese eje.`,
        `<strong>Scale the year's winning format</strong>: ${p} pillar content led engagement. Set a calendar guaranteeing at least 2 monthly pieces on that axis.`,
        `<strong>Escalar o formato vencedor do ano</strong>: o conteúdo do pilar ${p} liderou o engagement. Definir um calendário que garanta pelo menos 2 peças mensais desse eixo.`,
      ),
    );
  }
  steps.push(
    agg.monthsCount >= 2 && agg.erDelta >= 0
      ? L(
          `<strong>Sostener la curva ascendente</strong>: mantener la cadencia y los temas de los meses de mejor ER, y sumar pauta en los picos para acelerar.`,
          `<strong>Sustain the upward curve</strong>: keep the cadence and topics of the best-ER months, and add paid boosts on the peaks to accelerate.`,
          `<strong>Sustentar a curva ascendente</strong>: manter a cadência e os temas dos meses de melhor ER, e adicionar mídia paga nos picos para acelerar.`,
          `<strong>Sustentar a curva ascendente</strong>: manter a cadência e os temas dos meses com melhor ER, e acrescentar publicidade paga nos picos para acelerar.`,
        )
      : L(
          `<strong>Estabilizar el engagement</strong>: retomar los formatos de los mejores meses y reducir el contenido informativo genérico.`,
          `<strong>Stabilize engagement</strong>: return to the formats of the best months and reduce generic informational content.`,
          `<strong>Estabilizar o engagement</strong>: retomar os formatos dos melhores meses e reduzir o conteúdo informativo genérico.`,
        ),
  );
  steps.push(
    L(
      `<strong>Convertir alcance en audiencia</strong>: activar campañas de seguidores segmentadas por vertical para capitalizar las impresiones del año.`,
      `<strong>Turn reach into audience</strong>: run follower campaigns segmented per vertical to capitalize on the year's impressions.`,
      `<strong>Converter alcance em audiência</strong>: ativar campanhas de seguidores segmentadas por vertical para capitalizar as impressões do ano.`,
    ),
  );
  steps.push(
    L(
      `<strong>Cerrar el año con un balance comparativo</strong>: consolidar los KPIs mes a mes en este resumen y fijar metas de ER y seguidores para el próximo período.`,
      `<strong>Close the year with a comparative balance</strong>: consolidate month-by-month KPIs in this review and set ER and follower targets for the next period.`,
      `<strong>Fechar o ano com um balanço comparativo</strong>: consolidar os KPIs mês a mês neste resumo e definir metas de ER e seguidores para o próximo período.`,
      `<strong>Encerrar o ano com um balanço comparativo</strong>: consolidar os KPIs mês a mês neste resumo e definir metas de ER e seguidores para o próximo período.`,
    ),
  );
  return steps;
}
