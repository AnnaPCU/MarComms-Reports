// ════════════════════════════════════════════════════════════════
//  GENERADOR DE INSIGHTS MENSUALES — portado del dashboard original.
//  Produce las tarjetas "tendencia + acción recomendada" a partir de los
//  datos reales del mes (y del mes anterior, si existe).
//  Cada generador recibe lang ('es' | 'en' | 'pt-BR' | 'pt-PT').
//  Los textos en portugués usan «mês anterior», «do mês», «no mês»,
//  «no próximo mês» y «mês a mês» tal cual: periodWording.js los reescribe
//  para los trimestres.
// ════════════════════════════════════════════════════════════════

import { classifyESG, ESG_NAME, ESG_NAME_EN } from '@/utils/esg';
import { tr, isPt, localeOf, ptDe } from '@/utils/lang';

// Nombres de pilar ESG en portugués (cada variante con su término).
const ESG_NAME_PT = {
  'pt-BR': { E: 'Ambiental', S: 'Social', G: 'Governança', X: 'Geral' },
  'pt-PT': { E: 'Ambiental', S: 'Social', G: 'Governação', X: 'Geral' },
};

// «para o Brasil» / «para a Argentina» / «para os Estados Unidos» / «para Portugal».
// countryName ya llega traducido al idioma del reporte.
function ptPara(ptName) {
  const de = ptDe(ptName);
  return de.startsWith('de ') ? `para ${ptName}` : `para ${de.slice(1)}`;
}

const esgName = (p, lang) =>
  (lang === 'en' ? ESG_NAME_EN[p] : isPt(lang) ? ESG_NAME_PT[lang][p] : ESG_NAME[p]) || p;

