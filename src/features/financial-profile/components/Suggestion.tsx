import { Alert, Button } from '@mui/material';
import { ReactNode } from 'react';

import { useBudtrTranslation } from '@/hooks/useI18n';

interface SuggestionProps {
  children: ReactNode;
  onUse: () => void;
}

/** A value from history. It is only applied when the user asks for it. */
export const Suggestion = ({ children, onUse }: SuggestionProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Alert
      severity='info'
      icon={false}
      action={
        <Button
          variant='text'
          color='inherit'
          size='small'
          type='button'
          onClick={onUse}
        >
          {t('profile.useSuggestion')}
        </Button>
      }
    >
      {children}
    </Alert>
  );
};
