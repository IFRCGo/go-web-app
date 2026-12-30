import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import RawDisplay from '#next/base/RawDisplay';
import TooltipLayout from '#next/base/TooltipLayout';
import type {
    NumberFormatOptions,
    NumberFormatPreset,
} from '#utils/format';

import styles from './styles.module.css';

export interface Props<DATUM> {
    className?: string;
    /** Names the chart for assistive technology */
    ariaLabel: string;
    data: DATUM[] | null | undefined;
    keySelector: (datum: DATUM) => string | number;
    valueSelector: (datum: DATUM) => number | null | undefined;
    labelSelector: (datum: DATUM) => React.ReactNode;
    /** Extra detail shown on hover */
    tooltipSelector?: (datum: DATUM) => React.ReactNode;
    /** The colour of each bar; defaults to the primary red */
    colorSelector?: (datum: DATUM) => string;
    /** The value of a full bar; defaults to the largest value */
    maxValue?: number;
    /** The number of bars shown; defaults to 5 */
    maxRows?: number;
    /** Keeps the order of the data instead of putting the largest values first */
    withoutSorting?: boolean;
    format?: NumberFormatPreset;
    formatOptions?: NumberFormatOptions;
}

/**
 * Horizontal bars for the largest values (or the data in its order, with
 * `withoutSorting`), each with its label and value as text, so the chart
 * reads without seeing the bars.
 */
function BarChart<DATUM>(props: Props<DATUM>) {
    const {
        className,
        ariaLabel,
        data,
        keySelector,
        valueSelector,
        labelSelector,
        tooltipSelector,
        colorSelector,
        maxValue: maxValueFromProps,
        maxRows = 5,
        withoutSorting,
        format,
        formatOptions,
    } = props;

    const definedRows = (data ?? [])
        .map((datum) => {
            const value = valueSelector(datum);
            return isDefined(value)
                ? {
                    key: keySelector(datum),
                    value,
                    label: labelSelector(datum),
                    datum,
                }
                : undefined;
        })
        .filter(isDefined);
    const orderedRows = withoutSorting
        ? definedRows
        : definedRows.sort((a, b) => b.value - a.value);
    const rows = orderedRows.slice(0, maxRows);

    const maxValue = maxValueFromProps ?? Math.max(0, ...rows.map((row) => row.value));
    const fullValue = maxValue === 0 ? 1 : maxValue;

    return (
        <div
            className={_cs(styles.barChart, className)}
            role="group"
            aria-label={ariaLabel}
        >
            {rows.map((row) => {
                const tooltip = tooltipSelector?.(row.datum);
                return (
                    <div
                        key={row.key}
                        className={styles.row}
                    >
                        {tooltip && (
                            <TooltipLayout
                                heading={row.label}
                                description={tooltip}
                            />
                        )}
                        <div
                            className={styles.label}
                            // NOTE: the label keeps to one line; its full text shows on hover
                            title={typeof row.label === 'string' ? row.label : undefined}
                        >
                            {row.label}
                        </div>
                        <div
                            className={styles.barArea}
                            aria-hidden
                        >
                            <div className={styles.track}>
                                <div
                                    className={styles.bar}
                                    style={{
                                        width: `${(Math.max(row.value, 0) / fullValue) * 100}%`,
                                        backgroundColor: colorSelector?.(row.datum),
                                    }}
                                />
                            </div>
                        </div>
                        <RawDisplay
                            className={styles.value}
                            valueType="number"
                            value={row.value}
                            format={format}
                            formatOptions={formatOptions}
                        />
                    </div>
                );
            })}
        </div>
    );
}

export default BarChart;
