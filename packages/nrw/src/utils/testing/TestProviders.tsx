import { type ReactNode } from 'react';
import { LanguageContext } from '@ifrc-go/ui/contexts';

import bundledLanguageContext from '../bundledLanguageContext';

// Pass as the Testing Library `wrapper` option to render or renderHook.
function TestProviders(props: { children: ReactNode }) {
    const { children } = props;

    return (
        <LanguageContext.Provider value={bundledLanguageContext}>
            {children}
        </LanguageContext.Provider>
    );
}

export default TestProviders;
