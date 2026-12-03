import { describe, it, expect } from 'vitest';
import { SOCIAL_SHARE_LINKS, findShareLink } from '@/constants/shareLinks';
import * as social from '@/services/socialService';
import * as seed from '@/data/socialSeed';
import * as latam from '@/data/socialLatam';
import * as na from '@/data/socialNorthAm';
import * as pia from '@/data/socialPsIberia';
import * as crm from '@/data/crmSeed';
import { moduleFor, embedFor, periodsFor } from '@/share/sharePayload';

// Idioma por defecto acordado con el equipo (3/12/2026).
const EN = new Set(['cuna', 'cuna/us', 'cuna/ca', 'ps', 'bel', 'pia/us']);
const PT_BR = new Set(['cul/br', 'pia/br']);
const PT_PT = new Set(['cup']);
const key = (l) => (l.country ? `${l.account}/${l.country}` : l.account);

describe('links externos de Social: uno por vista', () => {
  it('cada cuenta tiene su link general y cada país de una cuenta segmentada el suyo', () => {
    for (const { id } of social.listAccounts()) {
      expect(findShareLink(id), `falta el link general de ${id}`).not.toBeNull();
      for (const c of social.getSegConfig(id)?.countries ?? []) {
        expect(findShareLink(id, c.id), `falta el link de ${id}/${c.id}`).not.toBeNull();
      }
    }
  });

  it('tokens únicos, aleatorios de 22 caracteres, sin vistas repetidas', () => {
    const tokens = SOCIAL_SHARE_LINKS.map((l) => l.token);
    expect(new Set(tokens).size).toBe(tokens.length);
    tokens.forEach((t) => expect(t).toMatch(/^[A-Za-z0-9]{22}$/));
    const views = SOCIAL_SHARE_LINKS.map(key);
    expect(new Set(views).size).toBe(views.length);
  });

  it('idioma según el país: USA y Canadá en inglés, Brasil y Portugal en portugués, el resto en español', () => {
    for (const l of SOCIAL_SHARE_LINKS) {
      const k = key(l);
      const want = EN.has(k) ? 'en' : PT_BR.has(k) ? 'pt-BR' : PT_PT.has(k) ? 'pt-PT' : 'es';
      expect(l.lang, k).toBe(want);
      expect(l.ptVariant, k).toBe(l.account === 'cup' ? 'pt-PT' : 'pt-BR');
    }
  });
});

describe('cada link lleva solo los datos de su vista', () => {
  const MODS = { socialSeed: seed, socialLatam: latam, socialNorthAm: na, socialPsIberia: pia, crmSeed: crm };
  const SEG = { cul: ['socialLatam', 'LATAM_COUNTRIES', 'LATAM_DB'], cuna: ['socialNorthAm', 'NA_COUNTRIES', 'NA_DB'], pia: ['socialPsIberia', 'PIA_COUNTRIES', 'PIA_DB'] };

  for (const link of SOCIAL_SHARE_LINKS) {
    it(key(link), () => {
      const data = Object.fromEntries(Object.entries(MODS).map(([k, ns]) => [k, moduleFor(k, ns, link)]));
      // Solo su cuenta, sin insights escritos a mano ni competidores.
      expect(Object.keys(data.socialSeed.DB)).toEqual([link.account]);
      const acc = data.socialSeed.DB[link.account];
      expect(acc.ai).toBeUndefined();
      Object.values(acc.mo).forEach((m) => expect(m?.comp).toBeUndefined());
      expect(data.socialSeed.CMP_DATA).toEqual([]);
      expect(data.socialSeed.TOP_ENG_POSTS).toEqual([]);
      if (link.country) expect(acc.mo).toEqual({}); // un país no ve los números de la cuenta
      // Segmentaciones: solo su país; las de otras cuentas vacías.
      for (const [segAcc, [mod, cKey, dbKey]] of Object.entries(SEG)) {
        const countries = data[mod][cKey];
        const db = data[mod][dbKey];
        if (segAcc === link.account && link.country) {
          expect(countries.map((c) => c.id)).toEqual([link.country]);
          Object.values(db).forEach((row) => Object.keys(row).forEach((k) => expect([link.country, '_tot']).toContain(k)));
        } else {
          expect(countries).toEqual([]);
          expect(db).toEqual({});
        }
      }
      // CRM: vacío.
      Object.values(data.crmSeed).forEach((v) => expect(v === null || (typeof v === 'object' && Object.keys(v).length === 0) || v === '' || v === 0).toBe(true));
      // Filtro de período: abre en el último mes con datos; nunca la comparativa.
      const e = embedFor(link, '2026-12-03T00:00:00Z');
      expect(e.audience).toBe('external');
      expect(e.share.periods).not.toContain('cmp');
      expect(e.share.defaultPeriod).toBe(periodsFor(link).find((p) => /^m\d\d$/.test(p)));
      expect(e.share.defaultPeriod).toBeTruthy();
    });
  }
});
