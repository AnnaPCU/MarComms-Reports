import { useState } from 'react';
import { Link2, Check } from 'lucide-react';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { SOCIAL_STR } from '@/utils/socialI18n';
import { dictOf, LANG_LABEL } from '@/utils/lang';
import { isEmbedReport, getShare } from '@/utils/reportAudience';
import { findShareLink, sharePath } from '@/constants/shareLinks';

// Idiomas que ofrece la botonera: ES/EN en la app; en un link externo
// (/s/<token>/) suma PT, en la variante del link (pt-BR o pt-PT).
export function socialLangs() {
  const share = getShare();
  return share ? ['es', 'en', share.ptVariant ?? 'pt-BR'] : ['es', 'en'];
}

// Botón «Copiar link externo» (solo en la app interna, no en descargables
// ni en el propio link): copia la URL del link de la vista actual (cuenta
// + país). Va a la izquierda de la botonera de idioma.
function CopyShareLink({ account, country, t }) {
  const [copied, setCopied] = useState(false);
  if (isEmbedReport()) return null;
  const link = findShareLink(account, country === 'all' ? null : country);
  if (!link) return null;
  const url = `${window.location.origin}${sharePath(link.token)}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Sin permiso de portapapeles: se selecciona en un prompt para copiar a mano.
      window.prompt(t.copyLink, url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button
      type="button"
      onClick={copy}
      title={`${t.copyLinkTitle}\n${url}`}
      className="inline-flex items-center gap-1.5 rounded-sm border border-cu-border bg-white px-2.5 py-[5px] text-[10px] font-bold uppercase tracking-[0.4px] text-cu-dgrey transition-colors hover:border-cu-cyan hover:text-cu-cyan"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-cu-cyan" /> : <Link2 className="h-3.5 w-3.5" />}
      {copied ? t.linkCopied : t.copyLink}
    </button>
  );
}

// Botonera de idioma de Social con el botón de copiar el link externo a la
// izquierda. `country`: 'all' (vista general) o el id del país.
export function SocialLangBar({ account, country = 'all', lang, setLang, langs = socialLangs() }) {
  const t = dictOf(SOCIAL_STR, lang);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <CopyShareLink account={account} country={country} t={t} />
      <SegmentedControl value={lang} onChange={setLang} size="sm" options={langs.map((id) => ({ id, label: LANG_LABEL[id] }))} />
    </div>
  );
}
