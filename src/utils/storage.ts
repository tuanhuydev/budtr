import { getShellService } from '../hooks/useShellService';
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES } from '../shared/lib/money';
import type { AppStorage, ShellStorageService } from '../types/shell';

/**
 * budtr's slice of the shell `mfex:storage` object. Low-value UI prefs only;
 * this is user-editable, so never derive auth/permission decisions from it.
 */
export interface BudtrPrefs {
  activeTab: number;
  /** Currency the server-side stats are filtered by, and new-record default. */
  displayCurrency: string;
}

const DEFAULTS: BudtrPrefs = {
  activeTab: 0,
  displayCurrency: DEFAULT_CURRENCY,
};

let knownTabCount = 3;

let grant: string | undefined;
let handle: AppStorage<BudtrPrefs> | undefined;

/** Called once with the grant the shell passes to <App storageGrant=... />. */
export function initStorage(storageGrant: string | undefined): void {
  if (storageGrant && storageGrant !== grant) {
    grant = storageGrant;
    handle = undefined;
  }
}

/** Drops the grant and cached handle (app unmount / grant change). */
export function resetStorage(): void {
  grant = undefined;
  handle = undefined;
}

/** In-memory stand-in for an older shell without the storage service. */
function memoryStorage(): AppStorage<BudtrPrefs> {
  let state = { ...DEFAULTS };
  const listeners = new Set<(s: BudtrPrefs) => void>();
  const emit = () => listeners.forEach(cb => cb({ ...state }));
  return {
    get: ((key?: keyof BudtrPrefs) =>
      key === undefined
        ? { ...state }
        : state[key]) as AppStorage<BudtrPrefs>['get'],
    set: (key, value) => {
      state = { ...state, [key]: value };
      emit();
    },
    update: patch => {
      state = { ...state, ...patch };
      emit();
    },
    remove: key => {
      state = { ...state, [key]: DEFAULTS[key] };
      emit();
    },
    clear: () => {
      state = { ...DEFAULTS };
      emit();
    },
    subscribe: cb => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

export function getStorage(tabCount = knownTabCount): AppStorage<BudtrPrefs> {
  knownTabCount = tabCount;
  if (handle) return handle;
  const service = getShellService<ShellStorageService>('storage');
  handle =
    service && grant
      ? service.forApp<BudtrPrefs>('budtr', grant, {
          schema: {
            activeTab: { type: 'int', min: 0, max: tabCount - 1 },
            displayCurrency: { type: 'enum', values: SUPPORTED_CURRENCIES },
          },
          defaults: DEFAULTS,
        })
      : memoryStorage();
  return handle;
}
