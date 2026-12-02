import { describe, it, expect, beforeEach } from 'vitest';
import { getSetting, setSetting, resetTestDbForTesting } from '@/lib/server/db';
import { getPricingOverrides, setPricingOverrides, getMergedPricing } from '@/lib/pricing';

/**
 * Admin price overrides must survive a redeploy, so they live in SQLite
 * (`settings.pricing_overrides`) instead of `.data/store.json`.
 */
describe('Pricing overrides storage (SQLite settings)', () => {
  beforeEach(() => {
    resetTestDbForTesting();
  });

  it('round-trips a setting value', () => {
    expect(getSetting('probe_key')).toBeNull();
    setSetting('probe_key', 'value-1');
    expect(getSetting('probe_key')).toBe('value-1');
    setSetting('probe_key', 'value-2');
    expect(getSetting('probe_key')).toBe('value-2');
  });

  it('reads back the overrides that were written', async () => {
    setPricingOverrides({ 'grade-2': { perUnitPrice: 88, termPrice: 260 } });
    const overrides = await getPricingOverrides();
    expect(overrides['grade-2']?.perUnitPrice).toBe(88);
    expect(overrides['grade-2']?.termPrice).toBe(260);
  });

  it('merges an override into the public pricing payload', async () => {
    setPricingOverrides({ 'grade-2': { perUnitPrice: 74 } });
    const pricing = await getMergedPricing();
    expect(pricing['grade-2'].perUnitPrice).toBe(74);
  });

  it('ignores corrupt JSON instead of throwing', async () => {
    setSetting('pricing_overrides', '{not json');
    await expect(getPricingOverrides()).resolves.toEqual({});
  });
});
