import { toMinor } from '@/shared/lib/money';
import type { Asset } from '@/types/asset';

type SavedBalance = Pick<Asset, 'currentBalance'> | null | undefined;

/** True when an edited asset still has the balance it was opened with. */
export const isBalanceUnchanged = (
  balance: number,
  currency: string,
  saved: SavedBalance
): boolean =>
  !!saved &&
  toMinor(balance, currency) === toMinor(saved.currentBalance, currency);

/**
 * Whether the balance typed in the asset form can be saved. The API takes 0 or
 * more; an overdrawn asset may keep the negative balance it already has.
 */
export const isValidBalance = (
  text: string,
  currency: string,
  saved?: SavedBalance
): boolean => {
  const balance = Number(text);
  if (!text.trim() || Number.isNaN(balance)) return false;
  return balance >= 0 || isBalanceUnchanged(balance, currency, saved);
};
