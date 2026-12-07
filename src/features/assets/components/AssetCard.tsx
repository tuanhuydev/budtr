import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Box, Chip, IconButton, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { HIDDEN_BALANCE_PATTERN } from '@/configs/constants';
import { tabularNums } from '@/configs/theme';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { Asset, AssetType } from '@/types/asset';

interface AssetCardProps {
  asset: Asset;
  onEdit: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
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
  inEmergencyFund,
  showBalance: showAll = false,
}: AssetCardProps) => {
  const { t } = useBudtrTranslation();
  const typeColor = ASSET_TYPE_COLOR[asset.type] ?? 'default';
  const [showBalance, setShowBalance] = useState(showAll);

  useEffect(() => setShowBalance(showAll), [showAll]);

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

      <Box sx={balanceContainerSx}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='caption' component='p' color='text.secondary'>
            {t('assets.currentBalance')}
          </Typography>
          <Typography variant='h5' component='p' sx={tabularNums}>
            {showBalance
              ? `${asset.currentBalance.toLocaleString()} ${asset.currency || 'VND'}`
              : HIDDEN_BALANCE_PATTERN}
          </Typography>
        </Box>
        <Box sx={metaSx}>
          {asset.updatedAt && (
            <Typography variant='caption' color='text.secondary'>
              {t('assets.updated')}{' '}
              {new Date(asset.updatedAt).toLocaleDateString()}
            </Typography>
          )}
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
      </Box>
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

const balanceContainerSx = {
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: 1,
};

const metaSx = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  flexShrink: 0,
};
