import AddIcon from '@mui/icons-material/Add';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Box,
  Button,
  ButtonBase,
  Checkbox,
  FormControlLabel,
  SxProps,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';

import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { AssetIcon } from '@/components/icons/TabIcons';
import { ChartLegend } from '@/components/ui/ChartLegend';
import { WidgetCard } from '@/components/ui/WidgetCard';
import { HIDDEN_BALANCE_PATTERN, SYNC_ENABLED } from '@/configs/constants';
import { AssetCard } from '@/features/assets/components/AssetCard';
import type { AssetSaveData } from '@/features/assets/components/AssetForm';
import { AssetFormDialog } from '@/features/assets/components/AssetFormDialog';
import { SyncDialog } from '@/features/transactions/components/SyncDialog';
import {
  useAssets,
  useCreateAsset,
  useDeleteAsset,
  useUpdateAsset,
} from '@/hooks/api/useAssets';
import { useSaveFinancialProfile } from '@/hooks/api/useFinancialProfile';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { useShellService } from '@/hooks/useShellService';
import { Asset, AssetType } from '@/types/asset';
import type { FinancialProfile } from '@/types/financialProfile';
import type { ToastService } from '@/types/shell';
import { isBalanceUnchanged } from '@/utils/assetBalance';

import { fill, formatMoney } from '../utils/format';
import {
  EMERGENCY_FUND_TYPES,
  formatShare,
  PRESELECTED_FUND_TYPES,
  summarizeAssets,
  toggleFundId,
  withFundIds,
} from '../utils/netWorth';

import { BigNumber, Hint } from './shared';

/** Theme palette keys, so the bar follows light and dark mode. */
const TYPE_COLOR: Record<AssetType, string> = {
  [AssetType.INVESTMENT]: 'warning.main',
  [AssetType.SAVING]: 'primary.main',
  [AssetType.GOLD]: 'warning.light',
  [AssetType.BANK]: 'primary.light',
  [AssetType.BALANCE]: 'info.main',
  [AssetType.CASH]: 'success.main',
  [AssetType.PHYSICAL]: 'secondary.main',
};

/** Cards shown on a phone before "Show all". */
const PHONE_LIMIT = 3;

interface NetWorthCardProps {
  /** `null` while onboarding: no fund to tag assets into yet. */
  profile: FinancialProfile | null;
}

