import { createContext } from 'react';

import type { SpacingType } from '#utils/style';

export type PageVariant = 'default' | 'form';

// NOTE: private to Page and TabPage, which stack their blocks with it
const PageVariantContext = createContext<PageVariant>('default');

/** Form sections are boxes on grey, so they sit closer than the sections of a page */
export function getPageSpacing(variant: PageVariant): SpacingType {
    return variant === 'form' ? '2xl' : '4xl';
}

export default PageVariantContext;