export function genMonthlyInsights(mo, prev, lang = 'es') {
  const ins = [];
  if (!mo) return ins;
  const L = tr(lang);

  if (prev && prev.er != null && prev.imp != null) {
    const de = ((mo.er - prev.er) / prev.er) * 100;
    ins.push({
      m:
        de > 0
          ? L(
              `Engagement Rate +${de.toFixed(0)}% vs mes anterior`,
              `Engagement Rate +${de.toFixed(0)}% vs previous month`,
              `Engagement Rate +${de.toFixed(0)}% vs mês anterior`,
            )
          : L(
              `Engagement Rate ${de.toFixed(0)}% vs mes anterior — alerta`,
              `Engagement Rate ${de.toFixed(0)}% vs previous month — alert`,
              `Engagement Rate ${de.toFixed(0)}% vs mês anterior — alerta`,
            ),
      a:
        de > 0
          ? L(
              'La audiencia responde mejor al contenido actual ➜ <strong>Identificar posts con mayor ER y replicar su formato</strong>, incrementando frecuencia en ese pilar ESG.',
              'The audience responds better to the current content ➜ <strong>Identify the posts with the highest ER and replicate their format</strong>, increasing frequency in that ESG pillar.',
              'A audiência responde melhor ao conteúdo atual ➜ <strong>Identificar as publicações com maior ER e replicar seu formato</strong>, aumentando a frequência nesse pilar ESG.',
              'A audiência responde melhor ao conteúdo atual ➜ <strong>Identificar as publicações com maior ER e replicar o seu formato</strong>, aumentando a frequência nesse pilar ESG.',
            )
          : L(
              'El mix de contenido necesita ajuste ➜ <strong>Reducir posts informativos genéricos</strong> e incrementar contenido técnico o de eventos con datos concretos.',
              'The content mix needs adjustment ➜ <strong>Reduce generic informational posts</strong> and increase technical or event content with concrete data.',
              'O mix de conteúdo precisa de ajuste ➜ <strong>Reduzir publicações informativas genéricas</strong> e aumentar o conteúdo técnico ou de eventos com dados concretos.',
              'O mix de conteúdos precisa de ajuste ➜ <strong>Reduzir publicações informativas genéricas</strong> e aumentar o conteúdo técnico ou de eventos com dados concretos.',
            ),
    });
    const di = ((mo.imp - prev.imp) / prev.imp) * 100;
    const diTxt = `${di > 0 ? '+' : ''}${di.toFixed(0)}%`;
    ins.push({
      m: L(`Impresiones ${diTxt} vs mes anterior`, `Impressions ${diTxt} vs previous month`, `Impressões ${diTxt} vs mês anterior`),
      a:
        di > 0
          ? L(
              'Alcance orgánico en crecimiento ➜ <strong>Capitalizar con al menos 1 post patrocinado</strong> para amplificar el contenido top del mes a segmentos aún no alcanzados.',
              'Organic reach is growing ➜ <strong>Capitalize with at least 1 sponsored post</strong> to amplify the month\'s top content to segments not yet reached.',
              'Alcance orgânico em crescimento ➜ <strong>Capitalizar com pelo menos 1 publicação patrocinada</strong> para amplificar o conteúdo top do mês para segmentos ainda não alcançados.',
              'Alcance orgânico em crescimento ➜ <strong>Capitalizar com pelo menos 1 publicação patrocinada</strong> para amplificar o conteúdo de topo do mês junto de segmentos ainda não alcançados.',
            )
          : L(
              'Alcance orgánico bajó ➜ <strong>Revisar horario y frecuencia de publicación</strong> y considerar boost pagado en los posts de mejor rendimiento.',
              'Organic reach dropped ➜ <strong>Review posting time and frequency</strong> and consider a paid boost on the best-performing posts.',
              'O alcance orgânico caiu ➜ <strong>Revisar horário e frequência de publicação</strong> e considerar impulsionamento pago nas publicações de melhor desempenho.',
              'O alcance orgânico desceu ➜ <strong>Rever o horário e a frequência de publicação</strong> e considerar um impulsionamento pago nas publicações com melhor desempenho.',
            ),
    });
  }

  if (mo.posts && mo.posts.length) {
    const tp = mo.posts.reduce((a, b) => (a.er > b.er ? a : b), mo.posts[0]);
    const p = esgName(tp.p || classifyESG(tp.t), lang);
    const er = Number(tp.er).toFixed(1);
    ins.push({
      m: L(
        `Post con mayor ER del mes: pilar ${p} — ${er}%`,
        `Post with the highest ER of the month: ${p} pillar — ${er}%`,
        `Publicação com maior ER do mês: pilar ${p} — ${er}%`,
      ),
      a: L(
        `Este formato supera el promedio ➜ <strong>Producir 2 posts adicionales de pilar ${p}</strong> el próximo mes añadiendo un CTA a recurso descargable o landing page.`,
        `This format beats the average ➜ <strong>Produce 2 additional ${p}-pillar posts</strong> next month, adding a CTA to a downloadable resource or landing page.`,
        `Este formato supera a média ➜ <strong>Produzir 2 publicações adicionais do pilar ${p}</strong> no próximo mês, adicionando um CTA para material para download ou landing page.`,
        `Este formato supera a média ➜ <strong>Produzir 2 publicações adicionais do pilar ${p}</strong> no próximo mês, acrescentando um CTA para um recurso descarregável ou landing page.`,
      ),
    });
  }

  ins.push({
    m: L(
      `+${mo.fol} seguidores nuevos · ${mo.vis} visitas únicas al perfil`,
      `+${mo.fol} new followers · ${mo.vis} unique profile visits`,
      `+${mo.fol} novos seguidores · ${mo.vis} visitas únicas ao perfil`,
    ),
    a:
      mo.fol < 30
        ? L(
            'Crecimiento lento ➜ <strong>Activar campaña de seguidores patrocinados</strong> con targeting por cargo (ESG Manager, Director de Calidad) y sector.',
            'Slow growth ➜ <strong>Activate a sponsored followers campaign</strong> targeting by job title (ESG Manager, Quality Director) and sector.',
            'Crescimento lento ➜ <strong>Ativar campanha patrocinada de seguidores</strong> com segmentação por cargo (ESG Manager, Diretor de Qualidade) e setor.',
            'Crescimento lento ➜ <strong>Ativar uma campanha patrocinada de seguidores</strong> com segmentação por cargo (ESG Manager, Diretor de Qualidade) e setor.',
          )
        : L(
            'Crecimiento saludable ➜ <strong>Publicar contenido de bienvenida</strong> con servicios clave y próximos webinars para nutrir a nuevos seguidores.',
            'Healthy growth ➜ <strong>Publish welcome content</strong> with key services and upcoming webinars to nurture new followers.',
            'Crescimento saudável ➜ <strong>Publicar conteúdo de boas-vindas</strong> com serviços-chave e próximos webinars para nutrir os novos seguidores.',
          ),
  });

  return ins;
}

