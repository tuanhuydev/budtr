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

export const summarizeAssets = (assets: Asset[]) => {
  const total = assets.reduce((sum, a) => sum + a.currentBalance, 0);
  const byType = new Map<AssetType, number>();
  for (const asset of assets) {
    byType.set(
      asset.type,
      (byType.get(asset.type) ?? 0) + asset.currentBalance
    );
  }
  // Shares are of what is owned: a type in the red counts as 0, not negative.
  const owned = [...byType.values()].reduce((s, b) => s + Math.max(b, 0), 0);
  const shares: TypeShare[] = [...byType]
    .map(([type, balance]) => ({
      type,
      balance,
      share: owned > 0 ? Math.max(balance, 0) / owned : 0,
    }))
    .sort((a, b) => b.balance - a.balance);
  return { total, shares };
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
