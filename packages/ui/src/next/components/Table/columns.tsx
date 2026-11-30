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
} from './cells';

import styles from './styles.module.css';

const widthToMinWidthClassName: Record<ColumnSizeType, string> = {
    xs: styles.minWidthXs,
    sm: styles.minWidthSm,
    md: styles.minWidthMd,
    lg: styles.minWidthLg,
    xl: styles.minWidthXl,
};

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
    /** A width from the column scale; the column never gets narrower than it */
    width?: ColumnSizeType;
    /** Takes up the free width, and keeps at least the md width */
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
        columnStyle: options?.width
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
        options,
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
        // NOTE: dates have a known width
        options: { width: 'sm', ...options },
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
