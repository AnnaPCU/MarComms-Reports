import { describe, it, expect } from 'vitest';
import { SOCIAL_STR, countryName, periodLabelOf, audLabel } from '@/utils/socialI18n';
import { GLOSSARIES } from '@/constants/glossaries';
import { EXEC_STR } from '@/utils/annualI18n';
import { periodText } from '@/utils/periodWording';
import { ptDe, ptEm, ptA } from '@/utils/lang';
import { genSocialConclusions } from '@/utils/socialInsights';
import * as social from '@/services/socialService';

describe('Social en portugués (pt-BR y pt-PT)', () => {
  it('los diccionarios tienen las mismas claves que el español', () => {
    for (const lang of ['en', 'pt-BR', 'pt-PT']) {
      expect(Object.keys(SOCIAL_STR[lang]).sort(), lang).toEqual(Object.keys(SOCIAL_STR.es).sort());
      expect(Object.keys(EXEC_STR[lang]).sort(), `exec ${lang}`).toEqual(Object.keys(EXEC_STR.es).sort());
    }
    expect(GLOSSARIES[SOCIAL_STR['pt-BR'].glossaryKey].entries).toHaveLength(GLOSSARIES.social.entries.length);
    expect(GLOSSARIES[SOCIAL_STR['pt-PT'].glossaryKey].entries).toHaveLength(GLOSSARIES.social.entries.length);
  });

  it('variantes: Brasil y Portugal escriben distinto', () => {
    expect(SOCIAL_STR['pt-BR'].noData[2]).toContain('arquivo');
    expect(SOCIAL_STR['pt-PT'].noData[2]).toContain('ficheiro');
    expect(audLabel('Control de calidad', 'pt-BR')).toBe('Controle de qualidade');
    expect(audLabel('Control de calidad', 'pt-PT')).toBe('Controlo de qualidade');
  });

  it('países con artículo', () => {
    expect(countryName('Perú', 'pt-BR')).toBe('Peru');
    expect(ptDe('Brasil')).toBe('do Brasil');
    expect(ptEm('Argentina')).toBe('na Argentina');
    expect(ptA('Estados Unidos')).toBe('aos Estados Unidos');
    expect(ptDe('Portugal')).toBe('de Portugal');
  });

  it('meses y trimestres', () => {
    expect(periodLabelOf('m10', 'pt-PT')).toBe('Outubro 2026');
    expect(periodText('Publicações feitas no mês, vs mês anterior', 'q3-2026', 'pt-BR')).toBe('Publicações feitas no trimestre, vs trimestre anterior');
  });

  it('la lectura de performance sale en portugués con datos reales', () => {
    const mo = social.getMonthly('cup', 'm10');
    const prev = social.getPrevMonthly('cup', 'm10');
    const txt = genSocialConclusions(mo, prev, 'pt-PT').map((x) => `${x.label} ${x.text}`).join(' ');
    expect(txt).toMatch(/impressões/);
    expect(txt).not.toMatch(/impresiones|seguidores nuevos/i);
  });
});
