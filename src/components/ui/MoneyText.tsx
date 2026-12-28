import { Typography, TypographyProps } from '@mui/material';

import { tabularNums } from '@/configs/theme';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { ExpenseType } from '@/types/common';
import { formatTransactionAmount } from '@/utils/transactionFormatter';

interface MoneyTextProps extends Omit<TypographyProps, 'color'> {
  /** Signed for a SYNC, see `displayAmount`. */
  amount: number;
  type: ExpenseType;
  currency?: string;
}

export const MoneyText = ({
  amount,
  type,
  currency,
  sx,
  ...rest
}: MoneyTextProps) => {
  const [displayCurrency] = useDisplayCurrency();
  // error.main, not error.dark: it passes AA on dark paper too.
  const { displayText, color } = formatTransactionAmount(
    amount,
    type,
    currency || displayCurrency
  );
  return (
    <Typography
      variant='body1'
      {...rest}
      sx={[
        { fontWeight: 600, color, ...tabularNums },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {displayText}
    </Typography>
  );
};
