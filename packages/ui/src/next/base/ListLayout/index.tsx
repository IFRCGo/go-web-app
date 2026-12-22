import {
    type RefObject,
    useContext,
    useLayoutEffect,
    useRef,
} from 'react';
import {
    _cs,
    isDefined,
    sum,
} from '@togglecorp/fujs';

import LayoutDefaultsContext from '#contexts/layout-defaults';
import useTranslation from '#hooks/useTranslation';
import {
    type BackgroundColorType,
    fullSpacings,
    gapSpacings,
    getBackgroundColorClassName,
    getSpacingClassName,
    getSpacingValue,
    type SpacingType,
} from '#utils/style';

import i18n from './i18n.json';
import styles from './styles.module.css';

/** Steps of the --go-ui-width-column-* scale */
export type ColumnSizeType = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type NumColumns = 1 | 2 | 3 | 4 | 5 | 6;
export type LayoutType = 'block' | 'inline' | 'grid';

interface CommonLayoutOptions {
    /** Optical correction is on by default */
    withoutSpacingOpticalCorrection?: boolean;
}

export interface BlockLayoutOptions extends CommonLayoutOptions {
    /** Cross-axis alignment of the items */
    align?: 'start' | 'center';
    /** A line between the items, for a list of records */
    withSeparators?: boolean;
    columnProportions?: never;
    wrap?: never;
    alignItems?: never;
    numPreferredColumns?: never;
    minColumnSize?: never;
    sidebar?: never;
    carousel?: never;
}

export interface InlineLayoutOptions extends CommonLayoutOptions {
    wrap?: boolean;
    withSeparators?: never;
    columnProportions?: never;
    /** Main-axis distribution of the items */
    align?: 'start' | 'center' | 'end' | 'between';
    alignItems?: 'start' | 'center' | 'end';
    numPreferredColumns?: never;
    minColumnSize?: never;
    sidebar?: never;
    carousel?: never;
}

export interface GridLayoutOptions extends CommonLayoutOptions {
    numPreferredColumns?: NumColumns;
    /**
     * Narrowest a column may get before the grid drops a column; with
     * `columnProportions`, the columns stack once one would get narrower
     */
    minColumnSize?: ColumnSizeType;
    /**
     * Fixed columns with these relative widths (up to six), in place of the
     * preferred count, so the items of rows in a list line up
     */
    columnProportions?: number[];
    /** Cross-axis alignment of the items in a row; they stretch to the row by default */
    alignItems?: 'start' | 'center' | 'end';
    sidebar?: never;
    withSeparators?: never;
    wrap?: never;
    align?: never;
    carousel?: never;
}

/**
 * One row that scrolls sideways, showing `numPreferredColumns` items at a
 * time; browsers with scroll buttons show previous and next buttons beside it
 */
export interface GridCarouselLayoutOptions extends CommonLayoutOptions {
    carousel: true;
    numPreferredColumns?: NumColumns;
    /** Narrowest an item may get before fewer items show at a time */
    minColumnSize?: ColumnSizeType;
    alignItems?: 'start' | 'center' | 'end';
    columnProportions?: never;
    sidebar?: never;
    withSeparators?: never;
    wrap?: never;
    align?: never;
}

export interface GridWithSidebarLayoutOptions extends CommonLayoutOptions {
    sidebar: {
        position?: 'start' | 'end';
        size?: 'xs' | 'sm' | 'md' | 'lg';
        /**
         * The sidebar is as tall as the main item and adds no height of its
         * own, for a panel beside a map; a card in it with scrollable content
         * scrolls within that height
         */
        withMatchedHeight?: boolean;
    };
    numPreferredColumns?: never;
    minColumnSize?: never;
    columnProportions?: never;
    wrap?: never;
    align?: never;
    alignItems?: never;
    withSeparators?: never;
    carousel?: never;
}

/** The arrangement options that apply to a given layout */
export type LayoutOptions<L extends LayoutType> = L extends 'grid'
    ? GridLayoutOptions | GridWithSidebarLayoutOptions | GridCarouselLayoutOptions
    : L extends 'inline'
        ? InlineLayoutOptions
        : BlockLayoutOptions;

interface CommonProps extends Omit<React.HTMLProps<HTMLDivElement>, 'ref' | 'wrap'> {
    className?: string;
    elementRef?: RefObject<HTMLDivElement | null>;
    /** Defaults to the layout-defaults context, then md */
    spacing?: SpacingType;
    spacingOffset?: number;
    children?: React.ReactNode;
    withPadding?: boolean;
    withFullWidth?: boolean;
    /** Setting a background also rounds the corners */
    backgroundColor?: BackgroundColorType;
    withOverflow?: boolean;
    withGrow?: boolean;
    gridContentClassName?: string;
}

export type Props = CommonProps & (
    | ({ layout?: 'inline' } & InlineLayoutOptions)
    | ({ layout: 'block' } & BlockLayoutOptions)
    | ({ layout: 'grid' } & GridLayoutOptions)
    | ({ layout: 'grid' } & GridWithSidebarLayoutOptions)
    | ({ layout: 'grid' } & GridCarouselLayoutOptions)
);

function useFallbackRef<T>(ref?: RefObject<T | null>) {
    const localRef = useRef<T>(null);
    return ref ?? localRef;
}

const sidebarSizeToClassName = {
    xs: styles.xsSidebar,
    sm: styles.smSidebar,
    md: styles.mdSidebar,
    lg: styles.lgSidebar,
};

