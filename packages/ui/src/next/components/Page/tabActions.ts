import { createContext } from 'react';

// NOTE: private to Page and TabPage: the nearest area for a tab's own actions
// (the end of the row under the Page's navigation, of a form's header tab row,
// or of a TabPage's navigation); null when there is none
const TabActionsContext = createContext<HTMLElement | null>(null);

export default TabActionsContext;