const num = (v, lang) => Number(v || 0).toLocaleString(localeOf(lang));
const pct1 = (v) => Number(v || 0).toFixed(1) + '%';

// ── Insights del reporte POR PAÍS (CU Latinoamérica, CU North America) ──
// Todo computado de datos reales: participación del país en el mes,
// tendencia vs mes anterior y mejor post del país.
export function genCountryInsights(d, prev, tot, countryName, lang = 'es') {
  if (!d || !d.np) return [];
  const ins = [];
  const L = tr(lang);
  const c = countryName;
  const cDe = ptDe(c); // «do Brasil»
  const cPara = ptPara(c); // «para o Brasil»

  if (tot?.imp) {
    const shareN = (d.imp / tot.imp) * 100;
    const share = shareN.toFixed(0);
    ins.push({
      m: L(
        `${c} concentró el ${share}% de las impresiones del contenido del mes (${d.np} de ${tot.np} publicaciones)`,
        `${c} accounted for ${share}% of the month's content impressions (${d.np} of ${tot.np} posts)`,
        `O conteúdo ${cDe} concentrou ${share}% das impressões do mês (${d.np} de ${tot.np} publicações)`,
      ),
      a:
        shareN >= 30
          ? L(
              `El país es un motor de alcance de la cuenta ➜ <strong>Sostener la frecuencia de publicación para ${c}</strong> y sumar CTA a la landing local en los posts top.`,
              `The country is a reach driver for the account ➜ <strong>Sustain the posting frequency for ${c}</strong> and add a CTA to the local landing page in the top posts.`,
              `O país é um motor de alcance da conta ➜ <strong>Manter a frequência de publicação ${cPara}</strong> e adicionar um CTA para a landing page local nas publicações top.`,
              `O país é um motor de alcance da conta ➜ <strong>Manter a frequência de publicação ${cPara}</strong> e acrescentar um CTA para a landing page local nas publicações de topo.`,
            )
          : L(
              `Hay espacio para crecer en participación ➜ <strong>Aumentar la cadencia de posts etiquetados para ${c}</strong>, priorizando los formatos que ya funcionan en la cuenta.`,
              `There is room to grow in share ➜ <strong>Increase the cadence of posts tagged for ${c}</strong>, prioritizing formats already working for the account.`,
              `Há espaço para crescer em participação ➜ <strong>Aumentar a cadência de publicações marcadas ${cPara}</strong>, priorizando os formatos que já funcionam na conta.`,
              `Há margem para crescer em participação ➜ <strong>Aumentar a cadência de publicações etiquetadas ${cPara}</strong>, dando prioridade aos formatos que já funcionam na conta.`,
            ),
    });
  }

  if (prev?.imp) {
    const di = ((d.imp - prev.imp) / prev.imp) * 100;
    const diTxt = `${di > 0 ? '+' : ''}${di.toFixed(0)}%`;
    ins.push({
      m: L(
        `Impresiones del contenido de ${c}: ${diTxt} vs mes anterior`,
        `Impressions of ${c}'s content: ${diTxt} vs previous month`,
        `Impressões do conteúdo ${cDe}: ${diTxt} vs mês anterior`,
      ),
      a:
        di > 0
          ? L(
              'El interés local está en crecimiento ➜ <strong>Capitalizar con contenido de servicios específicos del país</strong> mientras la tendencia acompaña.',
              'Local interest is growing ➜ <strong>Capitalize with content on country-specific services</strong> while the trend holds.',
              'O interesse local está crescendo ➜ <strong>Capitalizar com conteúdo sobre serviços específicos do país</strong> enquanto a tendência se mantém.',
              'O interesse local está a crescer ➜ <strong>Capitalizar com conteúdo sobre serviços específicos do país</strong> enquanto a tendência se mantém.',
            )
          : L(
              'El alcance local bajó ➜ <strong>Revisar mix y horarios de los posts del país</strong> y replicar el formato del mejor post del mes.',
              "Local reach dropped ➜ <strong>Review the country's post mix and timing</strong> and replicate the format of the month's best post.",
              'O alcance local caiu ➜ <strong>Revisar o mix e os horários das publicações do país</strong> e replicar o formato da melhor publicação do mês.',
              'O alcance local desceu ➜ <strong>Rever o mix e os horários das publicações do país</strong> e replicar o formato da melhor publicação do mês.',
            ),
    });
  }

  const tp = topPost(d);
  if (tp) {
    const p = esgName(classifyESG(tp.t), lang);
    ins.push({
      m: L(
        `Mejor post de ${c}: pilar ${p} — ER ${pct1(tp.er)}`,
        `Best post from ${c}: ${p} pillar — ER ${pct1(tp.er)}`,
        `Melhor publicação ${cDe}: pilar ${p} — ER ${pct1(tp.er)}`,
      ),
      a: L(
        `Ese formato marca el estándar local ➜ <strong>Producir 2 piezas más del mismo eje para ${c}</strong> el próximo mes.`,
        `That format sets the local standard ➜ <strong>Produce 2 more pieces on the same axis for ${c}</strong> next month.`,
        `Esse formato define o padrão local ➜ <strong>Produzir mais 2 peças do mesmo eixo ${cPara}</strong> no próximo mês.`,
      ),
    });
  }

  return ins;
}

