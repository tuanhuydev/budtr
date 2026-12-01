import { Alert, Box, Button, CircularProgress } from '@mui/material';

import {
  useFinancialProfile,
  useProfileSuggestions,
} from '@/hooks/api/useFinancialProfile';
import { useBudtrTranslation } from '@/hooks/useI18n';

import { Dashboard } from './components/Dashboard';
import { Onboarding } from './components/Onboarding';

export const FinancialProfileLanding = () => {
  const { t } = useBudtrTranslation();
  const profile = useFinancialProfile();
  const suggestions = useProfileSuggestions();

  const failed =
    profile.isError || (profile.data?.profile === null && suggestions.isError);

  if (failed) {
    return (
      <Alert
        severity='error'
        sx={{ m: 2 }}
        action={
          <Button
            variant='text'
            color='inherit'
            size='small'
            onClick={() => {
              profile.refetch();
              suggestions.refetch();
            }}
          >
            {t('profile.retry')}
          </Button>
        }
      >
        {t('profile.loadFailed')}
      </Alert>
    );
  }

  const saved = profile.data?.profile;
  if (saved) {
    return <Dashboard profile={saved} suggestions={suggestions.data} />;
  }
  if (!profile.data || !suggestions.data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }
  return <Onboarding suggestions={suggestions.data} />;
};
