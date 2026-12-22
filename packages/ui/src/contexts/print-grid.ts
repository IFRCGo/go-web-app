import { createContext } from 'react';

import type { SpacingType } from '#utils/style';

export interface PrintGridContextProps {
    /**
     * cells: children are grey cells; dark-cells: children are darker
     * cells; plain: children keep their own look
     */
    variant: 'cells' | 'dark-cells' | 'plain';
    /** cells and dark-cells: the padding inside each cell; plain: the gap between children */
    spacing: SpacingType;
    /**
     * The block padding of the cells and the space between a label and its
     * value lose the extra space of the line height, as next layouts space
     */
    withSpacingOpticalCorrection: boolean;
}

// NOTE: undefined outside a PrintGrid and inside a cell; print components
// then render as plain blocks
const PrintGridContext = createContext<PrintGridContextProps | undefined>(undefined);

export default PrintGridContext;
