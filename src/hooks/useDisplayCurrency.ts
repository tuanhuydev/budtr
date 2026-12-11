import { useCallback, useSyncExternalStore } from 'react';

import {
  DEFAULT_CURRENCY,
  SUPPORTED_CURRENCIES,
  normalizeCurrency,
} from '@/shared/lib/money';
import { getStorage } from '@/utils/storage';

const subscribe = (cb: () => void) => getStorage().subscribe(cb);
const snapshot = () => getStorage().get('displayCurrency');

/**
 * The user's display currency (default VND), persisted via the shell storage
 * service. Sent as `currency` to the stats/chart endpoints (so server totals
 * cover that currency only) and seeds new records; a record's own currency
 * always wins over it.
 */
export const useDisplayCurrency = (): [string, (code: string) => void] => {
  const stored = useSyncExternalStore(subscribe, snapshot, snapshot);
  const set = useCallback((code: string) => {
    if ((SUPPORTED_CURRENCIES as readonly string[]).includes(code)) {
      getStorage().set('displayCurrency', code);
    }
  }, []);
  return [normalizeCurrency(stored, DEFAULT_CURRENCY), set];
};
