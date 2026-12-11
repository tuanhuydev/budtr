import { Box, Chip, LinearProgress, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { PieChart } from '@mui/x-charts/PieChart';

import { ChartLegend } from '@/components/ui/ChartLegend';
import { WidgetCard } from '@/components/ui/WidgetCard';
import { CHART_HEIGHT, fullAmount } from '@/configs/chartTheme';
import { tabularNums } from '@/configs/theme';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { fromMinor, sumMinor } from '@/shared/lib/money';
import type {
  FinancialProfile,
  ProfileAnalysis,
} from '@/types/financialProfile';

import { formatMoney, PROFILE_CURRENCY } from '../utils/format';

import { EditButton, Hint, Line } from './shared';

interface BudgetCardProps {
  analysis?: ProfileAnalysis;
  onEdit: () => void;
}

export const BudgetCard = ({ analysis, onEdit }: BudgetCardProps) => {
  const { t } = useBudtrTranslation();
  const rows = analysis?.categories ?? [];

  return (
    <WidgetCard
      title={t('profile.plannedVsActual')}
      subtitle={t('profile.monthlyAverage')}
      loading={!analysis}
      empty={!rows.length}
      action={<EditButton onClick={onEdit} />}
    >
      {rows.map(row => {
        const over = row.planned !== null && row.actualMonthly > row.planned;
        const ratio = row.planned
          ? Math.min((row.actualMonthly / row.planned) * 100, 100)
          : row.actualMonthly > 0
            ? 100
            : 0;
        return (
          <Box key={row.category} sx={{ mb: 1.5 }}>
            <Line
              label={
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  {t(`categories.${row.category}`)}
                  <Chip
                    size='small'
                    label={
                      row.kind
                        ? t(`profile.spendingKind.${row.kind}`)
                        : t('profile.noPlan')
                    }
                  />
                  {over && (
                    <Typography variant='caption' color='error'>
                      {t('profile.over')}
                    </Typography>
                  )}
                </Box>
              }
              value={
                <Typography variant='caption' sx={tabularNums}>
                  {row.actualMonthly.toLocaleString()} /{' '}
                  {row.planned === null ? '—' : row.planned.toLocaleString()}
                </Typography>
              }
            />
            <LinearProgress
              variant='determinate'
              aria-label={t(`categories.${row.category}`)}
              value={ratio}
              color={
                row.planned === null ? 'inherit' : over ? 'error' : 'success'
              }
              sx={{ height: 6, borderRadius: 1 }}
            />
          </Box>
        );
      })}
    </WidgetCard>
  );
};

export const SpendingSplitCard = ({
  profile,
}: {
  profile: FinancialProfile;
}) => {
  const { palette } = useTheme();
  const { t } = useBudtrTranslation();
  const data = (
    [
      ['essential', palette.info.main],
      ['discretionary', '#D9A441'],
    ] as const
  ).map(([kind, color]) => ({
    id: kind,
    label: t(`profile.spendingKind.${kind}`),
    color,
    value: fromMinor(
      sumMinor(
        profile.plannedSpending
          .filter(line => line.kind === kind)
          .map(line => line.monthlyAmount),
        PROFILE_CURRENCY
      ),
      PROFILE_CURRENCY
    ),
  }));
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <WidgetCard title={t('profile.spendingSplit')} empty={!total}>
      <PieChart
        height={CHART_HEIGHT}
        series={[
          {
            data,
            innerRadius: '60%',
            valueFormatter: item => fullAmount(item.value),
          },
        ]}
        hideLegend
      />
      <ChartLegend
        centered
        items={data.map(item => ({
          id: item.id,
          label: item.label,
          color: item.color,
        }))}
      />
      <Box sx={{ mt: 1 }}>
        {data.map(item => (
          <Line
            key={item.id}
            label={item.label}
            value={formatMoney(item.value)}
          />
        ))}
        <Hint>{t('profile.plannedPerMonth')}</Hint>
      </Box>
    </WidgetCard>
  );
};
