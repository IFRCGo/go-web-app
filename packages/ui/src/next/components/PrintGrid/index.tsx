import { useMemo } from 'react';
import { _cs } from '@togglecorp/fujs';

import PrintGridContext from '#contexts/print-grid';
import {
    gapSpacings,
    getSpacingClassName,
    getSpacingValue,
    type SpacingType,
} from '#utils/style';

import {
    getBlockSpacing,
    getInlineSpacing,
    type PrintCellSpacing,
} from './cell';

import styles from './styles.module.css';

type GapProps = {
    /**
     * cells and dark-cells: a thinner gap between the cells, for a table
     * inside a section
     */
    withThinGap?: boolean;
    /**
     * cells and dark-cells: the gap also goes above the first row and above
     * a row that starts a new page, for a table of grouped rows
     */
    withGapAbove?: boolean;
    gap?: never;
} | {
    withThinGap?: never;
    withGapAbove?: never;
    /**
     * cells and dark-cells: spaces the cells apart by a token (one, or one
     * per axis) instead of the hairline, for cells that stand apart such as
     * a list of sources
     */
    gap: PrintCellSpacing;
};

export type Props = GapProps & {
    className?: string;
    /**
     * A number of equal columns, or the relative width of each column
     * (`[1, 2]`: the second column is twice as wide as the first). The page
     * width is fixed, so the columns never collapse.
     */
    columns: number | number[];
    /**
     * cells (the default): every child is a grey cell, on hairline gaps;
     * dark-cells: the same with darker cells, the shade of a heading cell,
     * for a table of figures such as indicators;
     * plain: children keep their own look and are spaced apart
     */
    variant?: 'cells' | 'dark-cells' | 'plain';
    /**
     * cells and dark-cells: the padding inside each cell (defaults to xs);
     * plain: the gap between children (defaults to sm)
     */
    spacing?: SpacingType;
    /**
     * The block padding of the cells, and the space between the label and
     * the value of a data display, lose the extra space of the line height,
     * as next layouts space: compact cells such as those of the EAP exports
     */
    withSpacingOpticalCorrection?: boolean;
    /** Keeps the whole grid on one page, for a small table */
    withoutPageBreak?: boolean;
    children?: React.ReactNode;
};

function getGridTemplateColumns(columns: number | number[]) {
    // NOTE: minmax(0, ...) keeps the proportions when a cell holds a long word
    if (typeof columns === 'number') {
        return `repeat(${columns}, minmax(0, 1fr))`;
    }
    return columns.map((width) => `minmax(0, ${width}fr)`).join(' ');
}

/**
 * A grid of fixed columns for an export, such as a table of key facts or a
 * row of images. Cells (PrintCell, PrintDataDisplay, PrintDescription) take
 * their look from the grid and span columns with `span`.
 */
function PrintGrid(props: Props) {
    const {
        className,
        columns,
        variant = 'cells',
        spacing = variant === 'plain' ? 'sm' : 'xs',
        withSpacingOpticalCorrection = false,
        withoutPageBreak,
        withThinGap,
        withGapAbove,
        gap,
        children,
    } = props;

    const withCells = variant !== 'plain';
    const withCellGap = withCells && !!gap;

    const contextValue = useMemo(
        () => ({ variant, spacing, withSpacingOpticalCorrection }),
        [variant, spacing, withSpacingOpticalCorrection],
    );

    return (
        <div
            className={_cs(
                styles.printGrid,
                withCells && !withCellGap && styles.cellsVariant,
                withoutPageBreak && styles.withoutPageBreak,
                withCells && withThinGap && styles.withThinGap,
                withCells && withGapAbove && styles.withGapAbove,
                !withCells && getSpacingClassName({
                    spacing,
                    modes: gapSpacings,
                    withoutOpticalCorrection: true,
                }),
                className,
            )}
            style={{
                gridTemplateColumns: getGridTemplateColumns(columns),
                rowGap: withCellGap ? getSpacingValue(getBlockSpacing(gap)) : undefined,
                columnGap: withCellGap ? getSpacingValue(getInlineSpacing(gap)) : undefined,
            }}
        >
            <PrintGridContext.Provider value={contextValue}>
                {children}
            </PrintGridContext.Provider>
        </div>
    );
}

export default PrintGrid;
