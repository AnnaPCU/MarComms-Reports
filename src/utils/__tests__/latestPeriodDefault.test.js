import { describe, it, expect } from 'vitest';
import { REGISTRY, latestPeriodFor } from '@/pilares/registry';
import * as paid from '@/services/paidService';

const periodsOf = (cfg, acc) => (cfg.periodsFor ? cfg.periodsFor(acc) : cfg.periods);
const MONTH = /^m\d\d$/;

// Pedido del equipo (1/12/2026): todas las vistas abren en el período más
// reciente con datos de la cuenta, calculado de los datos cargados.
describe('período con el que abre cada vista', () => {
  it('es siempre uno de los períodos con datos de la cuenta, nunca el anual ni la comparativa', () => {
    for (const [pilar, cfg] of Object.entries(REGISTRY)) {
      for (const { id: acc } of cfg.accounts) {
        const list = periodsOf(cfg, acc);
        const pid = latestPeriodFor(pilar, acc, list);
        if (!list.length) continue;
        expect(list.map((p) => p.id), `${pilar}/${acc}`).toContain(pid);
        expect(['year-2026', 'cmp'], `${pilar}/${acc}`).not.toContain(pid);
        if (pilar !== 'clients') expect(cfg.hasDataFor(acc, pid), `${pilar}/${acc}: ${pid}`).toBe(true);
      }
    }
  });

  it('Social y Paid abren en el último mes con datos de la cuenta', () => {
    for (const pilar of ['social', 'paid']) {
      const cfg = REGISTRY[pilar];
      for (const { id: acc } of cfg.accounts) {
        const months = periodsOf(cfg, acc).filter((p) => MONTH.test(p.id) && cfg.hasDataFor(acc, p.id));
        if (!months.length) continue;
        const last = months.map((p) => p.id).sort().at(-1);
        expect(latestPeriodFor(pilar, acc, periodsOf(cfg, acc)), `${pilar}/${acc}`).toBe(last);
      }
    }
  });

  it('Paid: una cuenta con meses nunca abre en una campaña de Meta o en paralelo; sin meses, abre en la campaña más reciente', () => {
    expect(latestPeriodFor('paid', 'cuar', periodsOf(REGISTRY.paid, 'cuar'))).toBe('m10');
    expect(latestPeriodFor('paid', 'cuus', periodsOf(REGISTRY.paid, 'cuus'))).toBe('m10');
    const onlyCampaigns = REGISTRY.paid.accounts.find(({ id }) => !paid.listPeriods().some((p) => paid.hasDataFor(id, p.id)));
    if (onlyCampaigns) {
      const pid = latestPeriodFor('paid', onlyCampaigns.id, periodsOf(REGISTRY.paid, onlyCampaigns.id));
      expect(paid.isMetaPeriod(pid) || paid.isParallelPeriod(pid)).toBe(true);
    }
  });
});
