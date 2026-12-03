import {
    _cs,
    bound,
} from '@togglecorp/fujs';

import {
    getTextSizeClassName,
    textSizeScale,
    type TextSizeType,
} from '#utils/style';

import {
    type PrintCellSpacing,
    usePrintGridCell,
} from '../PrintGrid/cell';
import CellContent from '../PrintGrid/CellContent';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    /** The number of grid columns the cell takes */
    span?: number;
    /**
     * value (the default): text as it is;
     * heading: a column heading, semibold on a darker cell with more padding;
     * strong: black semibold text, like the strong part of a PrintDataDisplay;
     * plain: text without the cell look (no background, no padding), such
     * as the column labels above a table of cells
     */
    variant?: 'value' | 'heading' | 'strong' | 'plain';
    /**
     * The padding of the cell, one token or one per axis; defaults to the
     * grid's spacing (sm for a heading)
     */
    spacing?: PrintCellSpacing;
    /**
     * Shown above the content, both centred, with the content as a larger
     * label: a row heading with an icon
     */
    icon?: React.ReactNode;
    /**
     * The text size; with an icon, the size of its label (md by default),
     * and the icon gets one step smaller for each step below md
     */
    textSize?: TextSizeType;
    textAlign?: 'start' | 'center' | 'end';
    /**
     * Joins the cell above it, for a group that continues from the row
     * above; rows are not spanned because Chrome does not grow a cell that
     * spans rows when a row moves to the next page
     */
    withoutGapAbove?: boolean;
    children?: React.ReactNode;
}

const textAlignToClassName = {
    start: styles.textAlignStart,
    center: styles.textAlignCenter,
    end: styles.textAlignEnd,
};

const iconHeightClassNames = [
    styles.iconHeightSm,
    styles.iconHeightMd,
    styles.iconHeightLg,
    styles.iconHeightXl,
    styles.iconHeight2Xl,
];

// NOTE: an md label has the 2xl icon; a larger label keeps it
function getIconHeightClassName(labelTextSize: TextSizeType) {
    const stepsBelowMd = textSizeScale.indexOf('md') - textSizeScale.indexOf(labelTextSize);
    const lastIndex = iconHeightClassNames.length - 1;
    return iconHeightClassNames[bound(lastIndex - stepsBelowMd, 0, lastIndex)];
}

/**
 * One cell of a PrintGrid: a heading, a value or an empty filler. It takes
 * its look and padding from the grid, and keeps the line breaks of its text.
 * Print components inside it are not cells of the grid.
 */
function PrintCell(props: Props) {
    const {
        className,
        span,
        variant = 'value',
        spacing,
        icon,
        textSize,
        textAlign,
        withoutGapAbove,
        children,
    } = props;

    const labelTextSize = textSize ?? 'md';

    const cell = usePrintGridCell({
        span,
        spacing: spacing ?? (variant === 'heading' ? 'sm' : undefined),
        withoutGapAbove,
        withoutCellLook: variant === 'plain',
    });

    return (
        <div
            className={_cs(
                styles.printCell,
                cell.className,
                variant === 'heading' && styles.heading,
                variant === 'heading' && cell.withCellLook && styles.headingBackground,
                variant === 'strong' && styles.strong,
                textAlign && textAlignToClassName[textAlign],
                !icon && getTextSizeClassName(textSize),
                !!icon && styles.withIcon,
                className,
            )}
            style={cell.style}
        >
            {icon && (
                <span className={_cs(styles.icon, getIconHeightClassName(labelTextSize))}>
                    {icon}
                </span>
            )}
            {icon ? (
                <span
                    className={_cs(
                        styles.iconLabel,
                        getTextSizeClassName(labelTextSize),
                    )}
                >
                    <CellContent>{children}</CellContent>
                </span>
            ) : <CellContent>{children}</CellContent>}
        </div>
    );
}

export default PrintCell;
