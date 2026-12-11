import { Box, SxProps } from '@mui/material';
import { useState } from 'react';

import { WidgetSurfaceContext } from '@/components/ui/WidgetSurfaceContext';
import { Row } from '@/features/overview/components/Row';
import { useAssets } from '@/hooks/api/useAssets';
import {
  useProfileAnalysis,
  useProfileHealth,
} from '@/hooks/api/useFinancialProfile';
import type {
  FinancialProfile,
  ProfileSuggestions,
} from '@/types/financialProfile';

import { PROFILE_CURRENCY } from '../utils/format';
import { summarizeAssets } from '../utils/netWorth';

import { CashFlowCard, IncomeCard } from './CashFlowCards';
import { EditDialog, EditSection } from './EditDialog';
import { EmergencyCard, FreedomCard } from './GoalCards';
import { HealthLadderCard } from './HealthLadderCard';
import { NetWorthCard } from './NetWorthCard';
import { DebtCard, InsuranceCard } from './ProtectionCards';
import { BudgetCard, SpendingSplitCard } from './SpendingCards';

interface DashboardProps {
  profile: FinancialProfile;
  suggestions?: ProfileSuggestions;
}

export const Dashboard = ({ profile, suggestions }: DashboardProps) => {
  const { data: health } = useProfileHealth();
  const { data: analysis } = useProfileAnalysis();
  const { data: assets } = useAssets();
  const [editing, setEditing] = useState<EditSection | null>(null);

  return (
    <WidgetSurfaceContext.Provider value='flat'>
      <Box sx={GridSx}>
        <Box sx={{ bgcolor: 'background.paper' }}>
          <NetWorthCard profile={profile} />
        </Box>
        <Box sx={{ bgcolor: 'background.paper' }}>
          <HealthLadderCard health={health} />
        </Box>
        <Row
          left={
            <FreedomCard
              profile={profile}
              health={health}
              netWorth={
                assets &&
                // The profile is VND-only, so is the net worth it is judged by.
                (summarizeAssets(assets, PROFILE_CURRENCY).find(
                  s => s.currency === PROFILE_CURRENCY
                )?.total ??
                  0)
              }
              onEdit={() => setEditing('target')}
            />
          }
          right={
            <EmergencyCard
              profile={profile}
              health={health}
              assets={suggestions?.assets ?? []}
              onEdit={() => setEditing('foundation')}
            />
          }
        />
        <Row
          left={<CashFlowCard analysis={analysis} />}
          right={
            <IncomeCard
              profile={profile}
              monthlyIncome={health?.derived.monthlyIncome}
              suggestions={suggestions}
              onEdit={() => setEditing('income')}
            />
          }
        />
        <Row
          left={
            <BudgetCard
              analysis={analysis}
              onEdit={() => setEditing('spending')}
            />
          }
          right={<SpendingSplitCard profile={profile} />}
        />
        <Row
          left={
            <DebtCard profile={profile} onEdit={() => setEditing('debts')} />
          }
          right={
            <InsuranceCard
              profile={profile}
              onEdit={() => setEditing('foundation')}
            />
          }
        />
      </Box>
      {editing && (
        <EditDialog
          section={editing}
          profile={profile}
          suggestions={suggestions}
          onClose={() => setEditing(null)}
        />
      )}
    </WidgetSurfaceContext.Provider>
  );
};

// Styles
const GridSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1px',
  bgcolor: 'divider',
};
