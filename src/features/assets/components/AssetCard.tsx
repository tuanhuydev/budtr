import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import SyncIcon from '@mui/icons-material/SyncOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Box, Chip, IconButton, Typography } from '@mui/material';
import { useState } from 'react';

import { HIDDEN_BALANCE_PATTERN } from '@/configs/constants';
import { tabularNums } from '@/configs/theme';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { formatMoney } from '@/shared/lib/money';
import { Asset, AssetType } from '@/types/asset';

interface AssetCardProps {
  asset: Asset;
  onEdit: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
  /** Shows a Sync button when given. */
  onSync?: (asset: Asset) => void;
  /** Counted in the profile's emergency fund. */
  inEmergencyFund?: boolean;
  /** Section-wide toggle; the card's own button overrides it until it changes. */
  showBalance?: boolean;
}

const ASSET_TYPE_COLOR: Record<
  AssetType,
  'success' | 'primary' | 'warning' | 'secondary'
> = {
  [AssetType.CASH]: 'success',
  [AssetType.BANK]: 'primary',
  [AssetType.INVESTMENT]: 'warning',
  [AssetType.PHYSICAL]: 'secondary',
  [AssetType.BALANCE]: 'primary',
  [AssetType.SAVING]: 'primary',
  [AssetType.GOLD]: 'warning',
};

export const AssetCard = ({
  asset,
  onEdit,
  onDelete,
  onSync,
  inEmergencyFund,
  showBalance: showAll = false,
}: AssetCardProps) => {
  const { t } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();
  const typeColor = ASSET_TYPE_COLOR[asset.type] ?? 'default';
  const [showBalance, setShowBalance] = useState(showAll);

  // Follow the parent's "show all" switch: adjust state while rendering
  // (react.dev: Adjusting some state when a prop changes).
  const [prevShowAll, setPrevShowAll] = useState(showAll);
  if (prevShowAll !== showAll) {
    setPrevShowAll(showAll);
    setShowBalance(showAll);
  }

  return (
    <Box sx={cardSx}>
      <Box sx={topRowSx}>
        <Box sx={chipsSx}>
          <Chip
            label={t(`assets.type.${asset.type}`)}
            color={typeColor}
            size='small'
            sx={{ fontWeight: 600 }}
          />
          {inEmergencyFund && (
            <Chip
              icon={<ShieldOutlinedIcon />}
              label={t('assets.inEmergencyFund')}
              variant='outlined'
              size='small'
            />
          )}
        </Box>
        <Box sx={actionsSx}>
          {onSync && (
            <IconButton
              size='small'
              aria-label={t('transactions.syncBalance')}
              title={t('transactions.syncBalance')}
              onClick={() => onSync(asset)}
            >
              <SyncIcon fontSize='small' />
            </IconButton>
          )}
          <IconButton
            size='small'
            aria-label={t('common.edit')}
            onClick={() => onEdit(asset)}
          >
            <EditOutlinedIcon fontSize='small' />
          </IconButton>
          <IconButton
            size='small'
            color='error'
            aria-label={t('common.delete')}
            onClick={() => onDelete(asset)}
          >
            <DeleteOutlineIcon fontSize='small' />
          </IconButton>
        </Box>
      </Box>

      <Typography variant='h6' sx={{ mt: 1, mb: 0.5 }}>
        {asset.name}
      </Typography>

      <Box sx={balanceRowSx}>
        <Typography
          variant='h5'
          component='p'
          noWrap
          aria-label={t('assets.currentBalance')}
          sx={balanceSx}
        >
          {showBalance
            ? formatMoney(
                asset.currentBalance,
                asset.currency || displayCurrency
              )
            : HIDDEN_BALANCE_PATTERN}
        </Typography>
        <IconButton
          size='small'
          onClick={() => setShowBalance(!showBalance)}
          aria-label={t(
            showBalance ? 'assets.hideBalance' : 'assets.showBalance'
          )}
        >
          {showBalance ? (
            <VisibilityOff fontSize='small' />
          ) : (
            <Visibility fontSize='small' />
          )}
        </IconButton>
      </Box>
      {asset.updatedAt && (
        <Typography component='p' sx={updatedSx}>
          {t('assets.updated')} {new Date(asset.updatedAt).toLocaleDateString()}
        </Typography>
      )}
    </Box>
  );
};

const cardSx = {
  p: 2,
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'background.paper',
  minWidth: 0,
};

const topRowSx = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
};

const chipsSx = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 0.75,
  minWidth: 0,
};

const actionsSx = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.5,
  flexShrink: 0,
};

const balanceRowSx = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
};

const balanceSx = { ...tabularNums, minWidth: 0 };

const updatedSx = {
  mt: 0.5,
  fontSize: 11,
  lineHeight: 1.3,
  color: 'text.disabled',
};
