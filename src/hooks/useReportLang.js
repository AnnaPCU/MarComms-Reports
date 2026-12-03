import { useSharedPref } from '@/utils/persist';
import { initialLang } from '@/utils/reportLang';
import { normLang } from '@/utils/lang';

// Idioma del reporte. En la app es una preferencia global: se recuerda al
// refrescar y se comparte entre pilares. En un HTML descargado arranca en el
// idioma elegido al descargar (el toggle sigue andando).
// `supported`: idiomas que la vista sabe mostrar (por defecto ES/EN; Social
// suma pt-BR / pt-PT en los links externos). Otro valor cae en español.
export function useReportLang(fallback = 'es', supported = ['es', 'en']) {
  const [lang, setLang] = useSharedPref('pref.lang', () => initialLang(fallback));
  return [normLang(lang, supported), setLang];
}
