import { useContext } from 'react';
import {
    ChevronDownLineIcon,
    ChevronUpLineIcon,
} from '@ifrc-go/icons';
import { _cs } from '@togglecorp/fujs';

import ButtonLayout from '#next/base/ButtonLayout';
import RawButton from '#next/base/RawButton';
import RawDisplay from '#next/base/RawDisplay';
import TooltipLayout from '#next/base/TooltipLayout';
import type { DateLike } from '#utils/common';
import type {
    NumberFormatOptions,
    NumberFormatPreset,
} from '#utils/format';
import type { StatusType } from '#utils/style';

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
