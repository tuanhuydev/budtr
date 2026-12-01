import { Box, Button, Chip, SxProps, Typography } from '@mui/material';
import { ReactNode } from 'react';

import { tabularNums } from '@/configs/theme';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type { HealthStatus } from '@/types/financialProfile';

const STATUS_COLOR = {
  green: 'success.main',
  yellow: 'warning.main',
  red: 'error.main',
  unknown: 'text.secondary',
} as const;

/** The theme greys outlined chips, so the status colour is set here. */
export const toneSx = (color: string) => ({
  '&.MuiChip-outlined': { color, borderColor: color },
});

/** The word carries the meaning; colour only supports it. */
export const StatusChip = ({ status }: { status: HealthStatus }) => {
  const { t } = useBudtrTranslation();

  return (
    <Chip
      size='small'
      variant='outlined'
      label={t(`profile.status.${status}`)}
      sx={toneSx(STATUS_COLOR[status])}
    />
  );
};

export const EditButton = ({
  onClick,
  label,
}: {
  onClick: () => void;
  label?: string;
}) => {
  const { t } = useBudtrTranslation();

  return (
    <Button variant='text' size='small' type='button' onClick={onClick}>
      {label ?? t('common.edit')}
    </Button>
  );
};

export const Line = ({
  label,
  value,
}: {
  label: ReactNode;
  value: ReactNode;
}) => (
  <Box sx={LineSx}>
    <Typography variant='body2' component='div' sx={{ minWidth: 0 }}>
      {label}
    </Typography>
    <Typography variant='body2' component='div' sx={ValueSx}>
      {value}
    </Typography>
  </Box>
);

export const BigNumber = ({ children }: { children: ReactNode }) => (
  <Typography variant='h1' component='p' sx={tabularNums}>
    {children}
  </Typography>
);

export const Hint = ({ children }: { children: ReactNode }) => (
  <Typography variant='caption' component='p' color='text.secondary'>
    {children}
  </Typography>
);

const LineSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 2,
  py: 0.5,
};
const ValueSx: SxProps = { ...tabularNums, fontWeight: 600, flexShrink: 0 };
