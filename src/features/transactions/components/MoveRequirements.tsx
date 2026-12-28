import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  SxProps,
} from '@mui/material';
import { ReactNode } from 'react';

import { useGoToTab } from '@/components/layout/TabNavigationContext';
import { fill } from '@/features/financial-profile/utils/format';
import { useFinancialProfile } from '@/hooks/api/useFinancialProfile';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type { Asset } from '@/types/asset';
import { ExpenseType } from '@/types/common';
import {
  getMissingRequirements,
  MissingRequirement,
  MoveType,
} from '@/utils/moveRequirements';

interface MoveRequirementsProps {
  type: MoveType;
  assets: Asset[];
  onCancel: () => void;
  /** The rest of the form, shown once nothing is missing. */
  children: ReactNode;
}

/** Shows what is missing instead of the form it wraps. */
export const MoveRequirements = ({
  type,
  assets,
  onCancel,
  children,
}: MoveRequirementsProps) => {
  const { t } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();
  const goToTab = useGoToTab();
  const { data, isError, refetch } = useFinancialProfile();

  if (!data) {
    return isError ? (
      <Alert
        severity='error'
        action={
          <Button
            variant='text'
            color='inherit'
            size='small'
            onClick={() => refetch()}
          >
            {t('common.retry')}
          </Button>
        }
      >
        {t('profile.loadFailed')}
      </Alert>
    ) : (
      <Box sx={loadingSx}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  const missing = getMissingRequirements(
    type,
    !!data.profile,
    assets,
    displayCurrency
  );
  if (missing.length === 0) return children;

  const isSync = type === ExpenseType.SYNC;
  const describe = (item: MissingRequirement) => {
    if (item.kind === 'profile') return t('transactions.needProfile');
    if (item.kind === 'currency') {
      return fill(t('transactions.needSameCurrency'), {
        currencies: item.currencies.join(', '),
      });
    }
    if (isSync) return t('transactions.needOneAsset');
    return fill(t('transactions.needTwoAssets'), { count: item.count });
  };

  return (
    <Box sx={noticeSx}>
      <Alert severity='info'>
        <AlertTitle>
          {t(isSync ? 'transactions.syncNeeds' : 'transactions.transferNeeds')}
        </AlertTitle>
        <Box component='ul' sx={listSx}>
          {missing.map(item => (
            <li key={item.kind}>{describe(item)}</li>
          ))}
        </Box>
      </Alert>
      <Box sx={actionsSx}>
        <Button type='button' variant='text' onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button
          type='button'
          onClick={() => {
            onCancel();
            goToTab('profile');
          }}
        >
          {t('transactions.goToProfile')}
        </Button>
      </Box>
    </Box>
  );
};

const noticeSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const loadingSx: SxProps = {
  display: 'flex',
  justifyContent: 'center',
  py: 4,
};

const listSx: SxProps = { m: 0, pl: 2.5 };

const actionsSx: SxProps = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: 1,
};
