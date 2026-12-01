import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  useMediaQuery,
} from '@mui/material';
import { FC } from 'react';
import { useForm } from 'react-hook-form';

import { PHONE } from '@/configs/theme';
import { useSaveFinancialProfile } from '@/hooks/api/useFinancialProfile';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { useShellService } from '@/hooks/useShellService';
import type {
  FinancialProfile,
  ProfileSuggestions,
} from '@/types/financialProfile';
import type { ToastService } from '@/types/shell';

import {
  fromFormValues,
  ProfileFormValues,
  profileSchema,
  toFormValues,
} from '../utils/formValues';

import {
  DebtFields,
  FoundationFields,
  IncomeFields,
  SectionProps,
  SpendingFields,
  TargetFields,
  ThresholdField,
} from './sections';

export type EditSection =
  | 'income'
  | 'target'
  | 'spending'
  | 'debts'
  | 'foundation';

const SECTIONS: Record<EditSection, FC<SectionProps>[]> = {
  income: [IncomeFields],
  target: [TargetFields],
  spending: [SpendingFields],
  debts: [DebtFields, ThresholdField],
  foundation: [FoundationFields],
};

interface EditDialogProps {
  section: EditSection;
  profile: FinancialProfile;
  suggestions?: ProfileSuggestions;
  onClose: () => void;
}

/**
 * Edits one part of the profile. The form holds all of it, so saving keeps the
 * parts that are not shown. Mount it only while open.
 */
export const EditDialog = ({
  section,
  profile,
  suggestions,
  onClose,
}: EditDialogProps) => {
  const { t } = useBudtrTranslation();
  const toast = useShellService<ToastService>('toast');
  const save = useSaveFinancialProfile();
  const fullScreen = useMediaQuery(PHONE);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(profile),
  });

  const onSubmit = form.handleSubmit(
    async values => {
      try {
        await save.mutateAsync(fromFormValues(values));
        toast?.success(t('profile.saved'));
        onClose();
      } catch {
        toast?.error(t('profile.saveFailed'));
      }
    },
    () => toast?.error(t('profile.checkFields'))
  );

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      fullScreen={fullScreen}
    >
      <Box
        component='form'
        noValidate
        onSubmit={onSubmit}
        sx={{ display: 'contents' }}
      >
        <DialogTitle>{t(`profile.edit.${section}`)}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {SECTIONS[section].map((Section, index) => (
              <Section key={index} form={form} suggestions={suggestions} />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant='text' type='button' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' variant='contained' loading={save.isPending}>
            {t('common.save')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
