import { createContext } from 'react';

// NOTE: private to Page and TabPage: the trailing area of the page's tab row,
// where a tab's own actions go; null when the page has no navigation
const TabActionsContext = createContext<HTMLElement | null>(null);

export default TabActionsContext;
