import { Chip } from '@mui/material';

import { WidgetCard } from '@/components/ui/WidgetCard';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type { FinancialProfile } from '@/types/financialProfile';

import { fill, formatMoney } from '../utils/format';
import { toPercent } from '../utils/formValues';

import { EditButton, Hint, Line, toneSx } from './shared';

interface CardProps {
  profile: FinancialProfile;
  onEdit: () => void;
}

export const DebtCard = ({ profile, onEdit }: CardProps) => {
  const { t } = useBudtrTranslation();
  const { debts } = profile;
  const threshold = profile.assumptions.highInterestThreshold;

  return (
    <WidgetCard
      title={t('profile.debts')}
      action={<EditButton onClick={onEdit} />}
    >
      {debts === null && <Hint>{t('profile.notDeclared')}</Hint>}
      {debts?.length === 0 && <Hint>{t('profile.debtState.none')}</Hint>}
      {debts?.map(debt => (
        <Line
          key={debt.id}
          label={
            <>
              {debt.name}{' '}
              {debt.balance > 0 && debt.annualRate >= threshold && (
                <Chip
                  size='small'
                  variant='outlined'
                  sx={toneSx('error.main')}
                  label={t('profile.highInterest')}
                />
              )}
              <Hint>
                {toPercent(debt.annualRate)}% · {t('profile.minPayment')}{' '}
                {formatMoney(debt.minMonthlyPayment)}
              </Hint>
            </>
          }
          value={formatMoney(debt.balance)}
        />
      ))}
      <Hint>
        {fill(t('profile.thresholdDetail'), { rate: toPercent(threshold) })}
      </Hint>
    </WidgetCard>
  );
};

export const InsuranceCard = ({ profile, onEdit }: CardProps) => {
  const { t } = useBudtrTranslation();
  const insured = profile.foundation.hasHealthInsurance;

  return (
    <WidgetCard
      title={t('profile.healthInsurance')}
      action={<EditButton onClick={onEdit} />}
    >
      <Chip
        variant='outlined'
        sx={toneSx(
          insured === null
            ? 'text.secondary'
            : insured
              ? 'success.main'
              : 'error.main'
        )}
        label={t(
          `profile.insurance.${insured === null ? 'unknown' : insured ? 'yes' : 'no'}`
        )}
      />
    </WidgetCard>
  );
};
