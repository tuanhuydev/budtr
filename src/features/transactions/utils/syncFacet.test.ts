import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const load = async (enabled: string) => {
  vi.stubEnv('APP_SYNC_ENABLED', enabled);
  vi.resetModules();
  const [{ parseTransactionQuery }, { getQuerySuggestions }, constants] =
    await Promise.all([
      import('./parseTransactionQuery'),
      import('./getQuerySuggestions'),
      import('@/configs/constants'),
    ]);
  return { parseTransactionQuery, getQuerySuggestions, ...constants };
};

describe('type:sync', () => {
  it('filters and is suggested when Sync is on', async () => {
    const m = await load('true');
    expect(m.parseTransactionQuery('type:sync').type.include).toEqual(['SYNC']);
    expect(m.parseTransactionQuery('-type:sync').type.exclude).toEqual([
      'SYNC',
    ]);
    expect(m.getQuerySuggestions('type:s')).toEqual(['type:sync']);
    expect(m.creatableTypes).toContain('SYNC');
  });

  it('is not offered or sent when Sync is off', async () => {
    const m = await load('false');
    expect(m.parseTransactionQuery('type:sync').type.include).toEqual([]);
    expect(m.getQuerySuggestions('type:s')).toEqual([]);
    expect(m.creatableTypes).not.toContain('SYNC');
  });
});
