import type { ApiClient } from '../types/shell';

/** Non-2xx response from the API. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

/**
 * Sends a request through the shell apiClient and throws `ApiError` on a
 * non-2xx status. `message` overrides the default error text.
 */
export async function requestOk(
  apiClient: ApiClient,
  url: string,
  init: RequestInit = {},
  message?: string
): Promise<Response> {
  const response = await apiClient.request(url, {
    method: 'GET',
    ...init,
    headers: { ...JSON_HEADERS, ...(init.headers as Record<string, string>) },
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      message ?? `Request failed (${response.status})`
    );
  }
  return response;
}

/** `requestOk` + JSON body parse. */
export async function requestJson<T>(
  apiClient: ApiClient,
  url: string,
  init: RequestInit = {},
  message?: string
): Promise<T> {
  const response = await requestOk(apiClient, url, init, message);
  return (await response.json()) as T;
}
