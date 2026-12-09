import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Box, Button, SxProps, Typography } from '@mui/material';

import { TOUCH } from '@/configs/theme';
import { useBudtrTranslation } from '@/hooks/useI18n';

interface WidgetErrorProps {
  message: string;
  onRetry: () => void;
  minHeight?: number;
}

/** Query-failure block with a Retry button; used by the spend widgets. */
export const WidgetError = ({
  message,
  onRetry,
  minHeight,
}: WidgetErrorProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Box role='alert' sx={{ ...RootSx, minHeight }}>
      <ErrorOutlineIcon aria-hidden sx={IconSx} />
      <Typography variant='body2' color='text.secondary'>
        {message}
      </Typography>
      <Button variant='outlined' onClick={onRetry} sx={ButtonSx}>
        {t('common.retry')}
      </Button>
    </Box>
  );
};

// Styles
const RootSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '12px',
  height: '100%',
  textAlign: 'center',
};

const IconSx: SxProps = {
  fontSize: 24,
  color: 'error.main',
};

const ButtonSx: SxProps = {
  height: 40,
  [TOUCH]: { height: 48 },
};
