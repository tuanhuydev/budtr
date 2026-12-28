import { Box, Button, SxProps } from '@mui/material';
import { ReactNode } from 'react';

import { useBudtrTranslation } from '@/hooks/useI18n';

interface FormActionsProps {
  submitting: boolean;
  onCancel: () => void;
  /** Shown before the buttons. */
  children?: ReactNode;
}

/** Cancel and Save, kept in view while the dialog scrolls. */
export const FormActions = ({
  submitting,
  onCancel,
  children,
}: FormActionsProps) => {
  const { t } = useBudtrTranslation();
  return (
    <Box sx={actionsSx}>
      {children}
      <Button type='button' onClick={onCancel} variant='text' color='primary'>
        {t('common.cancel')}
      </Button>
      <Button
        type='submit'
        variant='contained'
        color='primary'
        disabled={submitting}
      >
        {t('common.save')}
      </Button>
    </Box>
  );
};

const actionsSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 1,
  position: 'sticky',
  bottom: 0,
  zIndex: 1,
  py: 1,
  mb: -1,
  bgcolor: 'background.paper',
};
