import { createContext, useContext } from 'react';

export type TabId = 'overview' | 'transactions' | 'profile';

/** Lets a panel open another tab; a no-op outside the tabbed app. */
export const TabNavigationContext = createContext<(tab: TabId) => void>(
  () => {}
);

export const useGoToTab = () => useContext(TabNavigationContext);
