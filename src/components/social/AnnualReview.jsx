import { useMemo } from 'react';
import { brandOf } from '@/constants/brand';
import { SocialLangBar, socialLangs } from '@/components/social/SocialLangBar';
import { NoDataScreen } from '@/components/shared/NoDataScreen';
import { Glossary } from '@/components/shared/Glossary';
import { useSocialYear } from '@/hooks/useSocialYear';
import { monthShort } from '@/utils/annualI18n';
import { SOCIAL_STR } from '@/utils/socialI18n';
import { tr, dictOf } from '@/utils/lang';
import { ExecutiveReview } from '@/components/social/ExecutiveReview';
import { useReportLang } from '@/hooks/useReportLang';

// Vista "Resumen del Año" — formato EJECUTIVO (executive briefing), fiel al
// brief recibido: resumen ejecutivo, KPIs de negocio con contexto, audiencia,
// contenido, qué funcionó y recomendaciones. Bilingüe (Peterson abre en EN).
//
// La vista estándar anterior (hero + segmentación mensual) fue retirada del
// producto a pedido del cliente; queda restaurable desde el historial de git
// (commit 2c2d10f) y en los HTML de respaldo entregados en la conversación.
export function AnnualReview({ account }) {
  const { accName, series } = useSocialYear(account);
  const langs = socialLangs();
  const [lang, setLang] = useReportLang(brandOf(account, accName) === 'peterson' ? 'en' : 'es', langs);

  const L = tr(lang);
  const glossaryKey = dictOf(SOCIAL_STR, lang).glossaryKey;
  // En EN / PT los nombres cortos de mes se traducen para toda la narrativa.
  const seriesT = useMemo(
    () => (lang === 'es' ? series : series.map((s) => ({ ...s, short: monthShort(s.id, s.label, lang) }))),
    [series, lang],
  );

  if (!series.some((s) => s.mo)) {
    return (
      <>
        <NoDataScreen
          lang={lang}
          detail={
            <>
              {L('No hay meses con datos cargados para ', 'No months with data loaded for ', 'Não há meses com dados carregados para ')}
              <strong>{accName || L('esta cuenta', 'this account', 'esta conta')}</strong>
              {L(
                ' en 2026. El resumen anual se arma con las métricas mensuales de LinkedIn.',
                " in 2026. The annual review is built from LinkedIn's monthly metrics.",
                ' em 2026. O resumo anual é montado com as métricas mensais do LinkedIn.',
                ' em 2026. O resumo anual é construído com as métricas mensais do LinkedIn.',
              )}
            </>
          }
          hint={
            <>
              {L(
                'Cargá al menos un mes para ver el progreso del año',
                "Load at least one month to see the year's progress",
                'Carregue pelo menos um mês para ver o progresso do ano',
                'Carregar pelo menos um mês para ver o progresso do ano',
              )}
            </>
          }
        />
        <Glossary keys={glossaryKey} />
      </>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-3 flex justify-end">
        <SocialLangBar account={account} lang={lang} setLang={setLang} langs={langs} />
      </div>
      <ExecutiveReview series={seriesT} accName={accName} lang={lang} />
    </div>
  );
}
