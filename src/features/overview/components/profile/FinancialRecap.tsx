import { Box, LinearProgress, SxProps, Theme, Typography } from '@mui/material';
import { ReactNode } from 'react';

import { useGoToTab } from '@/components/layout/TabNavigationContext';
import { WidgetCard } from '@/components/ui/WidgetCard';
import { WidgetError } from '@/components/ui/WidgetError';
import { washBg } from '@/configs/theme';
import { EmergencyBar } from '@/features/financial-profile/components/EmergencyBar';
import {
  BigNumber,
  EditButton,
  Hint,
  StatusChip,
} from '@/features/financial-profile/components/shared';
import {
  fill,
  formatMonths,
  PROFILE_CURRENCY,
} from '@/features/financial-profile/utils/format';
import { summarizeAssets } from '@/features/financial-profile/utils/netWorth';
import { useAssets } from '@/hooks/api/useAssets';
import {
  useFinancialProfile,
  useProfileHealth,
} from '@/hooks/api/useFinancialProfile';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type { Asset } from '@/types/asset';
import type { ProfileHealth } from '@/types/financialProfile';

import { freedomCoverage, nextStep } from '../../utils/financialRecap';

import { SetupPrompt } from './SetupPrompt';

export const FinancialRecap = () => {
  const { t } = useBudtrTranslation();
  const goToTab = useGoToTab();
  const profile = useFinancialProfile();
  const health = useProfileHealth();
  const assets = useAssets();

  const title = t('overview.recap.title');
  const openProfile = () => goToTab('profile');

  if (profile.data?.profile === null) {
    return (
      <WidgetCard title={title}>
        <SetupPrompt
          hint={t('overview.recap.setupHint')}
          action={t('overview.recap.setup')}
          onClick={openProfile}
        />
      </WidgetCard>
    );
  }
  if (profile.data && health.data && assets.data) {
    return (
      <WidgetCard
        title={title}
        action={
          <EditButton onClick={openProfile} label={t('overview.recap.open')} />
        }
      >
        <Recap health={health.data} assets={assets.data} />
      </WidgetCard>
    );
  }
  const failed = [profile, health, assets].filter(query => query.isError);
  if (failed.length > 0) {
    return (
      <WidgetCard title={title}>
        <WidgetError
          message={t('profile.loadFailed')}
          onRetry={() => failed.forEach(query => query.refetch())}
          minHeight={160}
        />
      </WidgetCard>
    );
  }
  return <WidgetCard title={title} loading />;
};

interface RecapProps {
  health: ProfileHealth;
  assets: Asset[];
}

const Recap = ({ health, assets }: RecapProps) => {
  const { t } = useBudtrTranslation();

  // The profile is VND-only, so other currencies are left out, not converted.
  const netWorth =
    summarizeAssets(assets, PROFILE_CURRENCY).find(
      total => total.currency === PROFILE_CURRENCY
    )?.total ?? 0;

  const { emergencyMonths, freedomNumber } = health.derived;
  const covered = freedomCoverage(netWorth, freedomNumber);
  const { emergency } = health.ladder.foundation.items;

  const step = nextStep(health);
  const reason = fill(t(`overview.recap.reasons.${step}`), {
    months: formatMonths(emergencyMonths ?? 0),
    items: health.completeness.missing
      .map(item => t(`profile.completenessItems.${item}`))
      .join(', '),
  });

  return (
    <Box sx={ContainerSx}>
      <Box sx={MetricsSx}>
        <Metric
          label={t('profile.emergencyFund')}
          aside={<StatusChip status={emergency} />}
        >
          <BigNumber>
            {emergencyMonths === null
              ? '—'
              : `${formatMonths(emergencyMonths)} ${t('profile.months')}`}
          </BigNumber>
          <EmergencyBar months={emergencyMonths} status={emergency} />
          <Hint>{t('overview.recap.fundGoal')}</Hint>
        </Metric>
        <Metric label={t('profile.freedomNumber')}>
          <BigNumber>
            {covered === null ? '—' : `${(covered * 100).toFixed(1)}%`}
          </BigNumber>
          <LinearProgress
            variant='determinate'
            aria-label={t('profile.freedomNumber')}
            value={(covered ?? 0) * 100}
            sx={{ height: 8, borderRadius: 1, my: 1 }}
          />
          <Hint>
            {t(
              covered === null
                ? 'overview.recap.noGoal'
                : 'overview.recap.covered'
            )}
          </Hint>
        </Metric>
      </Box>
      <Box sx={NextStepSx}>
        <Hint>{t('overview.recap.nextStep')}</Hint>
        <Typography variant='body1' sx={{ fontWeight: 600 }}>
          {t(`overview.recap.steps.${step}`)}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {reason}
        </Typography>
      </Box>
    </Box>
  );
};

interface MetricProps {
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}

const Metric = ({ label, aside, children }: MetricProps) => (
  <Box sx={MetricSx}>
    <Box sx={MetricHeaderSx}>
      <Typography component='h3' variant='body2' color='text.secondary'>
        {label}
      </Typography>
      {aside}
    </Box>
    {children}
  </Box>
);

// Styles
// Columns follow the widget's own width, so the dividers have to as well.
const SIDE_BY_SIDE = '@container (min-width: 480px)';

const ContainerSx: SxProps = {
  containerType: 'inline-size',
};

const MetricsSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  // Same track as the Plan check bars next to it.
  '& .MuiLinearProgress-root': { bgcolor: washBg },
  [SIDE_BY_SIDE]: { flexDirection: 'row' },
};

const MetricSx: SxProps = {
  minWidth: 0,
  py: 2,
  borderTop: '1px solid',
  borderColor: 'divider',
  '&:first-of-type': { pt: 0, borderTop: 0 },
  [SIDE_BY_SIDE]: {
    flex: '1 1 0',
    py: 0,
    px: 3,
    borderTop: 0,
    borderLeft: '1px solid',
    borderColor: 'divider',
    '&:first-of-type': { pl: 0, borderLeft: 0 },
    '&:last-of-type': { pr: 0 },
  },
};

const MetricHeaderSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  // Room for the chip, so the two numbers line up.
  minHeight: 32,
  mb: 1,
};

const NextStepSx: SxProps = {
  pt: 2,
  borderTop: '1px solid',
  borderColor: 'divider',
  [SIDE_BY_SIDE]: { mt: 3 },
};
