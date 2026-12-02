import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Step,
  StepLabel,
  Stepper,
  SxProps,
  Typography,
} from '@mui/material';
import type { i18n } from 'i18next';
import { FC, useState } from 'react';
import { FieldPath, useForm } from 'react-hook-form';

import { useSaveFinancialProfile } from '@/hooks/api/useFinancialProfile';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { getShellService, useShellService } from '@/hooks/useShellService';
import type { ProfileSuggestions } from '@/types/financialProfile';
import type { ToastService } from '@/types/shell';

import { fill } from '../utils/format';
import {
  draftFromSuggestions,
  fromFormValues,
  ProfileFormValues,
  profileSchema,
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

const STEPS: Array<{
  id: string;
  fields: FieldPath<ProfileFormValues>[];
  sections: FC<SectionProps>[];
}> = [
  { id: 'income', fields: ['incomes'], sections: [IncomeFields] },
  {
    id: 'spending',
    fields: ['targetAnnualSpend', 'withdrawalRatePct', 'plannedSpending'],
    sections: [TargetFields, SpendingFields],
  },
  {
    id: 'debts',
    fields: ['debtState', 'debts', 'highInterestPct'],
    sections: [DebtFields, ThresholdField],
  },
  {
    id: 'foundation',
    fields: ['fundIds', 'insurance'],
    sections: [FoundationFields],
  },
];

export const Onboarding = ({
  suggestions,
}: {
  suggestions: ProfileSuggestions;
}) => {
  const { t } = useBudtrTranslation();
  const toast = useShellService<ToastService>('toast');
  const save = useSaveFinancialProfile();
  const [step, setStep] = useState(0);
  // Taken once: a later refetch must not overwrite what the user typed.
  // t() is not ready on a first render, so the saved names ask i18n directly.
  const [initial] = useState(() => {
    const i18nInstance = getShellService<i18n>('i18n');
    return draftFromSuggestions(
      suggestions,
      category => i18nInstance?.t(`budtr:categories.${category}`) ?? category
    );
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial,
  });
  const last = step === STEPS.length - 1;
  const current = STEPS[step];

  const next = async () => {
    if (await form.trigger(current.fields)) setStep(step + 1);
  };

  const confirm = form.handleSubmit(
    async values => {
      try {
        await save.mutateAsync(fromFormValues(values));
        toast?.success(t('profile.saved'));
      } catch {
        toast?.error(t('profile.saveFailed'));
      }
    },
    () => toast?.error(t('profile.checkFields'))
  );

  return (
    <Box sx={RootSx}>
      <Box>
        <Typography component='h2' variant='h2'>
          {t('profile.setupTitle')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {fill(t('profile.setupHint'), { months: suggestions.monthsUsed })}
        </Typography>
      </Box>
      {suggestions.lowConfidence && (
        <Alert severity='warning'>{t('profile.lowConfidence')}</Alert>
      )}
      <Stepper activeStep={step} alternativeLabel>
        {STEPS.map(item => (
          <Step key={item.id}>
            <StepLabel>{t(`profile.steps.${item.id}`)}</StepLabel>
          </Step>
        ))}
      </Stepper>
      {current.sections.map((Section, index) => (
        <Section
          key={`${current.id}-${index}`}
          form={form}
          suggestions={suggestions}
        />
      ))}
      <Box sx={ActionsSx}>
        <Button
          variant='text'
          type='button'
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          {t('profile.back')}
        </Button>
        {/* Keys stop a click on Next from landing on Confirm. */}
        {last ? (
          <Button
            key='confirm'
            variant='contained'
            type='button'
            loading={save.isPending}
            onClick={() => confirm()}
          >
            {t('profile.confirm')}
          </Button>
        ) : (
          <Button key='next' variant='contained' type='button' onClick={next}>
            {t('profile.next')}
          </Button>
        )}
      </Box>
    </Box>
  );
};

// Styles
const RootSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
  p: { xs: 2, sm: 3 },
  maxWidth: 760,
  mx: 'auto',
};
const ActionsSx: SxProps = {
  display: 'flex',
  justifyContent: 'space-between',
};
