import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { ReactNode } from 'react';

import { useBudtrTranslation } from '@/hooks/useI18n';
import type { Asset, AssetType } from '@/types/asset';

import { AssetForm, type AssetSaveData } from './AssetForm';

interface AssetFormDialogProps {
  open: boolean;
  asset: Asset | null;
  onSave: (data: AssetSaveData) => Promise<void>;
  onClose: () => void;
  extra?: (type: AssetType) => ReactNode;
}

export const AssetFormDialog = ({
  open,
  asset,
  onSave,
  onClose,
  extra,
}: AssetFormDialogProps) => {
  const { t } = useBudtrTranslation();

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>
        {asset ? t('assets.editAsset') : t('assets.createAsset')}
      </DialogTitle>
      <DialogContent>
        <AssetForm
          // Reset the form by identity, not by effect (react.dev: Resetting state with a key).
          key={asset?.id ?? 'new'}
          asset={asset}
          onSave={onSave}
          onCancel={onClose}
          extra={extra}
        />
      </DialogContent>
    </Dialog>
  );
};
