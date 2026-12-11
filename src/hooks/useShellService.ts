import { useEffect, useState } from 'react';

import type { ApiClient, ShellServiceRegistry } from '../types/shell';

const RETRY_INTERVAL_MS = 250;
const RETRY_WINDOW_MS = 5000;

const warned = new Set<string>();

function warnOnce(serviceName: string, reason: string) {
  if (warned.has(serviceName)) return;
  warned.add(serviceName);
  // eslint-disable-next-line no-console
  console.warn(`[Shell] Service "${serviceName}" unavailable: ${reason}`);
}

/** True when running inside the shell (its registry is on window). */
export function hasShellRegistry(): boolean {
  return typeof window !== 'undefined' && !!window.__SHELL_SERVICES__;
}

function lookup<T>(serviceName: string): T | null {
  if (typeof window === 'undefined') return null;
  const registry: ShellServiceRegistry | undefined = window.__SHELL_SERVICES__;
  if (!registry) return null;
  try {
    return registry.get<T>(serviceName) ?? null;
  } catch {
    // Older shells throw on a miss.
    return null;
  }
}

/**
 * Get a service from the shell registry (non-hook use).
 * @returns Service instance or null if not found. Warns once per service.
 */
export function getShellService<T = unknown>(serviceName: string): T | null {
  const service = lookup<T>(serviceName);
  if (service === null) {
    warnOnce(
      serviceName,
      hasShellRegistry() ? 'not registered' : 'shell registry not found'
    );
  }
  return service;
}

/**
 * Resolves a shell service. Synchronous on first render when already
 * registered; otherwise retries for a few seconds (the shell may register
 * services after this app mounts) and warns once per name if it never shows.
 * Never retries when there is no registry at all (standalone).
 */
export function useShellService<T = unknown>(serviceName: string): T | null {
  const [state, setState] = useState(() => ({
    name: serviceName,
    service: lookup<T>(serviceName),
  }));
  // A different service name starts over: adjust state while rendering
  // (react.dev: You Might Not Need an Effect) instead of resetting in an effect.
  let service = state.service;
  if (state.name !== serviceName) {
    service = lookup<T>(serviceName);
    setState({ name: serviceName, service });
  }
  const resolved = service !== null;

  useEffect(() => {
    if (resolved) return;
    if (!hasShellRegistry()) {
      warnOnce(serviceName, 'shell registry not found');
      return;
    }

    const startedAt = Date.now();
    const timer = setInterval(() => {
      const next = lookup<T>(serviceName);
      if (next !== null) {
        setState({ name: serviceName, service: next });
        clearInterval(timer);
      } else if (Date.now() - startedAt >= RETRY_WINDOW_MS) {
        clearInterval(timer);
        warnOnce(serviceName, 'not registered');
      }
    }, RETRY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [serviceName, resolved]);

  return service;
}

/** Shell `apiClient`, or null until available. */
export function useApiClient(): ApiClient | null {
  return useShellService<ApiClient>('apiClient');
}
