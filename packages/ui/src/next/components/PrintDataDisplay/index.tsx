import { _cs } from '@togglecorp/fujs';

import RawDisplay, { type Props as RawDisplayProps } from '#next/base/RawDisplay';
import {
    type DiffableDisplayProps,
    resolveDisplayDiff,
} from '#next/base/RawDisplay/diff';
import {
    DEFAULT_INVALID_TEXT,
    DEFAULT_PRINT_DATE_FORMAT,
} from '#utils/constants';
import {
    type FontWeightType,
    getFontWeightClassName,
    getTextColorClassName,
    type TextColorType,
} from '#utils/style';

import ValueChange from '../PrintDiffText/ValueChange';
import {
    type PrintCellSpacing,
    usePrintGridCell,
} from '../PrintGrid/cell';
import CellContent from '../PrintGrid/CellContent';

import styles from './styles.module.css';

/** Which part is emphasised: strong is black, brand is red, both semibold */
export type PrintDataDisplayVariant = 'plain' | 'strong-label' | 'strong-value' | 'brand-label' | 'brand-value';

/** The IFRC severity levels, such as the crisis category of a DREF */
export type PrintDataDisplaySeverity = 'yellow' | 'orange' | 'red';

type EmphasisProps = {
    /** Which part is emphasised; defaults to plain */
    variant?: Exclude<PrintDataDisplayVariant, 'brand-value'>;
    /** Colours the value with the colour of an IFRC severity level */
    severity?: PrintDataDisplaySeverity;
} | {
    variant: 'brand-value';
    severity?: never;
};

type LayoutProps = {
    /**
     * inline (the default): "Label: value"; block: the label above the
     * value; cells: the label and the value as two cells of the
     * surrounding PrintGrid, without a colon
     */
    layout?: 'inline' | 'block';
    withoutLabelColon?: boolean;
    withLabelColon?: never;
} | {
    layout: 'cells';
    withoutLabelColon?: never;
    /** Gives the label cell a colon, for a table of labels and values */
    withLabelColon?: boolean;
};

interface BaseProps {
    className?: string;
    label?: React.ReactNode;
    /**
     * The number of columns it takes in a PrintGrid; with the cells layout
     * the label takes one and the value the rest (defaults to 2)
     */
    span?: number;
    /**
     * The padding in a PrintGrid of cells, one token or one per axis
     * (defaults to the grid's spacing). Set, it also spaces an inline label
     * from its value, and their wrapped lines, by the block padding. In a
     * grid with the optical correction, the label and the value are always
     * spaced by the spacing: the rows corrected, the columns as they are.
     */
    spacing?: PrintCellSpacing;
}

export type Props = BaseProps & EmphasisProps & LayoutProps & DiffableDisplayProps;

interface TextStyle {
    textColor?: TextColorType;
    fontWeight?: FontWeightType;
}

const strongStyle: TextStyle = { textColor: 'strong', fontWeight: 'semibold' };
const brandStyle: TextStyle = { textColor: 'brand', fontWeight: 'semibold' };
const plainStyle: TextStyle = {};

const severityToClassName: Record<PrintDataDisplaySeverity, string> = {
    yellow: styles.yellowSeverity,
    orange: styles.orangeSeverity,
    red: styles.redSeverity,
};

function getTextClassName(style: TextStyle, withoutColor = false) {
    return _cs(
        !withoutColor && getTextColorClassName(style.textColor),
        getFontWeightClassName(style.fontWeight),
    );
}

// NOTE: the export look of v2: "-" for a missing value, dates as dd-MM-yyyy
// and numbers with at most one decimal
function withPrintDefaults(props: RawDisplayProps): RawDisplayProps {
    const invalidText = props.invalidText ?? DEFAULT_INVALID_TEXT;
    if (props.valueType === 'date') {
        return {
            ...props,
            invalidText,
            format: props.format ?? DEFAULT_PRINT_DATE_FORMAT,
        };
    }
    if (props.valueType === 'number') {
        return {
            ...props,
            invalidText,
            formatOptions: {
                ...props.formatOptions,
                maximumFractionDigits: props.formatOptions?.maximumFractionDigits ?? 1,
            },
        };
    }
    return { ...props, invalidText };
}

