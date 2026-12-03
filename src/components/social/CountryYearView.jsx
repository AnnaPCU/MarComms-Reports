import { useMemo } from 'react';
import { Users, Eye } from 'lucide-react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  getSegConfig,
  getSegCountryYearSeries,
  getSegFolBase,
} from '@/services/socialService';
import { monthShort } from '@/utils/annualI18n';
import { genCountryYearInsights } from '@/utils/socialInsights';
import { SOCIAL_STR, countryName } from '@/utils/socialI18n';
import { tr, dictOf, ptDe } from '@/utils/lang';
import { fmt, num } from '@/utils/format';
import { CU, CHART_TOOLTIP } from '@/constants/brand';
import { InsightsPanel } from '@/components/shared/InsightsPanel';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { KpiCard } from '@/components/shared/KpiCard';
import { NoDataScreen } from '@/components/shared/NoDataScreen';
import { ChartCard } from '@/components/shared/ChartCard';
import { BrandIcon } from '@/components/shared/BrandIcon';
import { PostsTable } from '@/components/social/PostsTable';
import { Glossary } from '@/components/shared/Glossary';

// ════════════════════════════════════════════════════════════════
//  Resumen del Año POR PAÍS de una cuenta LinkedIn segmentada
//  (CU Latinoamérica, CU North America) — misma metodología que la vista
//  mensual por país (posts por hashtag + Ubicación del export): acumula
//  los meses cargados y muestra la evolución mes a mes.
// ════════════════════════════════════════════════════════════════
export function CountryYearView({ account, country, lang = 'es' }) {
  const t = dictOf(SOCIAL_STR, lang);
  const L = tr(lang);
  const cfg = getSegConfig(account);
  const cInfo = cfg?.countries.find((c) => c.id === country);
  // Nombre del país en el idioma del reporte (el seed lo guarda en español).
  const name = countryName(cInfo?.name ?? country, lang);
  // PT: el país con su artículo. ptName: «o Brasil» / «a Argentina» / «Portugal»
  // (para «para» + país); ptArt: solo el artículo; ptTo: «ao Brasil» / «à Argentina».
  const ptD = ptDe(name);
  const ptName = ptD.replace(/^d(o|a|os|as) /, '$1 ').replace(/^de /, '');
  const ptArt = ptName.slice(0, ptName.length - name.length);
  const ptTo = ptD.replace(/^do /, 'ao ').replace(/^da /, 'à ').replace(/^dos /, 'aos ').replace(/^das /, 'às ').replace(/^de /, 'a ');
  const series = useMemo(() => getSegCountryYearSeries(account, country), [account, country]);
  const folBase = useMemo(() => getSegFolBase(account, country), [account, country]);

  const agg = useMemo(() => {
    const withData = series.filter((s) => s.d && s.d.np > 0);
    const imp = withData.reduce((a, s) => a + s.d.imp, 0);
    const clk = withData.reduce((a, s) => a + s.d.clk, 0);
    const np = withData.reduce((a, s) => a + s.d.np, 0);
    const vis = series.reduce((a, s) => a + (s.d?.vis || 0), 0);
    // ER anual ponderado por impresiones (a partir del ER mensual del país).
    const er = imp ? withData.reduce((a, s) => a + s.d.er * s.d.imp, 0) / imp : 0;
    // Top del año: los mejores posts de cada mes, dedupe por URL, por impresiones.
    const seen = new Set();
    const posts = withData
      .flatMap((s) => s.d.posts)
      .filter((p) => (p.url && seen.has(p.url) ? false : (seen.add(p.url), true)))
      .sort((a, b) => b.imp - a.imp)
      .slice(0, 5);
    const empty = series.filter((s) => s.tot && (!s.d || s.d.np === 0)).map((s) => monthShort(s.id, s.short, lang));
    return { withData, imp, clk, np, vis, er, posts, empty };
  }, [series, lang]);

  if (!agg.withData.length) {
    return (
      <>
        <NoDataScreen
          lang={lang}
          detail={
            <>
              {L(
                'No hay publicaciones etiquetadas para ',
                'No posts tagged for ',
                `Não há publicações marcadas para ${ptArt}`,
                `Não há publicações etiquetadas para ${ptArt}`,
              )}
              <strong>{name}</strong>
              {L(
                ` en ningún mes cargado de 2026 en la cuenta de ${cfg?.label}.`,
                ` in any 2026 month loaded on the ${cfg?.label} account.`,
                ` em nenhum mês carregado de 2026 na conta de ${cfg?.label}.`,
              )}
            </>
          }
          hint={
            <>
              {L(
                `La atribución por país se hace por hashtag (${cInfo?.tag})`,
                `Country attribution is done by hashtag (${cInfo?.tag})`,
                `A atribuição por país é feita por hashtag (${cInfo?.tag})`,
                `A atribuição por país faz-se por hashtag (${cInfo?.tag})`,
              )}
            </>
          }
        />
        <Glossary keys={t.glossaryKey} />
      </>
    );
  }

  const chartData = series
    .filter((s) => s.tot)
    .map((s) => ({ mes: monthShort(s.id, s.short, lang), [t.dkImp]: s.d?.imp || 0, 'ER %': s.d?.er || 0 }));

  return (
    <div className="animate-fade-in">
      <InsightsPanel
        subtitle={`${cfg.label} · ${name} · ${L('Año 2026', 'Year 2026', 'Ano 2026')}`}
        title={t.yInsightsTitle}
        label={t.yInsightLabel}
        actionLabel={t.actionLabel}
        emptyText={t.emptyInsights}
        items={genCountryYearInsights(agg, series, name, lang)}
      />

      <SectionHeader title={t.yKpiSection(name)} note={t.yKpiNote(agg.withData.length)} />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label={t.yImpAcc} value={fmt(agg.imp)} footnote={t.cImpFoot} />
        <KpiCard label={t.yErAvg} value={agg.er.toFixed(1)} unit="%" footnote={t.yErFoot} />
        <KpiCard label={t.yClkAcc} value={fmt(agg.clk)} />
        <KpiCard label={t.kPosts} value={agg.np} footnote={t.yPostsFoot(Math.round(agg.np / agg.withData.length))} />
      </div>

      <SectionHeader title={t.yEvoSection(name)} note={t.funnelNote} />
      <ChartCard title={t.yChartTitle} subtitle={t.yChartSub(name)} className="mb-5">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={CU.border2} />
            <XAxis dataKey="mes" tick={{ fontSize: 10, fill: CU.grey }} />
            <YAxis yAxisId="imp" tick={{ fontSize: 10, fill: CU.grey }} width={44} />
            <YAxis yAxisId="er" orientation="right" tick={{ fontSize: 10, fill: CU.grey }} width={36} unit="%" />
            <Tooltip
              {...CHART_TOOLTIP}
              cursor={{ fill: 'rgba(62,178,237,.06)' }}
              formatter={(v, n) => (n === 'ER %' ? [`${Number(v).toFixed(1)}%`, n] : [num(v), n])}
            />
            <Bar yAxisId="imp" dataKey={t.dkImp} fill="rgba(62,178,237,.72)" radius={[3, 3, 0, 0]} />
            <Line yAxisId="er" dataKey="ER %" stroke={CU.dblue} strokeWidth={2} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      <SectionHeader title={t.yTopSection(name)} note={t.byImpressions} />
      <PostsTable posts={agg.posts} lang={lang} />

      <SectionHeader title={t.cAudSection(name)} note={t.byLocation} />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-cu border border-cu-border bg-white px-5 pb-3.5 pt-4 shadow-cu">
          <span className="absolute inset-y-0 left-0 w-[3px] bg-cu-cyan" />
          <div className="mb-2 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.6px] text-cu-grey">
            <BrandIcon icon={Eye} tone="accent" size="sm" />
            {t.yVisLabel(name)}
          </div>
          <div className="mb-2 text-[30px] font-bold leading-none tracking-tight text-cu-dblue">
            {num(agg.vis)}
          </div>
          <div className="mt-1.5 text-[9px] italic leading-tight text-cu-grey">
            {t.yVisFoot}
          </div>
        </div>
        <div className="relative overflow-hidden rounded-cu border border-cu-border bg-white px-5 pb-3.5 pt-4 shadow-cu">
          <span className="absolute inset-y-0 left-0 w-[3px] bg-cu-cyan" />
          <div className="mb-2 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.6px] text-cu-grey">
            <BrandIcon icon={Users} tone="accent" size="sm" />
            {t.cFolLabel(name)}
          </div>
          <div className="mb-2 text-[30px] font-bold leading-none tracking-tight text-cu-dblue">
            {num(folBase)}
          </div>
          <div className="mt-1.5 text-[9px] italic leading-tight text-cu-grey">
            {t.cFolFoot}
          </div>
        </div>
      </div>

      <div className="mb-5 rounded-cu border border-cu-border border-l-4 border-l-cu-cyan bg-cu-cyan/[0.05] px-5 py-3.5 text-[11.5px] leading-relaxed text-cu-dgrey">
        <strong className="text-cu-dblue">
          {L(
            'Cómo se arma este resumen por país:',
            'How this country summary is built:',
            'Como este resumo por país é montado:',
            'Como se constrói este resumo por país:',
          )}
        </strong>{' '}
        {L(
          `acumula mes a mes las publicaciones atribuidas a ${name} por hashtag (${cInfo?.tag}) o mención de país (métricas al momento del export de cada mes)`,
          `it accumulates month by month the posts attributed to ${name} by hashtag (${cInfo?.tag}) or country mention (metrics at each month's export time)`,
          `acumula mês a mês as publicações atribuídas ${ptTo} por hashtag (${cInfo?.tag}) ou menção ao país (métricas no momento do export de cada mês)`,
        )}
        {agg.empty.length
          ? L(
              `. Meses sin publicaciones etiquetadas para ${name}: ${agg.empty.join(', ')}`,
              `. Months with no tagged posts for ${name}: ${agg.empty.join(', ')}`,
              `. Meses sem publicações marcadas para ${ptName}: ${agg.empty.join(', ')}`,
              `. Meses sem publicações etiquetadas para ${ptName}: ${agg.empty.join(', ')}`,
            )
          : null}
        {L(
          `. LinkedIn no segmenta por país los seguidores nuevos ni los visitantes únicos, por eso esos indicadores solo existen a nivel ${cfg.label}.`,
          `. LinkedIn does not segment new followers or unique visitors by country, so those indicators only exist at the ${cfg.label} level.`,
          `. O LinkedIn não segmenta por país os novos seguidores nem os visitantes únicos, por isso esses indicadores só existem no nível de ${cfg.label}.`,
          `. O LinkedIn não segmenta por país os novos seguidores nem os visitantes únicos, pelo que esses indicadores só existem ao nível de ${cfg.label}.`,
        )}
      </div>

      <Glossary keys={t.glossaryKey} />
    </div>
  );
}