export const NetWorthCard = ({ profile }: NetWorthCardProps) => {
  const { t } = useBudtrTranslation();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const toast = useShellService<ToastService>('toast');

  const { data: assets = [], isLoading } = useAssets();
  const createAsset = useCreateAsset();
  const updateAsset = useUpdateAsset();
  const deleteAsset = useDeleteAsset();
  const saveProfile = useSaveFinancialProfile();

  const [showBalances, setShowBalances] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [syncAsset, setSyncAsset] = useState<Asset | null>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  /** `null` until the user touches the checkbox; then their choice. */
  const [fundChoice, setFundChoice] = useState<boolean | null>(null);

  const fundIds = profile?.foundation.emergencyFundAssetIds ?? null;
  const [displayCurrency] = useDisplayCurrency();
  // One block per currency: balances in different currencies are not added.
  const summaries = summarizeAssets(assets, displayCurrency);
  const visible = phone && !showAll ? assets.slice(0, PHONE_LIMIT) : assets;

  const inFund = (type: AssetType) =>
    fundChoice ??
    (selected
      ? (fundIds?.includes(selected.id) ?? false)
      : PRESELECTED_FUND_TYPES.has(type));

  const openForm = (asset: Asset | null) => {
    setSelected(asset);
    setFundChoice(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setSelected(null);
  };

  const handleSave = async (data: AssetSaveData) => {
    let saved: Asset;
    try {
      saved = selected
        ? await updateAsset.mutateAsync({
            id: selected.id,
            ...data,
            // Left out when untouched: the API rejects a negative balance, and
            // the one shown here may be older than the saved one.
            currentBalance: isBalanceUnchanged(
              data.currentBalance,
              data.currency,
              selected
            )
              ? undefined
              : data.currentBalance,
          })
        : await createAsset.mutateAsync(data);
    } catch {
      toast?.error(t(selected ? 'assets.updateFailed' : 'assets.createFailed'));
      return;
    }
    toast?.success(
      t(selected ? 'assets.updateSuccess' : 'assets.createSuccess')
    );
    closeForm();

    if (!profile) return;
    const include = EMERGENCY_FUND_TYPES.has(data.type) && inFund(data.type);
    const next = toggleFundId(fundIds, saved.id, include);
    if (next === fundIds) return;
    try {
      await saveProfile.mutateAsync(withFundIds(profile, next));
    } catch {
      toast?.error(t('assets.fundSaveFailed'));
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    try {
      await deleteAsset.mutateAsync(selected.id);
      toast?.success(t('assets.deleteSuccess'));
    } catch {
      toast?.error(t('assets.deleteFailed'));
    } finally {
      setDeleteOpen(false);
      setSelected(null);
    }
  };

  const fundField = (type: AssetType) =>
    profile && EMERGENCY_FUND_TYPES.has(type) ? (
      <Box>
        <FormControlLabel
          label={t('assets.useInEmergency')}
          control={
            <Checkbox
              checked={inFund(type)}
              onChange={event => setFundChoice(event.target.checked)}
            />
          }
        />
        <Hint>{t('assets.useInEmergencyHint')}</Hint>
      </Box>
    ) : null;

  const actions = (
    <>
      {assets.length > 0 && (
        <Button
          variant='outlined'
          color='inherit'
          startIcon={showBalances ? <VisibilityOff /> : <Visibility />}
          onClick={() => setShowBalances(!showBalances)}
        >
          {t(showBalances ? 'assets.hideBalances' : 'assets.showBalances')}
        </Button>
      )}
      <Button startIcon={<AddIcon />} onClick={() => openForm(null)}>
        {t('assets.addAsset')}
      </Button>
    </>
  );

  const empty = !isLoading && assets.length === 0;

  return (
    <>
      <WidgetCard
        title={t('assets.netWorth')}
        subtitle={
          empty
            ? t('assets.noAssets')
            : fill(t('assets.assetCount'), { count: assets.length })
        }
        action={actions}
        loading={isLoading}
      >
        {empty ? (
          <Box sx={EmptySx}>
            <Box sx={EmptyIconSx}>
              <AssetIcon sx={{ fontSize: 24 }} />
            </Box>
            <Typography variant='h3' component='p'>
              {t('assets.emptyTitle')}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t('assets.emptyBody')}
            </Typography>
          </Box>
        ) : (
          <>
            {summaries.map(({ currency, total, shares }) => (
              <Box key={currency} sx={{ mb: 1.5 }}>
                <Hint>
                  {t('assets.totalBalance')}
                  {summaries.length > 1 ? ` · ${currency}` : ''}
                </Hint>
                <BigNumber>
                  {showBalances
                    ? formatMoney(total, currency)
                    : HIDDEN_BALANCE_PATTERN}
                </BigNumber>
                <Box
                  sx={BarSx}
                  role='img'
                  aria-label={shares
                    .map(
                      s =>
                        `${t(`assets.type.${s.type}`)} ${formatShare(s.share)}`
                    )
                    .join(', ')}
                >
                  {shares.map(s => (
                    <Box
                      key={s.type}
                      sx={{ flexGrow: s.share, bgcolor: TYPE_COLOR[s.type] }}
                    />
                  ))}
                </Box>
                <ChartLegend
                  items={shares.map(s => ({
                    id: s.type,
                    label: `${t(`assets.type.${s.type}`)} ${formatShare(s.share)}`,
                    color: TYPE_COLOR[s.type],
                  }))}
                />
              </Box>
            ))}
            <Box sx={GridSx}>
              {visible.map(asset => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  showBalance={showBalances}
                  inEmergencyFund={fundIds?.includes(asset.id)}
                  onEdit={a => openForm(a)}
                  onSync={
                    SYNC_ENABLED
                      ? a => {
                          setSyncAsset(a);
                          setSyncOpen(true);
                        }
                      : undefined
                  }
                  onDelete={a => {
                    setSelected(a);
                    setDeleteOpen(true);
                  }}
                />
              ))}
              {!phone && (
                <ButtonBase sx={AddTileSx} onClick={() => openForm(null)}>
                  <AddIcon />
                  <Typography variant='h3' component='span'>
                    {t('assets.addAsset')}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {t('assets.addAssetHint')}
                  </Typography>
                </ButtonBase>
              )}
            </Box>
            {phone && assets.length > PHONE_LIMIT && (
              <Button
                variant='text'
                fullWidth
                sx={{ mt: 1 }}
                onClick={() => setShowAll(!showAll)}
              >
                {showAll
                  ? t('assets.showFewer')
                  : fill(t('assets.showAll'), { count: assets.length })}
              </Button>
            )}
          </>
        )}
      </WidgetCard>

      <AssetFormDialog
        open={formOpen}
        asset={selected}
        onSave={handleSave}
        onClose={closeForm}
        extra={fundField}
      />
      <SyncDialog
        open={syncOpen}
        asset={syncAsset}
        assets={assets}
        onClose={() => setSyncOpen(false)}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        title={t('assets.confirmDelete')}
        message={t('assets.deleteConfirmMessage')}
        onConfirm={handleDelete}
        onClose={() => {
          setDeleteOpen(false);
          setSelected(null);
        }}
      />
    </>
  );
};

// Styles
const BarSx: SxProps = {
  display: 'flex',
  gap: '2px',
  height: 12,
  borderRadius: 1,
  overflow: 'hidden',
  mt: 2,
  mb: 1.5,
};

const GridSx: SxProps = {
  display: 'grid',
  gridTemplateColumns: {
    xs: '1fr',
    sm: 'repeat(2, minmax(0, 1fr))',
    lg: 'repeat(3, minmax(0, 1fr))',
  },
  gap: 2,
  mt: 3,
};

const AddTileSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0.5,
  minHeight: 140,
  p: 2,
  borderRadius: 2,
  border: '1px dashed',
  borderColor: 'divider',
  bgcolor: 'background.default',
  color: 'text.primary',
  textAlign: 'center',
  '&:hover': { borderColor: 'text.secondary' },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
};

const EmptySx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1,
  py: 5,
  px: 2,
  border: '1px dashed',
  borderColor: 'divider',
  borderRadius: 2,
  textAlign: 'center',
};

const EmptyIconSx: SxProps = {
  display: 'grid',
  placeItems: 'center',
  width: 48,
  height: 48,
  borderRadius: '50%',
  bgcolor: 'action.hover',
  color: 'text.secondary',
  mb: 1,
};
