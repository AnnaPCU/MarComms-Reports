import { describe, it, expect } from 'vitest';
import { WEBINARS_DB } from '@/data/webinarsSeed';
import { WBN_STR } from '@/utils/webinarsI18n';

// Botón «Base de datos» (pedido del 4/12/2026): solo webinars nuevos, con el
// link al entregable armado en Gemini («Base de datos.txt» → bbdd.url).
const OLD = ['wbn-iso14064', 'wbn-eudr', 'wbn-plastic', 'wbn-empco', 'wbn-fueling'];

describe('Webinars · botón Base de datos', () => {
  const events = Object.values(WEBINARS_DB).flatMap((acc) => Object.entries(acc));

  it('los webinars anteriores a la botonera no tienen base de datos', () => {
    for (const [id, ev] of events) if (OLD.includes(id)) expect(ev.bbdd ?? null, id).toBeNull();
  });

  it('si un evento trae base de datos, es un link https completo', () => {
    for (const [id, ev] of events) {
      if (!ev.bbdd) continue;
      expect(ev.bbdd.url, id).toMatch(/^https:\/\/[^\s"<>]+$/);
    }
  });

  it('el botón tiene texto en los dos idiomas', () => {
    expect(WBN_STR.es.views.bbdd).toBe('Base de datos');
    expect(WBN_STR.en.views.bbdd).toBe('Database');
  });
});
