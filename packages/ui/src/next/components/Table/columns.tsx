import {
    _cs,
    compareBoolean,
    compareDate,
    compareNumber,
    compareString,
} from '@togglecorp/fujs';

import type { ColumnSizeType } from '#next/base/ListLayout';
import HeaderCell, { type HeaderCellProps } from '#next/base/TableLayout/HeaderCell';
import type {
    Column,
    SortDirection,
} from '#next/base/TableLayout/types';
import type { DateLike } from '#utils/common';
import type {
    NumberFormatOptions,
    NumberFormatPreset,
} from '#utils/format';
import type { StatusType } from '#utils/style';

import MoreInfo from '../MoreInfo';
import {
    ActionCell,
    BooleanCell,
    DateCell,
    LinkCell,
    NumberCell,
    TagCell,
    TextCell,
    TimelineCell,
    type TimelineDateRange,
    TimelineHeaderCell,
} from './cells';

import styles from './styles.module.css';

/**
 * The width of a column whose values have one format: a date, a code such as
 * a GLIDE number, a count, or an amount of money
 */
export type ValueColumnWidth = 'date' | 'code' | 'count' | 'amount';

const widthToMinWidthClassName: Record<ColumnSizeType | ValueColumnWidth, string> = {
    xs: styles.minWidthXs,
    sm: styles.minWidthSm,
    md: styles.minWidthMd,
    lg: styles.minWidthLg,
    xl: styles.minWidthXl,
    date: styles.minWidthDate,
    code: styles.minWidthCode,
    count: styles.minWidthCount,
    amount: styles.minWidthAmount,
};

function isValueColumnWidth(width: ColumnSizeType | ValueColumnWidth): width is ValueColumnWidth {
    return width === 'date' || width === 'code' || width === 'count' || width === 'amount';
}

type CellProps = Record<string, unknown>;

/** A table column, made by one of the create*Column helpers */
export interface TableColumn<DATUM, KEY> extends Column<DATUM, KEY, CellProps, HeaderCellProps> {
    /** Orders two rows by this column, for sorting data in the app */
    valueComparator?: (a: DATUM, b: DATUM) => number;
}

export interface ColumnOptions {
    sortable?: boolean;
    /** Direction of the first sort; defaults to ascending */
    defaultSortDirection?: SortDirection;
    /**
     * A size from the column scale is the least width of a column of text,
     * which takes a share of the free width unless a column stretches; a value
     * width is the exact width of a column whose values have one format, such
     * as dates
     */
    width?: ColumnSizeType | ValueColumnWidth;
    /**
     * Takes up the free width while the other columns fit at the width of
     * their content, and keeps at least the sm width
     */
    stretch?: boolean;
    /** An explanation, behind an info icon in the header */
    info?: React.ReactNode;
}

/** Options of the columns that show a value */
export interface ValueColumnOptions extends ColumnOptions {
    /**
     * Shown for a missing value, in place of the shared empty value ("--");
     * '' leaves the cell blank, for a column that does not apply to every row
     */
    invalidText?: React.ReactNode;
}

interface ColumnParts<DATUM, KEY, PROPS> {
    id: string;
    title: string;
    options: ColumnOptions | undefined;
    cellRenderer: React.ComponentType<PROPS>;
    cellRendererParams: (key: KEY, datum: DATUM) => Omit<PROPS, 'className' | 'name'>;
    valueComparator?: (a: DATUM, b: DATUM) => number;
    headerClassName?: string;
    cellClassName?: string;
    columnClassName?: string;
}

