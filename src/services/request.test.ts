import { describe, expect, it, vi } from 'vitest';

import type { ApiClient } from '../types/shell';

import { ApiError, requestJson } from './request';

const clientWith = (response: Partial<Response>) =>
  ({ request: vi.fn().mockResolvedValue(response) }) as unknown as ApiClient & {
    request: ReturnType<typeof vi.fn>;
  };

describe('requestJson', () => {
  it('returns parsed JSON on ok', async () => {
    const client = clientWith({
      ok: true,
      status: 200,
      json: async () => ({ a: 1 }),
    });
    await expect(requestJson(client, '/x')).resolves.toEqual({ a: 1 });
    const [url, init] = client.request.mock.calls[0];
    expect(url).toBe('/x');
    expect(init.method).toBe('GET');
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('throws ApiError with status on non-ok and does not parse', async () => {
    const json = vi.fn();
    const client = clientWith({ ok: false, status: 403, json });
    const err = (await requestJson(client, '/x').catch(e => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(403);
    expect(err.message).toBe('Request failed (403)');
    expect(json).not.toHaveBeenCalled();
  });

  it('uses a custom message and passes init through', async () => {
    const client = clientWith({ ok: false, status: 500 });
    const err = (await requestJson(
      client,
      '/x',
      { method: 'POST', body: '{}' },
      'Failed to create'
    ).catch(e => e)) as ApiError;
    expect(err.message).toBe('Failed to create');
    expect(client.request.mock.calls[0][1].method).toBe('POST');
  });
});
