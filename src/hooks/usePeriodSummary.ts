import { useMemo } from 'react';

import { Period, CustomRange, getPeriodRange } from '@/utils/period';
import {
  computePeriodSummary,
  type PeriodSummary,
} from '@/utils/periodSummary';

import { useTransactions } from './api/useTransactions';

export type { PeriodSummary };

export const usePeriodSummary = (
  period: Period,
  today: Date,
  custom?: CustomRange
) => {
  const { start, end } = getPeriodRange(period, today, custom);
  const { data, isLoading } = useTransactions({
    startDate: start,
    endDate: end,
  });

  const summary = useMemo<PeriodSummary | null>(
    () => (data ? computePeriodSummary(data.transactions) : null),
    [data]
  );

  return { summary, isLoading };
};