/**
 * A label and its value in an export, in the v2 export look: the label
 * has a colon (in the cells layout only with `withLabelColon`), a missing
 * value shows "-", dates are dd-MM-yyyy and numbers have at most one
 * decimal by default.
 * In a PrintGrid of cells it is a grey cell, or two with the cells layout.
 * With `withDiffView` and `prevValue` a change shows as the v2 exports
 * showed it: the previous value struck through in red, then the value in
 * green.
 */
function PrintDataDisplay(props: Props) {
    const {
        className,
        label,
        span,
        spacing,
        variant = 'plain',
        severity,
        layout = 'inline',
        withoutLabelColon,
        withLabelColon,
        ...valueProps
    } = props;

    const {
        rawDisplayProps,
        highlightMode,
        prevDisplayProps,
    } = resolveDisplayDiff(valueProps);

    const isTextValue = rawDisplayProps.valueType === 'text';
    const withCellsLayout = layout === 'cells';

    const rootCell = usePrintGridCell({
        span,
        spacing,
        partsLayout: withCellsLayout ? undefined : layout,
    });
    // NOTE: the label cell stretches to the height of its row, so it breaks with long text
    const labelCell = usePrintGridCell({ spacing, withBreakInside: isTextValue });
    const valueCell = usePrintGridCell({
        span: span ? Math.max(span - 1, 1) : undefined,
        spacing,
        withBreakInside: isTextValue,
    });

    const labelStyle = (variant === 'strong-label' && strongStyle)
        || (variant === 'brand-label' && brandStyle)
        || plainStyle;
    const valueStyle = (variant === 'strong-value' && strongStyle)
        || (variant === 'brand-value' && brandStyle)
        || plainStyle;

    const labelElement = (
        <dt
            className={_cs(
                styles.label,
                (withCellsLayout ? withLabelColon : !withoutLabelColon) && styles.withColon,
                getTextClassName(labelStyle),
                withCellsLayout && labelCell.className,
            )}
            style={withCellsLayout ? labelCell.style : undefined}
        >
            <CellContent>{label}</CellContent>
        </dt>
    );

    // eslint-disable-next-line react/jsx-props-no-spreading
    const valueDisplay = <RawDisplay {...withPrintDefaults(rawDisplayProps)} />;

    const valueElement = (
        <dd
            className={_cs(
                styles.value,
                isTextValue && styles.textValue,
                getTextClassName(valueStyle, !!severity),
                severity && severityToClassName[severity],
                withCellsLayout && valueCell.className,
            )}
            style={withCellsLayout ? valueCell.style : undefined}
        >
            <CellContent>
                {highlightMode ? (
                    <ValueChange
                        mode={highlightMode}
                        value={valueDisplay}
                        prevValue={prevDisplayProps && (
                            // eslint-disable-next-line react/jsx-props-no-spreading
                            <RawDisplay {...withPrintDefaults(prevDisplayProps)} />
                        )}
                    />
                ) : valueDisplay}
            </CellContent>
        </dd>
    );

    if (withCellsLayout) {
        return (
            <dl className={_cs(styles.printDataDisplay, styles.cellsLayout, className)}>
                {labelElement}
                {valueElement}
            </dl>
        );
    }

    return (
        <dl
            className={_cs(
                styles.printDataDisplay,
                layout === 'inline' && styles.inlineLayout,
                layout === 'block' && styles.blockLayout,
                rootCell.className,
                className,
            )}
            style={rootCell.style}
        >
            {label && labelElement}
            {valueElement}
        </dl>
    );
}

export default PrintDataDisplay;
