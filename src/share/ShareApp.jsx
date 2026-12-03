import { useState } from 'react';
import { Download } from 'lucide-react';
import { BarTop, BarBottom } from '@/components/brand/BrandBars';
import { Tagline } from '@/components/brand/Tagline';
import { MarCommsLogo, ClientLogo } from '@/components/brand/Logo';
import { Select } from '@/components/shared/Select';
import { SocialApp } from '@/components/social/SocialApp';
import { socialLangs } from '@/components/social/SocialLangBar';
import { useReportLang } from '@/hooks/useReportLang';
import { periodLabelOf, countryName } from '@/utils/socialI18n';
import { dictOf, localeOf } from '@/utils/lang';
import { SHARE_STR } from '@/share/shareI18n';
import { downloadShare } from '@/share/downloadShare';

// ════════════════════════════════════════════════════════════════
//  LINK EXTERNO DE SOCIAL MEDIA (/s/<token>/)
//  Una vista concreta (la general de una cuenta o un país) para el
//  cliente: filtro de período, botonera ES / EN / PT y descarga. Uso
//  externo: sin Plan de Acción ni Próximos Pasos. Los datos vienen
//  embebidos en la página (solo los de este link) y se regeneran en cada
//  deploy, así que el link siempre muestra lo último cargado.
// ════════════════════════════════════════════════════════════════
export function ShareApp() {
  const embed = window.__REPORT_EMBED__;
  const share = embed?.share ?? null;
  const [period, setPeriod] = useState(share?.defaultPeriod ?? null);
  const [lang] = useReportLang(share?.lang ?? 'es', socialLangs());
  const [busy, setBusy] = useState(false);
  const s = dictOf(SHARE_STR, lang);

  if (!share || !period) {
    return (
      <div className="flex min-h-screen flex-col">
        <BarTop />
        <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center px-4 text-center">
          <MarCommsLogo className="mb-6 h-8" />
          <p className="mb-2 text-[15px] font-bold text-cu-dblue">{s.invalid}</p>
          <p className="text-[13px] text-cu-grey">{s.invalidHint}</p>
        </main>
      </div>
    );
  }

  const country = share.countryName ? countryName(share.countryName, lang) : null;
  const viewName = country ? `${share.accName} · ${country}` : share.accName;
  const label = (id) => (id === 'year-2026' ? s.year : periodLabelOf(id, lang));
  const updated = share.generatedAt
    ? new Date(share.generatedAt).toLocaleDateString(localeOf(lang), { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  async function onDownload() {
    setBusy(true);
    // Mismo formato que las descargas de la app: ASCII, sin tildes ni espacios.
    const slug = (x) =>
      x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const word = { es: 'Reporte', en: 'Report', 'pt-BR': 'Relatorio', 'pt-PT': 'Relatorio' }[lang] ?? 'Reporte';
    const res = await downloadShare({
      lang,
      period,
      brand: share.brand,
      title: `Social Media · ${viewName} · ${label(period)}`,
      filename: `${slug(viewName)}__${word}_Social_Media_${slug(label(period))}.html`,
    });
    setBusy(false);
    if (res === 'stale') window.alert(s.stale);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <BarTop />
      <header className="flex min-h-[68px] flex-wrap items-center gap-4 border-b border-cu-border bg-white px-4 py-3 sm:px-9">
        <MarCommsLogo className="h-8" />
        <div className="hidden h-9 w-px shrink-0 bg-cu-border sm:block" />
        <div className="text-[11px] text-cu-grey">
          <strong className="block text-[13px] font-medium text-cu-dgrey">{viewName}</strong>
          {s.subtitle}
        </div>
        {share.brand && <ClientLogo brand={share.brand} className="sm:ml-2" />}
        <div className="ml-auto flex flex-wrap items-end gap-3">
          <Select
            label={s.period}
            value={period}
            onChange={setPeriod}
            options={share.periods.map((id) => ({ id, label: label(id) }))}
          />
          {!share.offline && (
            <button
              type="button"
              onClick={onDownload}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-sm border border-cu-border bg-white px-3 py-[7px] text-[12px] font-bold text-cu-dblue transition-colors hover:border-cu-cyan hover:text-cu-cyan disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {busy ? s.preparing : s.download}
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-11 pt-6 sm:px-9">
        <SocialApp key={period} account={share.account} period={period} country={share.country ?? 'all'} />
        {updated && <p className="mt-6 text-right text-[10.5px] italic text-cu-grey">{s.updated(updated)}</p>}
      </main>

      <BarBottom />
      <footer className="flex flex-wrap items-center justify-between gap-3 px-4 pb-5 pt-3.5 sm:px-9">
        <MarCommsLogo className="h-5" />
        {share.brand && <Tagline brand={share.brand} />}
      </footer>
    </div>
  );
}
