export enum AssetType {
  CASH = 'CASH',
  BANK = 'BANK',
  INVESTMENT = 'INVESTMENT',
  PHYSICAL = 'PHYSICAL',
  BALANCE = 'BALANCE',
  SAVING = 'SAVING',
  GOLD = 'GOLD',
}

export type AssetGroup =
  | AssetType.BANK
  | AssetType.PHYSICAL
  | AssetType.INVESTMENT;

export const ASSET_GROUPS: AssetGroup[] = [
  AssetType.BANK,
  AssetType.PHYSICAL,
  AssetType.INVESTMENT,
];

/** Types offered under a group; INVESTMENT has no second choice. */
export const ASSET_SUBTYPES: Record<AssetGroup, AssetType[]> = {
  [AssetType.BANK]: [AssetType.BALANCE, AssetType.SAVING],
  [AssetType.PHYSICAL]: [AssetType.CASH, AssetType.GOLD],
  [AssetType.INVESTMENT]: [],
};

export type Asset = {
  id: string;
  name: string;
  type: AssetType;
  currentBalance: number;
  currency?: string;
  /** Whether expenses can be paid from this asset. */
  expensable?: boolean;
  userId?: string;
  createdAt?: string; // ISO 8601 format
  updatedAt?: string; // ISO 8601 format
  deletedAt?: string; // ISO 8601 format
};
