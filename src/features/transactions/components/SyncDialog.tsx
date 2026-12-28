import { Box, Dialog, DialogContent, DialogTitle } from '@mui/material';

import { useBudtrTranslation } from '@/hooks/useI18n';
import { useSaveTransaction } from '@/hooks/useSaveTransaction';
import type { Asset } from '@/types/asset';

import { SyncForm } from './SyncForm';

interface SyncDialogProps {
  open: boolean;
  /** Selected when the form opens. */
  asset: Asset | null;
  assets: Asset[];
  onClose: () => void;
}

/** The sync form on its own, started from an asset. */
export const SyncDialog = ({
  open,
  asset,
  assets,
  onClose,
}: SyncDialogProps) => {
  const { t } = useBudtrTranslation();
  const saveTransaction = useSaveTransaction();

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{t('transactions.syncBalance')}</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 1 }}>
          <SyncForm
            initial={{ source: asset?.id }}
            assets={assets}
            onSave={async data => {
              const saved = await saveTransaction(data);
              if (saved) onClose();
              return saved;
            }}
            onCancel={onClose}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};