function topPost(mo) {
  if (!mo?.posts?.length) return null;
  return mo.posts.reduce((a, b) => ((b.er || 0) > (a.er || 0) ? b : a), mo.posts[0]);
}

// ── Insights del Resumen del Año POR PAÍS ──
// agg viene de CountryYearView (acumulados del año del país);
// series es la serie mensual completa. Todo computado, nada inventado.
export function genCountryYearInsights(agg, series, countryName, lang = 'es') {
  if (!agg?.withData?.length) return [];
  const ins = [];
  const L = tr(lang);
  const c = countryName;
  const cDe = ptDe(c); // «do Brasil»
  const cPara = ptPara(c); // «para o Brasil»

  const totImp = series.reduce((a, s) => a + (s.tot?.imp || 0), 0);
  if (totImp) {
    const share = (agg.imp / totImp) * 100;
    const nm = agg.withData.length;
    const one = nm === 1;
    ins.push({
      m: L(
        `${c} concentró el ${share.toFixed(0)}% de las impresiones del contenido del año (${agg.np} publicaciones en ${nm} ${one ? 'mes' : 'meses'})`,
        `${c} accounted for ${share.toFixed(0)}% of the year's content impressions (${agg.np} posts across ${nm} ${one ? 'month' : 'months'})`,
        `O conteúdo ${cDe} concentrou ${share.toFixed(0)}% das impressões do ano (${agg.np} publicações em ${nm} ${one ? 'mês' : 'meses'})`,
      ),
      a:
        share >= 30
          ? L(
              `El país es un motor de alcance de la cuenta ➜ <strong>Sostener la cadencia de contenido para ${c}</strong> y sumar CTA a la landing local en los posts top.`,
              `The country is a reach driver for the account ➜ <strong>Sustain the content cadence for ${c}</strong> and add a CTA to the local landing page in the top posts.`,
              `O país é um motor de alcance da conta ➜ <strong>Manter a cadência de conteúdo ${cPara}</strong> e adicionar um CTA para a landing page local nas publicações top.`,
              `O país é um motor de alcance da conta ➜ <strong>Manter a cadência de conteúdos ${cPara}</strong> e acrescentar um CTA para a landing page local nas publicações de topo.`,
            )
          : L(
              `Hay espacio para crecer en participación ➜ <strong>Aumentar la cadencia de posts etiquetados para ${c}</strong>, priorizando los formatos que ya funcionan.`,
              `There is room to grow in share ➜ <strong>Increase the cadence of posts tagged for ${c}</strong>, prioritizing formats that already work.`,
              `Há espaço para crescer em participação ➜ <strong>Aumentar a cadência de publicações marcadas ${cPara}</strong>, priorizando os formatos que já funcionam.`,
              `Há margem para crescer em participação ➜ <strong>Aumentar a cadência de publicações etiquetadas ${cPara}</strong>, dando prioridade aos formatos que já funcionam.`,
            ),
    });
  }

  const best = agg.withData.reduce((a, s) => (s.d.imp > a.d.imp ? s : a), agg.withData[0]);
  const bOne = best.d.np === 1;
  ins.push({
    m: L(
      `Mejor mes de ${c}: ${best.short} — ${num(best.d.imp, lang)} impresiones con ${best.d.np} ${bOne ? 'publicación' : 'publicaciones'}`,
      `${c}'s best month: ${best.short} — ${num(best.d.imp, lang)} impressions with ${best.d.np} ${bOne ? 'post' : 'posts'}`,
      `Melhor mês ${cDe}: ${best.short} — ${num(best.d.imp, lang)} impressões com ${best.d.np} ${bOne ? 'publicação' : 'publicações'}`,
    ),
    a: L(
      `Revisar qué se publicó ese mes ➜ <strong>Replicar los formatos y temas de ${best.short}</strong> en la planificación de los próximos meses.`,
      `Review what was published that month ➜ <strong>Replicate the formats and topics of ${best.short}</strong> when planning the coming months.`,
      `Revisar o que foi publicado nesse mês ➜ <strong>Replicar os formatos e temas de ${best.short}</strong> no planejamento dos próximos meses.`,
      `Rever o que foi publicado nesse mês ➜ <strong>Replicar os formatos e temas de ${best.short}</strong> no planeamento dos próximos meses.`,
    ),
  });

  const tp = topPost({ posts: agg.posts });
  if (tp) {
    const p = esgName(classifyESG(tp.t), lang);
    ins.push({
      m: L(
        `Mejor post del año de ${c}: pilar ${p} — ER ${pct1(tp.er)}`,
        `${c}'s best post of the year: ${p} pillar — ER ${pct1(tp.er)}`,
        `Melhor publicação do ano ${cDe}: pilar ${p} — ER ${pct1(tp.er)}`,
      ),
      a: L(
        `Ese formato marca el estándar local ➜ <strong>Convertirlo en una serie recurrente para ${c}</strong> con CTA a recurso descargable.`,
        `That format sets the local standard ➜ <strong>Turn it into a recurring series for ${c}</strong> with a CTA to a downloadable resource.`,
        `Esse formato define o padrão local ➜ <strong>Transformá-lo em uma série recorrente ${cPara}</strong> com CTA para material para download.`,
        `Esse formato define o padrão local ➜ <strong>Transformá-lo numa série recorrente ${cPara}</strong> com CTA para um recurso descarregável.`,
      ),
    });
  }

  return ins;
}

