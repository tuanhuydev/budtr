import { Box, LinearProgress, SxProps } from '@mui/material';

import { WidgetCard } from '@/components/ui/WidgetCard';
import { useBudtrTranslation } from '@/hooks/useI18n';
import type {
  FinancialProfile,
  FundAsset,
  ProfileHealth,
} from '@/types/financialProfile';

import { fill, formatMoney, formatMonths } from '../utils/format';
import { toPercent } from '../utils/formValues';

import { BigNumber, EditButton, Hint, Line } from './shared';

interface FreedomCardProps {
  profile: FinancialProfile;
  health?: ProfileHealth;
  /** Total of all assets, from the Net worth section. */
  netWorth?: number;
  onEdit: () => void;
}

export const FreedomCard = ({
  profile,
  health,
  netWorth,
  onEdit,
}: FreedomCardProps) => {
  const { t } = useBudtrTranslation();
  const freedomNumber = health?.derived.freedomNumber ?? null;
  const covered =
    freedomNumber && netWorth !== undefined
      ? Math.min(netWorth / freedomNumber, 1)
      : null;
  const target = profile.expectation.targetAnnualSpend;
  const actual = health?.derived.actualAnnualSpend ?? null;
  const difference =
    target && actual ? Math.round((actual / target - 1) * 100) : null;

  return (
    <WidgetCard
      title={t('profile.freedomNumber')}
      loading={!health}
      action={<EditButton onClick={onEdit} />}
    >
      <BigNumber>{formatMoney(freedomNumber)}</BigNumber>
      <Hint>
        {target === null
          ? t('profile.noTarget')
          : fill(t('profile.freedomDetail'), {
              target: formatMoney(target),
              rate: toPercent(profile.expectation.withdrawalRate),
            })}
      </Hint>
      {covered !== null && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant='determinate'
            aria-label={t('profile.netWorthCovers')}
            value={covered * 100}
            sx={{ height: 8, borderRadius: 1 }}
          />
          <Line
            label={t('profile.netWorthCovers')}
            value={`${(covered * 100).toLocaleString(undefined, {
              maximumFractionDigits: 1,
            })}%`}
          />
        </Box>
      )}
      <Box sx={{ mt: 2 }}>
        <Line
          label={t('profile.actualAnnualSpend')}
          value={formatMoney(actual)}
        />
        {difference !== null && (
          <Hint>
            {fill(
              t(difference > 0 ? 'profile.aboveTarget' : 'profile.belowTarget'),
              { percent: Math.abs(difference) }
            )}
          </Hint>
        )}
      </Box>
    </WidgetCard>
  );
};

/** The bar ends at 12 months; marks sit at the 3 and 6 month thresholds. */
const SCALE_MONTHS = 12;

interface EmergencyCardProps {
  profile: FinancialProfile;
  health?: ProfileHealth;
  assets: FundAsset[];
  onEdit: () => void;
}

export const EmergencyCard = ({
  profile,
  health,
  assets,
  onEdit,
}: EmergencyCardProps) => {
  const { t } = useBudtrTranslation();
  const months = health?.derived.emergencyMonths ?? null;
  const ids = profile.foundation.emergencyFundAssetIds;
  const chosen = assets.filter(asset => ids?.includes(asset.id));
  const status = health?.ladder.foundation.items.emergency ?? 'unknown';
  const updated = health?.derived.fundUpdatedAt;

  return (
    <WidgetCard
      title={t('profile.emergencyFund')}
      loading={!health}
      action={<EditButton onClick={onEdit} label={t('profile.chooseAssets')} />}
    >
      <BigNumber>
        {months === null
          ? '—'
          : `${formatMonths(months)} ${t('profile.months')}`}
      </BigNumber>
      <Box sx={BarSx}>
        <LinearProgress
          variant='determinate'
          aria-label={t('profile.emergencyFund')}
          value={Math.min(((months ?? 0) / SCALE_MONTHS) * 100, 100)}
          color={
            status === 'green'
              ? 'success'
              : status === 'yellow'
                ? 'warning'
                : 'error'
          }
          sx={{ height: 8, borderRadius: 1 }}
        />
        {[3, 6].map(mark => (
          <Box
            key={mark}
            sx={{ ...MarkSx, left: `${(mark / SCALE_MONTHS) * 100}%` }}
          />
        ))}
      </Box>
      <Hint>{t('profile.emergencyHint')}</Hint>
      <Box sx={{ mt: 1 }}>
        {chosen.map(asset => (
          <Line
            key={asset.id}
            label={asset.name}
            value={formatMoney(asset.currentBalance)}
          />
        ))}
        <Line
          label={t('profile.essentialPerMonth')}
          value={formatMoney(health?.derived.essentialMonthly ?? null)}
        />
        {ids === null && <Hint>{t('profile.notDeclared')}</Hint>}
        {updated && (
          <Hint>
            {t('profile.oldestBalance')}{' '}
            {new Date(updated).toLocaleDateString()}
          </Hint>
        )}
      </Box>
    </WidgetCard>
  );
};

const BarSx: SxProps = { position: 'relative', my: 1 };
const MarkSx: SxProps = {
  position: 'absolute',
  top: -3,
  bottom: -3,
  width: '2px',
  bgcolor: 'text.secondary',
};
