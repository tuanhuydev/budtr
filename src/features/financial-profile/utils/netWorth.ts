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
  const shares: TypeShare[] = [...byType]
    .map(([type, balance]) => ({
      type,
      balance,
      share: total > 0 ? balance / total : 0,
    }))
    .sort((a, b) => b.balance - a.balance);
  return { total, shares };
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