function createColumn<DATUM, KEY, PROPS>(parts: ColumnParts<DATUM, KEY, PROPS>) {
    const {
        id,
        title,
        options,
        cellRenderer,
        cellRendererParams,
        valueComparator,
        headerClassName,
        cellClassName,
        columnClassName,
    } = parts;

    const column = {
        id,
        title,
        headerCellRenderer: HeaderCell,
        headerCellRendererClassName: headerClassName,
        headerCellRendererParams: {
            sortable: options?.sortable,
            defaultSortDirection: options?.defaultSortDirection,
            info: options?.info && <MoreInfo heading={title}>{options.info}</MoreInfo>,
        },
        cellRenderer,
        cellRendererParams,
        cellContainerClassName: _cs(
            cellClassName,
            options?.width && widthToMinWidthClassName[options.width],
            options?.stretch && styles.stretchCell,
        ),
        columnClassName,
        // NOTE: only a value width is set on the column; a column of text stays
        // automatic, so it takes the free width instead of the fixed ones,
        // unless a column stretches
        columnStyle: options?.width && isValueColumnWidth(options.width)
            ? { width: `var(--go-ui-width-column-${options.width})` }
            : undefined,
        columnStretch: options?.stretch,
        valueComparator,
    };

    // NOTE: the concrete cell props are erased so columns of different
    // kinds fit in one array
    return column as unknown as TableColumn<DATUM, KEY>;
}

export function createStringColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    options?: ValueColumnOptions,
) {
    return createColumn<DATUM, KEY, React.ComponentProps<typeof TextCell>>({
        id,
        title,
        options,
        cellRenderer: TextCell,
        cellRendererParams: (_, datum) => ({
            value: accessor(datum),
            invalidText: options?.invalidText,
        }),
        valueComparator: (a, b) => compareString(accessor(a), accessor(b)),
    });
}

export function createNumberColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => number | null | undefined,
    options?: ValueColumnOptions & {
        format?: NumberFormatPreset;
        formatOptions?: NumberFormatOptions;
    },
) {
    return createColumn<DATUM, KEY, React.ComponentProps<typeof NumberCell>>({
        id,
        title,
        options: { width: 'count', ...options },
        cellRenderer: NumberCell,
        cellRendererParams: (_, datum) => ({
            value: accessor(datum),
            format: options?.format,
            formatOptions: options?.formatOptions,
            invalidText: options?.invalidText,
        }),
        valueComparator: (a, b) => compareNumber(accessor(a), accessor(b)),
        headerClassName: styles.numberHeader,
        cellClassName: styles.numberCell,
    });
}

export function createDateColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => DateLike | null | undefined,
    options?: ValueColumnOptions & { format?: string },
) {
    return createColumn<DATUM, KEY, React.ComponentProps<typeof DateCell>>({
        id,
        title,
        options: { width: 'date', ...options },
        cellRenderer: DateCell,
        cellRendererParams: (_, datum) => ({
            value: accessor(datum),
            format: options?.format,
            invalidText: options?.invalidText,
        }),
        valueComparator: (a, b) => compareDate(accessor(a), accessor(b)),
    });
}

export function createBooleanColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => boolean | null | undefined,
    options?: ValueColumnOptions,
) {
    return createColumn<DATUM, KEY, React.ComponentProps<typeof BooleanCell>>({
        id,
        title,
        options,
        cellRenderer: BooleanCell,
        cellRendererParams: (_, datum) => ({
            value: accessor(datum),
            invalidText: options?.invalidText,
        }),
        valueComparator: (a, b) => compareBoolean(accessor(a), accessor(b)),
    });
}

/** A link to a record, underlined; internal links go through the app's router */
export function createLinkColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    hrefSelector: (datum: DATUM) => string | null | undefined,
    options?: ValueColumnOptions,
) {
    return createColumn<DATUM, KEY, React.ComponentProps<typeof LinkCell>>({
        id,
        title,
        options,
        cellRenderer: LinkCell,
        cellRendererParams: (_, datum) => ({
            label: accessor(datum),
            href: hrefSelector(datum),
            invalidText: options?.invalidText,
        }),
        valueComparator: (a, b) => compareString(accessor(a), accessor(b)),
    });
}

/** A row's period on a timeline column */
export interface TimelinePeriod {
    startDate: DateLike | null | undefined;
    endDate: DateLike | null | undefined;
    /** A longer period around it, such as the emergency around a deployment, drawn in grey */
    contextStartDate?: DateLike | null | undefined;
    contextEndDate?: DateLike | null | undefined;
}

export interface TimelineColumnOptions extends ColumnOptions {
    /** Names the longer period around a row's period, in its tooltip */
    contextLabel?: string;
}