// ── Diagnóstico (Lectura de Performance) para Social ──
export function genSocialConclusions(mo, prev, lang = 'es') {
  if (!mo) return [];
  const L = tr(lang);
  const n = (v) => num(v, lang);
  const out = [];

  const delta = prev?.imp ? `${mo.imp >= prev.imp ? '+' : ''}${(((mo.imp - prev.imp) / prev.imp) * 100).toFixed(0)}%` : null;
  out.push({
    label: L('Alcance', 'Reach', 'Alcance'),
    text: L(
      `<strong>${n(mo.imp)} impresiones</strong> y <strong>${n(mo.clk)} clics</strong> en el mes${delta ? ` (${delta} vs mes anterior)` : ''}.`,
      `<strong>${n(mo.imp)} impressions</strong> and <strong>${n(mo.clk)} clicks</strong> in the month${delta ? ` (${delta} vs previous month)` : ''}.`,
      `<strong>${n(mo.imp)} impressões</strong> e <strong>${n(mo.clk)} cliques</strong> no mês${delta ? ` (${delta} vs mês anterior)` : ''}.`,
    ),
  });

  const above = prev?.er ? mo.er >= prev.er : null;
  out.push({
    label: 'Engagement',
    text: L(
      `Engagement Rate de <strong>${pct1(mo.er)}</strong>${
        prev?.er ? `, ${above ? 'por encima' : 'por debajo'} del mes anterior (${pct1(prev.er)})` : ''
      }. Mide qué tan relevante resulta el contenido para la audiencia.`,
      `Engagement Rate of <strong>${pct1(mo.er)}</strong>${
        prev?.er ? `, ${above ? 'above' : 'below'} the previous month (${pct1(prev.er)})` : ''
      }. It measures how relevant the content is to the audience.`,
      `Engagement Rate de <strong>${pct1(mo.er)}</strong>${
        prev?.er ? `, ${above ? 'acima' : 'abaixo'} do mês anterior (${pct1(prev.er)})` : ''
      }. Mede o quanto o conteúdo é relevante para a audiência.`,
      `Engagement Rate de <strong>${pct1(mo.er)}</strong>${
        prev?.er ? `, ${above ? 'acima' : 'abaixo'} do mês anterior (${pct1(prev.er)})` : ''
      }. Mede a relevância do conteúdo para a audiência.`,
    ),
  });

  const tp = topPost(mo);
  const tpP = tp ? esgName(tp.p || classifyESG(tp.t), lang) : null;
  out.push({
    label: L('Contenido destacable', 'Standout content', 'Conteúdo em destaque'),
    text: tp
      ? L(
          `El posteo de mayor engagement (<strong>${pct1(tp.er)}</strong>) fue del pilar ${tpP}: marca el formato a replicar.`,
          `The post with the highest engagement (<strong>${pct1(tp.er)}</strong>) belonged to the ${tpP} pillar: it sets the format to replicate.`,
          `A publicação com maior engagement (<strong>${pct1(tp.er)}</strong>) foi do pilar ${tpP}: define o formato a replicar.`,
        )
      : L(
          'Sin publicaciones registradas en el período.',
          'No posts recorded in the period.',
          'Nenhuma publicação registrada no período.',
          'Nenhuma publicação registada no período.',
        ),
  });

  out.push({
    label: L('Audiencia', 'Audience', 'Audiência'),
    text: L(
      `<strong>+${n(mo.fol)} seguidores</strong> y ${n(mo.vis)} visitas únicas al perfil (proxy de interés — LinkedIn no exporta conversiones).`,
      `<strong>+${n(mo.fol)} followers</strong> and ${n(mo.vis)} unique profile visits (interest proxy — LinkedIn does not export conversions).`,
      `<strong>+${n(mo.fol)} seguidores</strong> e ${n(mo.vis)} visitas únicas ao perfil (proxy de interesse — o LinkedIn não exporta conversões).`,
    ),
  });
  return out;
}

