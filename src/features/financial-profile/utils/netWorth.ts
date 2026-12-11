import {
  DEFAULT_CURRENCY,
  fromMinor,
  normalizeCurrency,
  toMinor,
} from '@/shared/lib/money';
import { Asset, AssetType } from '@/types/asset';
import type {
  FinancialProfile,
  FinancialProfileData,
} from '@/types/financialProfile';

/** Mirrors EMERGENCY_FUND_TYPES in mfex-api: the API drops any other type. */
export const EMERGENCY_FUND_TYPES = new Set<AssetType>([
  AssetType.CASH,
  AssetType.BALANCE,
  AssetType.SAVING,
  AssetType.GOLD,
  AssetType.BANK,
]);

/** Mirrors PRESELECTED_FUND_TYPES in mfex-api: ticked by default when new. */
export const PRESELECTED_FUND_TYPES = new Set<AssetType>([
  AssetType.CASH,
  AssetType.BALANCE,
]);

export type TypeShare = { type: AssetType; balance: number; share: number };

export interface AssetCurrencySummary {
  currency: string;
  /** Exact total in minor units. */
  totalMinor: number;
  /** `totalMinor` in major units, for display. */
  total: number;
  shares: TypeShare[];
}

/**
 * Totals and per-type shares of the assets, one entry per currency (largest
 * first). Balances are added as integer minor units and never across
 * currencies, so a share is only ever a share of its own currency.
 */
export const summarizeAssets = (
  assets: Asset[],
  fallbackCurrency: string = DEFAULT_CURRENCY
): AssetCurrencySummary[] => {
  const byCurrency = new Map<string, Map<AssetType, number>>();
  for (const asset of assets) {
    const currency = normalizeCurrency(asset.currency, fallbackCurrency);
    const types = byCurrency.get(currency) ?? new Map<AssetType, number>();
    types.set(
      asset.type,
      (types.get(asset.type) ?? 0) + toMinor(asset.currentBalance, currency)
    );
    byCurrency.set(currency, types);
  }

  return [...byCurrency]
    .map(([currency, types]) => {
      const totalMinor = [...types.values()].reduce((a, b) => a + b, 0);
      // Shares are of what is owned: a type in the red counts as 0, not negative.
      const ownedMinor = [...types.values()].reduce(
        (sum, b) => sum + Math.max(b, 0),
        0
      );
      const shares: TypeShare[] = [...types]
        .map(([type, minor]) => ({
          type,
          minor,
          balance: fromMinor(minor, currency),
          share: ownedMinor > 0 ? Math.max(minor, 0) / ownedMinor : 0,
        }))
        .sort((a, b) => b.minor - a.minor)
        .map(({ type, balance, share }) => ({ type, balance, share }));
      return {
        currency,
        totalMinor,
        total: fromMinor(totalMinor, currency),
        shares,
      };
    })
    .sort(
      (a, b) =>
        Math.abs(b.total) - Math.abs(a.total) ||
        a.currency.localeCompare(b.currency)
    );
};

/** "12.3%"; a sliver above zero reads "<0.1%" rather than "0.0%". */
export const formatShare = (share: number) => {
  if (share <= 0) return '0%';
  if (share < 0.001) return '<0.1%';
  return `${(share * 100).toFixed(1)}%`;
};

/**
 * The fund ids after including or leaving out one asset. Returns `ids`
 * unchanged when nothing moves, so callers can skip the save.
 */
export const toggleFundId = (
  ids: string[] | null,
  assetId: string,
  include: boolean
): string[] | null => {
  const has = ids?.includes(assetId) ?? false;
  if (include === has) return ids;
  if (include) return [...(ids ?? []), assetId];
  return (ids ?? []).filter(id => id !== assetId);
};

export const withFundIds = (
  { id: _id, updatedAt: _updatedAt, ...data }: FinancialProfile,
  emergencyFundAssetIds: string[] | null
): FinancialProfileData => ({
  ...data,
  foundation: { ...data.foundation, emergencyFundAssetIds },
});
