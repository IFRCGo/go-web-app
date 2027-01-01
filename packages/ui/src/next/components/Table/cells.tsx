import { useContext } from 'react';
import {
    ChevronDownLineIcon,
    ChevronUpLineIcon,
} from '@ifrc-go/icons';
import {
    _cs,
    isNotDefined,
} from '@togglecorp/fujs';

import ButtonLayout from '#next/base/ButtonLayout';
import ListLayout from '#next/base/ListLayout';
import RawButton from '#next/base/RawButton';
import RawDisplay from '#next/base/RawDisplay';
import HeaderCell, { type HeaderCellProps } from '#next/base/TableLayout/HeaderCell';
import TooltipLayout from '#next/base/TooltipLayout';
import {
    type DateLike,
    isValidDate,
} from '#utils/common';
import type {
    NumberFormatOptions,
    NumberFormatPreset,
} from '#utils/format';
import type { StatusType } from '#utils/style';

import DataDisplay from '../DataDisplay';
import DateRangeDisplay from '../DateRangeDisplay';
import Link from '../Link';
import TableActions from '../TableActions';
import Tag from '../Tag';
import SubRowContext from './subRows';

import styles from './styles.module.css';

// NOTE: the table also passes the column id as `name`; the cells ignore it
interface CellBase {
    className?: string;
}

interface ValueCellBase extends CellBase {
    /** Shown for a missing value; defaults to the shared empty value */
    invalidText?: React.ReactNode;
}

export function TextCell(props: ValueCellBase & { value: string | null | undefined }) {
    const { className, value, invalidText } = props;
    return (
        <RawDisplay
            className={className}
            valueType="text"
            value={value}
            invalidText={invalidText}
        />
    );
}

export function NumberCell(props: ValueCellBase & {
    value: number | null | undefined;
    format?: NumberFormatPreset;
    formatOptions?: NumberFormatOptions;
}) {
    const {
        className,
        value,
        format,
        formatOptions,
        invalidText,
    } = props;
    return (
        <RawDisplay
            className={className}
            valueType="number"
            value={value}
            format={format}
            formatOptions={formatOptions}
            invalidText={invalidText}
        />
    );
}

export function DateCell(props: ValueCellBase & {
    value: DateLike | null | undefined;
    format?: string;
}) {
    const {
        className,
        value,
        format,
        invalidText,
    } = props;
    return (
        <RawDisplay
            className={className}
            valueType="date"
            value={value}
            format={format}
            invalidText={invalidText}
        />
    );
}

export function BooleanCell(props: ValueCellBase & { value: boolean | null | undefined }) {
    const { className, value, invalidText } = props;
    return (
        <RawDisplay
            className={className}
            valueType="boolean"
            value={value}
            invalidText={invalidText}
        />
    );
}

export function LinkCell(props: ValueCellBase & {
    label: React.ReactNode;
    href: string | null | undefined;
}) {
    const {
        className,
        label,
        href,
        invalidText,
    } = props;
    if (!label) {
        return (
            <RawDisplay
                className={className}
                value={undefined}
                invalidText={invalidText}
            />
        );
    }
    // NOTE: a record without a page to open reads as plain text, not as a link
    if (!href) {
        return <span className={className}>{label}</span>;
    }
    return (
        <Link
            className={className}
            href={href}
            variant="underline"
        >
            {label}
        </Link>
    );
}

export function TagCell(props: ValueCellBase & {
    label: React.ReactNode;
    status?: StatusType;
}) {
    const {
        className,
        label,
        status,
        invalidText,
    } = props;
    if (!label) {
        return (
            <RawDisplay
                className={className}
                value={undefined}
                invalidText={invalidText}
            />
        );
    }
    return (
        <Tag
            className={className}
            label={label}
            status={status}
        />
    );
}

export function ActionCell(props: CellBase & {
    items: React.ReactNode;
    actions: React.ReactNode;
}) {
    const { className, items, actions } = props;
    return (
        <TableActions
            className={className}
            actions={actions}
        >
            {items}
        </TableActions>
    );
}

export function ExpandCell(props: CellBase & {
    rowKey: unknown;
    datum: unknown;
    expandLabel: string;
    collapseLabel: string;
}) {
    const {
        className,
        rowKey,
        datum,
        expandLabel,
        collapseLabel,
    } = props;

    const { isExpanded, hasSubRows, toggle } = useContext(SubRowContext);
    const expanded = isExpanded(rowKey);
    const disabled = !hasSubRows(datum);
    const label = expanded ? collapseLabel : expandLabel;

    return (
        <RawButton
            className={_cs(styles.expandButton, className)}
            name={rowKey}
            onClick={toggle}
            disabled={disabled}
            aria-expanded={expanded}
            aria-label={label}
        >
            <ButtonLayout
                shape="icon"
                disabled={disabled}
            >
                {expanded ? <ChevronUpLineIcon /> : <ChevronDownLineIcon />}
            </ButtonLayout>
            <TooltipLayout
                description={label}
                withoutTriggerDescription
            />
        </RawButton>
    );
}

