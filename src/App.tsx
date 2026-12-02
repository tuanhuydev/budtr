import { Box, Paper, SxProps } from '@mui/material';
import React, { useState } from 'react';

import { BudtrHeader } from './components/layout/BudtrHeader';
import { PageTabs } from './components/layout/PageTabs';
import { TabContainer } from './components/PageContainer';
import { QueryProvider } from './components/providers/QueryProvider';
import { ThemeProvider } from './components/providers/ThemeProvider';
import { AssetManagementLanding } from './features/assets/AssetManagementLanding';
import { FinancialProfileLanding } from './features/financial-profile/FinancialProfileLanding';
import { OverviewLanding } from './features/overview/OverviewLanding';
import { TransactionLanding } from './features/transactions/TransactionLanding';
import { useBudtrTranslation } from './hooks/useI18n';
import { getStorage, initStorage } from './utils/storage';
import { visuallyHidden } from './utils/visuallyHidden';

const TAB_IDS = ['overview', 'transactions', 'asset', 'profile'] as const;

const readStoredTab = () => getStorage(TAB_IDS.length).get('activeTab');

interface AppProps {
  /** Capability the shell issues for budtr's storage slice. */
  storageGrant?: string;
  /** Appbar element the shell lends the mounted app. */
  appBarSlot?: HTMLElement | null;
}

const Content: React.FC<Pick<AppProps, 'appBarSlot'>> = ({ appBarSlot }) => {
  const { t } = useBudtrTranslation();
  const [activeTab, setActiveTab] = useState<number>(readStoredTab);
  // Panels mount on first visit and stay mounted afterwards.
  const [visited, setVisited] = useState<Set<number>>(
    () => new Set([readStoredTab()])
  );

  const handleChange = (next: number) => {
    setActiveTab(next);
    setVisited(prev => new Set(prev).add(next));
    getStorage(TAB_IDS.length).set('activeTab', next);
  };

  const tabs = [
    { id: 'overview', label: t('tabs.overview'), content: <OverviewLanding /> },
    {
      id: 'transactions',
      label: t('tabs.transactions'),
      content: <TransactionLanding />,
    },
    {
      id: 'asset',
      label: t('tabs.asset'),
      content: <AssetManagementLanding />,
    },
    {
      id: 'profile',
      label: t('tabs.profile'),
      content: <FinancialProfileLanding />,
    },
  ];

  return (
    <Box sx={RootSx}>
      <Box component='h1' sx={visuallyHidden}>
        Budtr
      </Box>
      <BudtrHeader slot={appBarSlot} />
      <Paper variant='outlined' sx={ContentCardSx}>
        <PageTabs
          tabs={tabs}
          value={activeTab}
          onChange={handleChange}
          ariaLabel='Budtr'
        />
        {tabs.map((tab, index) => (
          <TabContainer
            key={tab.id}
            id={tab.id}
            value={activeTab}
            index={index}
          >
            {visited.has(index) ? tab.content : null}
          </TabContainer>
        ))}
      </Paper>
    </Box>
  );
};

const App: React.FC<AppProps> = ({ storageGrant, appBarSlot }) => {
  initStorage(storageGrant);
  return (
    <QueryProvider>
      <ThemeProvider>
        <Content appBarSlot={appBarSlot} />
      </ThemeProvider>
    </QueryProvider>
  );
};

export default App;

// Styles
const RootSx: SxProps = {
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  // The shell leaves the space under the app to us, so it scrolls with content.
  pb: 'var(--app-frame-bottom, 0px)',
};

const ContentCardSx: SxProps = {
  overflow: 'hidden',
};
