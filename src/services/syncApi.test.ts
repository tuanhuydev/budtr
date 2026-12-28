import { describe, expect, it, vi } from 'vitest';

import type { ApiClient } from '../types/shell';

import { transactionsApi } from './api';

const clientReturning = (body: string | null, status = 201) => {
  const request = vi.fn(async () => new Response(body, { status }));
  return { client: { request } as unknown as ApiClient, request };
};
const data = { assetId: 'cash', balance: 0, description: 'counted' };

describe('transactionsApi.syncBalance', () => {
  it('posts the contract body and returns the saved sync', async () => {
    const { client, request } = clientReturning('{"id":"1","type":"SYNC"}');
    const saved = await transactionsApi.syncBalance(client, data);
    const [url, init] = request.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toMatch(/\/transactions\/sync$/);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual(data);
    expect(saved?.id).toBe('1');
  });

  it('accepts a wrapped transaction', async () => {
    const { client } = clientReturning('{"transaction":{"id":"1"}}');
    expect((await transactionsApi.syncBalance(client, data))?.id).toBe('1');
  });

  it.each([
    ['a message', '{"message":"already up to date"}', 200],
    ['a null transaction', '{"transaction":null}', 200],
    ['an empty body', null, 204],
  ])('reads %s as already up to date', async (_name, body, status) => {
    const { client } = clientReturning(body, status);
    expect(await transactionsApi.syncBalance(client, data)).toBeNull();
  });

  it('throws on an error status', async () => {
    const { client } = clientReturning('{"message":"no"}', 400);
    await expect(transactionsApi.syncBalance(client, data)).rejects.toThrow();
  });
});