export type IndicatorPosition = 'single' | 'start' | 'mid' | 'end';

/** The line that ties expanded sub-rows to their row */
export function IndicatorCell(props: CellBase & { position: IndicatorPosition | undefined }) {
    const { className, position } = props;
    if (!position) {
        return null;
    }
    return (
        <div
            className={_cs(
                styles.indicator,
                position === 'start' && styles.start,
                position === 'end' && styles.end,
                position === 'single' && styles.single,
                className,
            )}
            aria-hidden
        >
            <div className={styles.startBorder} />
            <div className={styles.dot} />
            <div className={styles.endBorder} />
        </div>
    );
}

/** The first and last dates of a timeline column, shared by its rows */
export interface TimelineDateRange {
    start: Date;
    end: Date;
}

/** Where a date falls on a timeline, as a share of its width from its first date */
function getTimelineOffset(date: DateLike, dateRange: TimelineDateRange) {
    const start = dateRange.start.getTime();
    const span = dateRange.end.getTime() - start;
    if (span <= 0) {
        return 0;
    }
    const offset = (new Date(date).getTime() - start) / span;
    return Math.min(Math.max(offset, 0), 1);
}

function TimelineBar(props: {
    className?: string;
    startDate: DateLike;
    endDate: DateLike;
    dateRange: TimelineDateRange;
}) {
    const {
        className,
        startDate,
        endDate,
        dateRange,
    } = props;

    return (
        <div
            className={_cs(styles.timelineBar, className)}
            style={{
                insetInlineStart: `${100 * getTimelineOffset(startDate, dateRange)}%`,
                insetInlineEnd: `${100 * (1 - getTimelineOffset(endDate, dateRange))}%`,
            }}
        />
    );
}

/**
 * A row's period as a bar on the column's timeline, with today marked. A
 * longer period around it, such as the emergency around a deployment, shows
 * as a grey bar behind it.
 */
export function TimelineCell(props: CellBase & {
    dateRange: TimelineDateRange | undefined;
    /** Names the period in its tooltip and for assistive technology */
    label: string;
    startDate: DateLike | null | undefined;
    endDate: DateLike | null | undefined;
    contextLabel?: string;
    contextStartDate?: DateLike | null | undefined;
    contextEndDate?: DateLike | null | undefined;
}) {
    const {
        className,
        dateRange,
        label,
        startDate,
        endDate,
        contextLabel,
        contextStartDate,
        contextEndDate,
    } = props;

    if (isNotDefined(dateRange) || !isValidDate(startDate) || !isValidDate(endDate)) {
        return null;
    }

    const withContext = isValidDate(contextStartDate) && isValidDate(contextEndDate);
    const today = new Date();
    const withToday = today >= dateRange.start && today <= dateRange.end;

    const details = (
        <ListLayout
            layout="block"
            spacing="xs"
        >
            <DataDisplay
                label={label}
                value={(
                    <DateRangeDisplay
                        startDate={startDate}
                        endDate={endDate}
                    />
                )}
            />
            {withContext && (
                <DataDisplay
                    label={contextLabel}
                    value={(
                        <DateRangeDisplay
                            startDate={contextStartDate}
                            endDate={contextEndDate}
                        />
                    )}
                />
            )}
        </ListLayout>
    );

    return (
        <div className={_cs(styles.timeline, className)}>
            <div
                className={styles.timelineTrack}
                aria-hidden
            >
                {withToday && (
                    <div
                        className={styles.timelineToday}
                        style={{ insetInlineStart: `${100 * getTimelineOffset(today, dateRange)}%` }}
                    />
                )}
                {withContext && (
                    <TimelineBar
                        className={styles.timelineContextBar}
                        startDate={contextStartDate}
                        endDate={contextEndDate}
                        dateRange={dateRange}
                    />
                )}
                <TimelineBar
                    startDate={startDate}
                    endDate={endDate}
                    dateRange={dateRange}
                />
            </div>
            <div className={styles.visuallyHidden}>
                {details}
            </div>
            <TooltipLayout
                description={details}
                withoutTriggerDescription
            />
        </div>
    );
}

/**
 * The header of a timeline column: the first and last dates of the timeline
 * at its two ends, named by the column title for assistive technology
 */
export function TimelineHeaderCell(props: HeaderCellProps & {
    dateRange: TimelineDateRange | undefined;
}) {
    const {
        dateRange,
        title,
        titleClassName,
        ...otherProps
    } = props;

    if (isNotDefined(dateRange)) {
        return (
            <HeaderCell
                // eslint-disable-next-line react/jsx-props-no-spreading
                {...otherProps}
                titleClassName={titleClassName}
                title={title}
            />
        );
    }

    return (
        <HeaderCell
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...otherProps}
            titleClassName={_cs(styles.timelineHeaderTitle, titleClassName)}
            title={(
                <>
                    <span className={styles.visuallyHidden}>{title}</span>
                    <RawDisplay
                        valueType="date"
                        value={dateRange.start}
                    />
                    <RawDisplay
                        valueType="date"
                        value={dateRange.end}
                    />
                </>
            )}
        />
    );
}