// ── Próximos pasos para Social ──
export function genSocialNextSteps(mo, prev, lang = 'es') {
  if (!mo) return [];
  const L = tr(lang);
  const tp = topPost(mo);
  const pilar = tp ? esgName(tp.p || classifyESG(tp.t), lang) : null;
  const steps = [];
  if (pilar) {
    steps.push(
      L(
        `<strong>Replicar el formato ganador</strong>: el pilar ${pilar} lideró el engagement (${pct1(tp.er)}). Producir 2 piezas más de ese eje con CTA a recurso descargable.`,
        `<strong>Replicate the winning format</strong>: the ${pilar} pillar led engagement (${pct1(tp.er)}). Produce 2 more pieces on that axis with a CTA to a downloadable resource.`,
        `<strong>Replicar o formato vencedor</strong>: o pilar ${pilar} liderou o engagement (${pct1(tp.er)}). Produzir mais 2 peças desse eixo com CTA para material para download.`,
        `<strong>Replicar o formato vencedor</strong>: o pilar ${pilar} liderou o engagement (${pct1(tp.er)}). Produzir mais 2 peças desse eixo com CTA para um recurso descarregável.`,
      ),
    );
  }
  steps.push(
    prev && mo.er < prev.er
      ? L(
          `<strong>Ajustar el mix de contenido</strong>: el ER bajó vs el mes anterior. Reducir posteos informativos genéricos y sumar contenido técnico o de eventos con datos concretos.`,
          `<strong>Adjust the content mix</strong>: ER dropped vs the previous month. Reduce generic informational posts and add technical or event content with concrete data.`,
          `<strong>Ajustar o mix de conteúdo</strong>: o ER caiu vs o mês anterior. Reduzir publicações informativas genéricas e adicionar conteúdo técnico ou de eventos com dados concretos.`,
          `<strong>Ajustar o mix de conteúdos</strong>: o ER desceu vs o mês anterior. Reduzir publicações informativas genéricas e acrescentar conteúdo técnico ou de eventos com dados concretos.`,
        )
      : L(
          `<strong>Capitalizar el alcance</strong>: amplificar con 1 posteo patrocinado el contenido top del mes hacia segmentos aún no alcanzados.`,
          `<strong>Capitalize on the reach</strong>: amplify the month's top content with 1 sponsored post toward segments not yet reached.`,
          `<strong>Capitalizar o alcance</strong>: amplificar com 1 publicação patrocinada o conteúdo top do mês para segmentos ainda não alcançados.`,
          `<strong>Capitalizar o alcance</strong>: amplificar com 1 publicação patrocinada o conteúdo de topo do mês junto de segmentos ainda não alcançados.`,
        ),
  );
  steps.push(
    mo.fol < 30
      ? L(
          `<strong>Acelerar el crecimiento de audiencia</strong>: activar campaña de seguidores patrocinados con targeting por cargo (ESG/Calidad) y sector.`,
          `<strong>Accelerate audience growth</strong>: activate a sponsored followers campaign targeting by job title (ESG/Quality) and sector.`,
          `<strong>Acelerar o crescimento da audiência</strong>: ativar campanha patrocinada de seguidores com segmentação por cargo (ESG/Qualidade) e setor.`,
          `<strong>Acelerar o crescimento da audiência</strong>: ativar uma campanha patrocinada de seguidores com segmentação por cargo (ESG/Qualidade) e setor.`,
        )
      : L(
          `<strong>Nutrir a los nuevos seguidores</strong>: publicar contenido de bienvenida con servicios clave y próximos webinars.`,
          `<strong>Nurture the new followers</strong>: publish welcome content with key services and upcoming webinars.`,
          `<strong>Nutrir os novos seguidores</strong>: publicar conteúdo de boas-vindas com serviços-chave e próximos webinars.`,
        ),
  );
  steps.push(
    L(
      `<strong>Comparar mes a mes</strong>: seguir Impresiones, ER y clics para confirmar la tendencia y ajustar la frecuencia de publicación.`,
      `<strong>Compare month over month</strong>: track Impressions, ER and clicks to confirm the trend and adjust posting frequency.`,
      `<strong>Comparar mês a mês</strong>: acompanhar Impressões, ER e cliques para confirmar a tendência e ajustar a frequência de publicação.`,
      `<strong>Comparar mês a mês</strong>: acompanhar as Impressões, o ER e os cliques para confirmar a tendência e ajustar a frequência de publicação.`,
    ),
  );
  return steps;
}
