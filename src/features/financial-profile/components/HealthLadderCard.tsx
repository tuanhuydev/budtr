import { Alert, Box, SxProps, Typography } from '@mui/material';

import { WidgetCard } from '@/components/ui/WidgetCard';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type { ProfileHealth } from '@/types/financialProfile';

import { fill } from '../utils/format';

import { Hint, StatusChip } from './shared';

export const HealthLadderCard = ({ health }: { health?: ProfileHealth }) => {
  const { t } = useBudtrTranslation();

  if (!health) return <WidgetCard title={t('profile.ladderTitle')} loading />;

  const { ladder, completeness } = health;
  const { items } = ladder.foundation;
  const steps = [
    {
      id: 'tracking',
      status: ladder.tracking.status,
      detail: fill(t('profile.trackingDetail'), {
        months: ladder.tracking.months,
      }),
    },
    {
      id: 'goal',
      status: ladder.goal.status,
      detail: [
        t(ladder.goal.hasIncome ? 'profile.hasIncome' : 'profile.noIncome'),
        t(ladder.goal.hasTarget ? 'profile.hasTarget' : 'profile.noTarget'),
      ].join(', '),
    },
    {
      id: 'foundation',
      status: ladder.foundation.status,
      detail: (['debt', 'emergency', 'insurance'] as const)
        .map(
          key =>
            `${t(`profile.items.${key}`)}: ${t(`profile.status.${items[key]}`)}`
        )
        .join(' · '),
    },
    {
      id: 'investing',
      status: ladder.investing.status,
      detail: t('profile.investingDetail'),
    },
  ];

  return (
    <WidgetCard
      title={t('profile.ladderTitle')}
      action={
        <Typography variant='caption' color='text.secondary'>
          {t('profile.completeness')} {completeness.filled}/{completeness.total}
        </Typography>
      }
    >
      <Box component='ol' sx={GridSx}>
        {steps.map((step, index) => (
          <Box component='li' key={step.id}>
            <StatusChip status={step.status} />
            <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
              {index + 1}. {t(`profile.ladder.${step.id}`)}
            </Typography>
            <Hint>{step.detail}</Hint>
          </Box>
        ))}
      </Box>
      {ladder.investing.warnings.length > 0 && (
        <Alert severity='warning' sx={{ mt: 2 }}>
          {t('profile.beforeInvesting')}{' '}
          {ladder.investing.warnings
            .map(warning => t(`profile.warnings.${warning}`))
            .join('; ')}
          .
        </Alert>
      )}
      {completeness.missing.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <Hint>
            {t('profile.missing')}:{' '}
            {completeness.missing
              .map(item => t(`profile.completenessItems.${item}`))
              .join(', ')}
          </Hint>
        </Box>
      )}
    </WidgetCard>
  );
};

const GridSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 2,
  m: 0,
  p: 0,
  listStyle: 'none',
};
