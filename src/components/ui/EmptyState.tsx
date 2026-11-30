import InboxIcon from '@mui/icons-material/InboxOutlined';
import { Typography, Box, SxProps } from '@mui/material';

import { useBudtrTranslation } from '@/hooks/useI18n';

interface EmptyStateProps {
  minHeight?: number;
}

/** The one "nothing to show" state for tables, charts and lists. */
export const EmptyState = ({ minHeight = 160 }: EmptyStateProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Box sx={{ ...RootSx, minHeight }}>
      <InboxIcon aria-hidden sx={IconSx} />
      <Typography variant='body2' sx={TextSx}>
        {t('common.noData')}
      </Typography>
    </Box>
  );
};

const RootSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  height: '100%',
  textAlign: 'center',
};

// Border color keeps the placeholder quiet next to real content.
const IconSx: SxProps = {
  fontSize: 32,
  color: 'divider',
};

const TextSx: SxProps = {
  fontWeight: 600,
  color: 'divider',
};