/**
 * Arranges items as an inline row, a block stack or a grid, owning the gaps
 * between them (building block). The exposed ListView and the container
 * flavours pass their layout and layoutOptions through to it.
 */
function ListLayout(props: Props) {
    const {
        className,
        layout = 'inline',
        wrap,
        align,
        alignItems,
        spacing: spacingFromProps,
        spacingOffset = 0,
        withPadding,
        backgroundColor,
        children,
        numPreferredColumns = 2,
        minColumnSize: minColumnSizeFromProps,
        gridContentClassName,
        sidebar,
        withFullWidth,
        elementRef: elementRefFromProps,
        withoutSpacingOpticalCorrection,
        withSeparators,
        columnProportions,
        withOverflow,
        withGrow,
        carousel,
        ...divElementProps
    } = props;

    const strings = useTranslation(i18n);
    const defaults = useContext(LayoutDefaultsContext);
    const spacing = spacingFromProps ?? defaults.spacing ?? 'md';
    const offset = spacingOffset + defaults.spacingOffset;
    const elementRef = useFallbackRef(elementRefFromProps);
    const minColumnSize = minColumnSizeFromProps ?? 'sm';
    // NOTE: only proportions given a minimum stack; without one they keep
    // their columns at any width (a bar beside its count in a narrow panel)
    const withStackableProportions = isDefined(columnProportions)
        && isDefined(minColumnSizeFromProps);
    // NOTE: the columns stack where the smallest share reaches the minimum
    const stackWidthRatio = isDefined(columnProportions)
        ? sum(columnProportions) / Math.min(...columnProportions)
        : 1;

    useLayoutEffect(() => {
        if (layout !== 'grid') {
            return;
        }
        const element = elementRef.current;
        element?.style.setProperty('--num-preferred-columns', String(numPreferredColumns));
        element?.style.setProperty('--min-column-size', `var(--go-ui-width-column-${minColumnSize})`);
        const paddingPartitions = withPadding ? 2 : 0;
        const gapPartitions = numPreferredColumns - 1;
        element?.style.setProperty(
            '--reserved-space',
            `calc(${getSpacingValue(spacing, offset)} * ${paddingPartitions + gapPartitions})`,
        );
        element?.style.setProperty(
            '--gap-space',
            `calc(${getSpacingValue(spacing, offset)} * ${gapPartitions})`,
        );
    }, [numPreferredColumns, minColumnSize, layout, withPadding, spacing, offset, elementRef]);

    const spacingClassName = getSpacingClassName({
        spacing,
        offset,
        modes: withPadding ? fullSpacings : gapSpacings,
        withoutOpticalCorrection: withoutSpacingOpticalCorrection,
    });

    return (
        <div
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...divElementProps}
            ref={elementRef}
            className={_cs(
                styles.listLayout,
                layout === 'inline' && styles.inlineLayout,
                layout === 'block' && styles.blockLayout,
                layout === 'grid' && styles.gridLayout,
                layout !== 'grid' && spacingClassName,
                wrap && styles.withWrap,
                alignItems === 'start' && styles.withStartAlignment,
                layout === 'grid' && alignItems === 'center' && styles.withCenteredAlignment,
                alignItems === 'end' && styles.withEndAlignment,
                align === 'between' && styles.withSpaceBetweenContents,
                align === 'center' && styles.withCenteredContents,
                layout === 'block' && withSeparators && styles.withSeparators,
                layout === 'inline' && align === 'end' && styles.withEndContents,
                withFullWidth && styles.withFullWidth,
                getBackgroundColorClassName(backgroundColor),
                isDefined(backgroundColor) && styles.withBackgroundColor,
                isDefined(sidebar) && styles.withSidebar,
                withOverflow && styles.withOverflow,
                withGrow && styles.withGrow,
                layout === 'grid' && carousel && styles.withCarousel,
                className,
            )}
        >
            {layout === 'grid' ? (
                <div
                    className={_cs(
                        styles.gridContent,
                        spacingClassName,
                        gridContentClassName,
                        isDefined(sidebar) && styles.gridContentWithSidebar,
                        sidebar?.position === 'start' && styles.sidebarPositionStart,
                        sidebar?.withMatchedHeight && styles.sidebarWithMatchedHeight,
                        isDefined(sidebar) && sidebarSizeToClassName[sidebar.size ?? 'md'],
                        isDefined(columnProportions) && styles.gridContentWithProportions,
                        withStackableProportions && styles.gridContentWithStackableProportions,
                        carousel && styles.gridContentWithCarousel,
                    )}
                    // NOTE: the scroll buttons take their names from these
                    data-previous-label={carousel
                        ? strings.listLayoutCarouselPreviousLabel
                        : undefined}
                    data-next-label={carousel ? strings.listLayoutCarouselNextLabel : undefined}
                    style={isDefined(columnProportions) ? {
                        '--column-proportions': columnProportions
                            .map((proportion) => `minmax(0, ${proportion}fr)`)
                            .join(' '),
                        ...(withStackableProportions ? {
                            '--stack-width': `calc(var(--go-ui-width-column-${minColumnSize}) * ${stackWidthRatio} + ${getSpacingValue(spacing, offset)} * ${columnProportions.length - 1})`,
                            ...Object.fromEntries(columnProportions.map(
                                (proportion, index) => [`--column-proportion-${index + 1}`, proportion],
                            )),
                        } : undefined),
                    } as React.CSSProperties : undefined}
                >
                    {children}
                </div>
            ) : children}
        </div>
    );
}

export default ListLayout;
