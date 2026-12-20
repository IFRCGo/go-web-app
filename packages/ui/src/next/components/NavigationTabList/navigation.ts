import { createContext } from 'react';

import type {
    TabTone,
    TabVariant,
} from '#contexts/tabs';

export interface NavigationContextProps {
    tone: TabTone;
    variant: TabVariant;
}

// NOTE: private to a navigation tab list; its tabs read their look from here
const NavigationContext = createContext<NavigationContextProps>({
    tone: 'neutral',
    variant: 'tab',
});

export default NavigationContext;
