import { QueryClient } from '@tanstack/react-query';
import { expect, it } from 'vitest';

import { refreshAfterSave } from './useTransactions';

it('refreshes the charts after a transaction changes', () => {
  const queryClient = new QueryClient();
  const spendingTrends = ['charts', 'spending_trends', 'USD'];
  queryClient.setQueryData(spendingTrends, {});

  refreshAfterSave(queryClient);

  expect(queryClient.getQueryState(spendingTrends)?.isInvalidated).toBe(true);
});
