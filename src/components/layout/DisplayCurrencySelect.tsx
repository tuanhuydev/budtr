import { MenuItem, Select, SxProps } from '@mui/material';

import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { SUPPORTED_CURRENCIES } from '@/shared/lib/money';

/**
 * Picks the currency the server-side stats are filtered by and labelled with,
 * and the default for new records. Stored per user via the shell storage
 * service.
 */
export const DisplayCurrencySelect = () => {
  const { t } = useBudtrTranslation();
  const [currency, setCurrency] = useDisplayCurrency();

  return (
    <Select
      size='small'
      variant='standard'
      disableUnderline
      value={currency}
      onChange={e => setCurrency(e.target.value)}
      inputProps={{ 'aria-label': t('overview.displayCurrency') }}
      sx={SelectSx}
    >
      {SUPPORTED_CURRENCIES.map(code => (
        <MenuItem key={code} value={code}>
          {code}
        </MenuItem>
      ))}
    </Select>
  );
};

const SelectSx: SxProps = {
  fontSize: 12,
  color: 'text.secondary',
  // MUI pads the text 1px above and 5px below, which lifts it off centre.
  '& .MuiSelect-select': { py: '3px' },
};
