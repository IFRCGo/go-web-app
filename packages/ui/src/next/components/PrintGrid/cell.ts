import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import PrintGridContext from '#contexts/print-grid';
import {
    getSpacingValue,
    type SpacingType,
} from '#utils/style';

import styles from './styles.module.css';

/**
 * The padding of a cell: one token for both axes, or one per axis for a
 * row that lines up with the cells around it
 */
export type PrintCellSpacing = SpacingType | { block: SpacingType; inline: SpacingType };

export function getBlockSpacing(spacing: PrintCellSpacing) {
    return typeof spacing === 'object' ? spacing.block : spacing;
}

export function getInlineSpacing(spacing: PrintCellSpacing) {
    return typeof spacing === 'object' ? spacing.inline : spacing;
}

// NOTE: the block spacing next layouts use: the token without the extra space of the line height
function getCorrectedSpacingValue(spacing: SpacingType | undefined) {
    return `calc(${getSpacingValue(spacing)} + var(--go-ui-spacing-optical-correction))`;
}

interface CellOptions {
    /** The number of grid columns the cell takes */
    span?: number;
    /** The cell padding; defaults to the grid's spacing */
    spacing?: PrintCellSpacing;
    /** Long text may break across pages; other cells stay whole */
    withBreakInside?: boolean;
    /**
     * How the parts of the cell (a label and its value) are laid out. With
     * its own spacing, an inline cell of a grid of cells spaces its parts
     * and its wrapped lines by the block padding; with the grid's optical
     * correction, any cell spaces them by the spacing, as next layouts do
     */
    partsLayout?: 'inline' | 'block';
    /** Joins the cell above it across the grid gap */
    withoutGapAbove?: boolean;
    /** Keeps the cell out of the cell look: no background, no padding */
    withoutCellLook?: boolean;
}

/**
 * The look of one cell of the surrounding PrintGrid: a grey, padded cell in
 * a cells grid (a darker one in a dark-cells grid), a plain grid item in a
 * plain one, nothing outside a grid
 */
export function usePrintGridCell(options: CellOptions = {}) {
    const {
        span,
        spacing: spacingFromOptions,
        withBreakInside,
        partsLayout,
        withoutGapAbove,
        withoutCellLook,
    } = options;

    const grid = useContext(PrintGridContext);
    const withCellLook = !!grid && grid.variant !== 'plain' && !withoutCellLook;
    const withCorrection = !!grid?.withSpacingOpticalCorrection;

    const spacing = spacingFromOptions ?? grid?.spacing;
    const blockSpacing = spacing ? getBlockSpacing(spacing) : undefined;
    const inlineSpacing = spacing ? getInlineSpacing(spacing) : undefined;
    const blockSpacingValue = withCorrection
        ? getCorrectedSpacingValue(blockSpacing)
        : getSpacingValue(blockSpacing);

    const withCorrectedGap = withCorrection && !!partsLayout;
    const withGap = !withCorrection && withCellLook
        && partsLayout === 'inline' && !!spacingFromOptions;

    const className = grid ? _cs(
        styles.cell,
        withBreakInside && styles.withBreakInside,
        withCellLook && (
            grid.variant === 'dark-cells' ? styles.withDarkCellLook : styles.withCellLook
        ),
        withCellLook && withoutGapAbove && styles.withoutGapAbove,
    ) : undefined;

    let gapStyle: React.CSSProperties | undefined;
    if (withGap) {
        gapStyle = { gap: getSpacingValue(blockSpacing) };
    } else if (withCorrectedGap) {
        gapStyle = {
            rowGap: blockSpacingValue,
            columnGap: partsLayout === 'inline' ? getSpacingValue(inlineSpacing) : undefined,
        };
    }

    const style: React.CSSProperties | undefined = grid ? {
        gridColumn: span ? `span ${span}` : undefined,
        paddingBlock: withCellLook ? blockSpacingValue : undefined,
        paddingInline: withCellLook ? getSpacingValue(inlineSpacing) : undefined,
        ...gapStyle,
    } : undefined;

    return {
        className,
        style,
        inGrid: !!grid,
        withCellLook,
    };
}
