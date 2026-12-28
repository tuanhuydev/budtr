import {
  Alert,
  AlertTitle,
  Box,
  CircularProgress,
  Paper,
  SxProps,
} from '@mui/material';
import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';

import { BudtrHeader } from './components/layout/BudtrHeader';
import { PageTabs } from './components/layout/PageTabs';
import {
  TabId,
  TabNavigationContext,
} from './components/layout/TabNavigationContext';
import { TabContainer } from './components/PageContainer';
import { QueryProvider } from './components/providers/QueryProvider';
import { ThemeProvider } from './components/providers/ThemeProvider';
import { useBudtrTranslation } from './hooks/useI18n';
import { hasShellRegistry } from './hooks/useShellService';
import { getStorage, initStorage, resetStorage } from './utils/storage';
import { visuallyHidden } from './utils/visuallyHidden';

// Tab panels load on first visit (react.dev: lazy), declared at module level so
// the component types stay stable across renders.
const OverviewLanding = lazy(() =>
  import('./features/overview/OverviewLanding').then(m => ({
    default: m.OverviewLanding,
  }))
);
const TransactionLanding = lazy(() =>
  import('./features/transactions/TransactionLanding').then(m => ({
    default: m.TransactionLanding,
  }))
);
const FinancialProfileLanding = lazy(() =>
  import('./features/financial-profile/FinancialProfileLanding').then(m => ({
    default: m.FinancialProfileLanding,
  }))
);

const TabFallback = () => (
  <Box sx={TabFallbackSx}>
    <CircularProgress />
  </Box>
);

// Assets live in Financial Profile's Net worth section, not in a tab.
const TAB_IDS: readonly TabId[] = ['overview', 'transactions', 'profile'];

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

  const goToTab = (tab: TabId) => handleChange(TAB_IDS.indexOf(tab));

  const tabs = [
    { id: 'overview', label: t('tabs.overview'), content: <OverviewLanding /> },
    {
      id: 'transactions',
      label: t('tabs.transactions'),
      content: <TransactionLanding />,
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
        <TabNavigationContext.Provider value={goToTab}>
          {tabs.map((tab, index) => (
            <TabContainer
              key={tab.id}
              id={tab.id}
              value={activeTab}
              index={index}
            >
              {visited.has(index) ? (
                <Suspense fallback={<TabFallback />}>{tab.content}</Suspense>
              ) : null}
            </TabContainer>
          ))}
        </TabNavigationContext.Provider>
      </Paper>
    </Box>
  );
};

/** Shown when budtr is opened without the shell's service registry. */
const StandaloneNotice: React.FC = () => {
  const { t } = useBudtrTranslation();
  // No shell means no i18n service, so t() echoes the key; fall back to English.
  const text = (key: string, fallback: string) => {
    const out = t(key);
    return out === key ? fallback : out;
  };
  return (
    <Alert severity='info' sx={{ m: 2 }}>
      <AlertTitle>
        {text('standalone.title', 'Open Budtr from the MFEX shell')}
      </AlertTitle>
      {text(
        'standalone.body',
        'Budtr runs inside the MFEX shell and cannot load data on its own.'
      )}
    </Alert>
  );
};

const App: React.FC<AppProps> = ({ storageGrant, appBarSlot }) => {
  // Content reads stored prefs on first render, so the grant must be set
  // before then (idempotent, safe to repeat under StrictMode).
  useMemo(() => initStorage(storageGrant), [storageGrant]);
  // Re-apply after a StrictMode cleanup; drop the grant on unmount.
  useEffect(() => {
    initStorage(storageGrant);
    return resetStorage;
  }, [storageGrant]);

  if (!hasShellRegistry()) return <StandaloneNotice />;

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

const TabFallbackSx: SxProps = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: 240,
};

const ContentCardSx: SxProps = {
  overflow: 'hidden',
};