/**
 * Each row's period as a bar on a timeline shared by the rows, whose first
 * and last dates head the column; the title names the period for assistive
 * technology and in each bar's tooltip. It sorts by the start dates.
 */
export function createTimelineColumn<DATUM, KEY>(
    id: string,
    title: string,
    dateRange: TimelineDateRange | undefined,
    accessor: (datum: DATUM) => TimelinePeriod,
    options?: TimelineColumnOptions,
) {
    const column = createColumn<DATUM, KEY, React.ComponentProps<typeof TimelineCell>>({
        id,
        title,
        options: { width: 'lg', ...options },
        cellRenderer: TimelineCell,
        cellRendererParams: (_, datum) => ({
            ...accessor(datum),
            dateRange,
            label: title,
            contextLabel: options?.contextLabel,
        }),
        valueComparator: (a, b) => compareDate(accessor(a).startDate, accessor(b).startDate),
        cellClassName: styles.timelineCell,
    });

    // NOTE: the header cell takes the timeline's dates on top of the usual
    // header props, which the column type erases as it does the cell props
    return {
        ...column,
        headerCellRenderer: TimelineHeaderCell,
        headerCellRendererParams: {
            ...column.headerCellRendererParams,
            dateRange,
        },
    } as unknown as TableColumn<DATUM, KEY>;
}

/** A status or category as a Tag */
export function createTagColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    statusSelector?: (datum: DATUM) => StatusType | undefined,
    options?: ValueColumnOptions,
) {
    return createColumn<DATUM, KEY, React.ComponentProps<typeof TagCell>>({
        id,
        title,
        options,
        cellRenderer: TagCell,
        cellRendererParams: (_, datum) => ({
            label: accessor(datum),
            status: statusSelector?.(datum),
            invalidText: options?.invalidText,
        }),
        valueComparator: (a, b) => compareString(accessor(a), accessor(b)),
    });
}

/** A row's MenuItems and in-row controls, or a cell component for rows whose actions keep state */
export type ActionColumnParams<DATUM, KEY, PROPS> =
    | {
        /** MenuItems of the row's "More actions" menu (nothing for a row without them) */
        itemsSelector: (datum: DATUM) => React.ReactNode;
        /** Controls shown in the row, before the menu */
        actionsSelector?: (datum: DATUM) => React.ReactNode;
        renderer?: never;
        rendererParams?: never;
    }
    | {
        itemsSelector?: never;
        actionsSelector?: never;
        /** Renders TableActions; for actions that open dialogs or run requests */
        renderer: React.ComponentType<PROPS>;
        rendererParams: (key: KEY, datum: DATUM) => PROPS;
    };

/**
 * The actions of each row, at the end of the row and as wide as they need:
 * controls in the row and a "More actions" menu (see TableActions)
 */
export function createActionColumn<DATUM, KEY, PROPS extends object = object>(
    id: string,
    params: ActionColumnParams<DATUM, KEY, PROPS>,
) {
    if (params.renderer) {
        return createColumn<DATUM, KEY, PROPS>({
            id,
            title: '',
            options: undefined,
            cellRenderer: params.renderer,
            cellRendererParams: params.rendererParams,
            columnClassName: styles.narrowColumn,
        });
    }

    const { itemsSelector, actionsSelector } = params;
    return createColumn<DATUM, KEY, React.ComponentProps<typeof ActionCell>>({
        id,
        title: '',
        options: undefined,
        cellRenderer: ActionCell,
        cellRendererParams: (_, datum) => ({
            items: itemsSelector(datum),
            actions: actionsSelector?.(datum),
        }),
        columnClassName: styles.narrowColumn,
    });
}

/** A column with its own cell component, for cells no other helper covers */
export function createElementColumn<DATUM, KEY, PROPS extends object>(
    id: string,
    title: string,
    renderer: React.ComponentType<PROPS>,
    rendererParams: (key: KEY, datum: DATUM) => PROPS,
    options?: ColumnOptions,
) {
    return createColumn<DATUM, KEY, PROPS>({
        id,
        title,
        options,
        cellRenderer: renderer,
        cellRendererParams: rendererParams,
    });
}
