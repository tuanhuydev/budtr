import { useTheme } from '@mui/material/styles';
import { BarChart } from '@mui/x-charts/BarChart';

import { ChartLegend } from '@/components/ui/ChartLegend';
import { WidgetCard } from '@/components/ui/WidgetCard';
import {
  bandXAxis,
  CHART_HEIGHT,
  chartSx,
  fullAmount,
  moneyYAxis,
} from '@/configs/chartTheme';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { fromMinor, sumMinor } from '@/shared/lib/money';
import type {
  FinancialProfile,
  ProfileAnalysis,
  ProfileSuggestions,
} from '@/types/financialProfile';

import { fill, formatMoney, PROFILE_CURRENCY } from '../utils/format';

import { EditButton, Hint, Line } from './shared';

export const CashFlowCard = ({ analysis }: { analysis?: ProfileAnalysis }) => {
  const { t } = useBudtrTranslation();
  const { palette } = useTheme();
  const monthly = analysis?.monthly ?? [];
  const series = (
    [
      ['income', palette.success.main],
      ['consumption', palette.error.main],
      ['invested', palette.info.main],
    ] as const
  ).map(([key, color]) => ({
    id: key,
    label: t(`profile.flow.${key}`),
    data: monthly.map(month => month[key]),
    color,
    valueFormatter: fullAmount,
  }));

  return (
    <WidgetCard
      title={t('profile.cashFlow')}
      subtitle={t('profile.completedMonths')}
      loading={!analysis}
      empty={!monthly.length}
    >
      <BarChart
        xAxis={[bandXAxis(monthly.map(m => m.month.slice(2)))]}
        yAxis={[moneyYAxis]}
        series={series}
        height={CHART_HEIGHT}
        borderRadius={4}
        grid={{ horizontal: true }}
        hideLegend
        sx={chartSx}
      />
      <ChartLegend
        items={series.map(s => ({
          id: s.id,
          label: s.label,
          color: s.color,
          shape: 'square',
        }))}
      />
    </WidgetCard>
  );
};

/** Differences smaller than this are not worth pointing out. */
const DRIFT = 0.05;

interface IncomeCardProps {
  profile: FinancialProfile;
  monthlyIncome?: number;
  suggestions?: ProfileSuggestions;
  onEdit: () => void;
}

export const IncomeCard = ({
  profile,
  monthlyIncome,
  suggestions,
  onEdit,
}: IncomeCardProps) => {
  const { t } = useBudtrTranslation();
  const drifted = (suggestions?.incomes ?? []).filter(suggestion => {
    if (suggestion.frequency !== 'monthly') return false;
    const saved = fromMinor(
      sumMinor(
        profile.incomes
          .filter(i => i.kind === suggestion.kind && i.frequency === 'monthly')
          .map(i => i.amount),
        PROFILE_CURRENCY
      ),
      PROFILE_CURRENCY
    );
    return saved > 0 && Math.abs(suggestion.amount / saved - 1) > DRIFT;
  });

  return (
    <WidgetCard
      title={t('profile.income')}
      action={<EditButton onClick={onEdit} />}
    >
      {profile.incomes.map(income => (
        <Line
          key={income.id}
          label={
            <>
              {income.name}
              <Hint>
                {t(`profile.frequency.${income.frequency}`)}
                {income.stable ? ` · ${t('profile.stable')}` : ''}
              </Hint>
            </>
          }
          value={formatMoney(income.amount)}
        />
      ))}
      {!profile.incomes.length && <Hint>{t('profile.noIncome')}</Hint>}
      {monthlyIncome !== undefined && (
        <Line
          label={t('profile.totalPerMonth')}
          value={formatMoney(monthlyIncome)}
        />
      )}
      {drifted.map(suggestion => (
        <Hint key={suggestion.category}>
          {fill(t('profile.incomeDrift'), {
            category: t(`categories.${suggestion.category}`),
            amount: formatMoney(suggestion.amount),
          })}
        </Hint>
      ))}
    </WidgetCard>
  );
};
