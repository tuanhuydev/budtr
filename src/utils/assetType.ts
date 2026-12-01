import {
  ASSET_GROUPS,
  ASSET_SUBTYPES,
  AssetGroup,
  AssetType,
} from '@/types/asset';

const EXPENSABLE_TYPES = new Set<string>([
  AssetType.CASH,
  AssetType.BANK,
  AssetType.BALANCE,
]);

export const isExpensableByDefault = (type: string) =>
  EXPENSABLE_TYPES.has(type);

/** The two form fields a stored type maps to. */
export const splitAssetType = (
  type?: AssetType
): { group: string; subType: string } => {
  if (!type) return { group: '', subType: '' };
  const parent = ASSET_GROUPS.find(group =>
    ASSET_SUBTYPES[group].includes(type)
  );
  if (parent) return { group: parent, subType: type };
  return { group: type, subType: '' };
};

/**
 * The type to store. A group without a chosen subtype is kept as is, which is
 * how assets saved before subtypes existed stay editable.
 */
export const joinAssetType = (group: string, subType: string): AssetType =>
  (subType || group) as AssetType;

export const needsSubType = (group: string): boolean =>
  (ASSET_SUBTYPES[group as AssetGroup]?.length ?? 0) > 0;
