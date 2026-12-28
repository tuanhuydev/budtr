import { Box, LinearProgress, SxProps } from '@mui/material';

import { useBudtrTranslation } from '@/hooks/useI18n';
import type { HealthStatus } from '@/types/financialProfile';

/** The bar ends at 12 months; marks sit at the 3 and 6 month thresholds. */
const SCALE_MONTHS = 12;

interface EmergencyBarProps {
  months: number | null;
  status: HealthStatus;
}

export const EmergencyBar = ({ months, status }: EmergencyBarProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Box sx={BarSx}>
      <LinearProgress
        variant='determinate'
        aria-label={t('profile.emergencyFund')}
        value={Math.min(((months ?? 0) / SCALE_MONTHS) * 100, 100)}
        color={
          status === 'green'
            ? 'success'
            : status === 'yellow'
              ? 'warning'
              : 'error'
        }
        sx={{ height: 8, borderRadius: 1 }}
      />
      {[3, 6].map(mark => (
        <Box
          key={mark}
          sx={{ ...MarkSx, left: `${(mark / SCALE_MONTHS) * 100}%` }}
        />
      ))}
    </Box>
  );
};

const BarSx: SxProps = { position: 'relative', my: 1 };
const MarkSx: SxProps = {
  position: 'absolute',
  top: -3,
  bottom: -3,
  width: '2px',
  bgcolor: 'text.secondary',
};
