import {
    useContext,
    useId,
} from 'react';
import {
    _cs,
    compareNumber,
    isDefined,
} from '@togglecorp/fujs';

import LanguageContext from '#contexts/language';
import TooltipLayout from '#next/base/TooltipLayout';

import styles from './styles.module.css';

const NUM_MONTHS = 12;

export interface Props<DATUM> {
    className?: string;
    /** Names the chart for assistive technology */
    ariaLabel: string;
    data: DATUM[] | null | undefined;
    keySelector: (datum: DATUM) => string | number;
    /** The text on the item's bars */
    labelSelector: (datum: DATUM) => string;
    /** The months the item covers, 1 for January; each run of consecutive months is one bar */
    monthsSelector: (datum: DATUM) => number[] | null | undefined;
    /** The band the item sits in, named by this text; bands follow the order of the data */
    groupSelector: (datum: DATUM) => string;
    /** The colour of the item's bars; gray without one */
    colorSelector?: (datum: DATUM) => string | undefined;
    /** Extra detail shown on hover and focus */
    tooltipSelector?: (datum: DATUM) => React.ReactNode;
}

interface Bar<DATUM> {
    key: string;
    datum: DATUM;
    label: string;
    /** 1 for January */
    startMonth: number;
    /** The month after the last one */
    endMonth: number;
}

/** Splits sorted months into runs of consecutive ones, as [start, end) pairs */
function getMonthRuns(months: number[]) {
    const sortedMonths = [...new Set(months)]
        .filter((month) => month >= 1 && month <= NUM_MONTHS)
        .sort(compareNumber);

    return sortedMonths.reduce<{ start: number; end: number }[]>((runs, month) => {
        const lastRun = runs[runs.length - 1];
        if (lastRun && lastRun.end === month) {
            lastRun.end = month + 1;
            return runs;
        }
        return [...runs, { start: month, end: month + 1 }];
    }, []);
}

/**
 * Puts each bar in the first row where it overlaps no other bar, so bars
 * that do not clash share a row
 */
function packIntoRows<DATUM>(bars: Bar<DATUM>[]) {
    const rows: Bar<DATUM>[][] = [];
    [...bars]
        .sort((a, b) => compareNumber(a.startMonth, b.startMonth))
        .forEach((bar) => {
            const freeRow = rows.find((row) => row.every(
                (other) => other.endMonth <= bar.startMonth || other.startMonth >= bar.endMonth,
            ));
            if (freeRow) {
                freeRow.push(bar);
            } else {
                rows.push([bar]);
            }
        });
    return rows;
}

function getMonthDate(month: number) {
    return new Date(2000, month - 1, 1);
}

interface GroupProps<DATUM> {
    label: string;
    bars: Bar<DATUM>[];
    colorSelector: Props<DATUM>['colorSelector'];
    tooltipSelector: Props<DATUM>['tooltipSelector'];
    longMonthFormat: Intl.DateTimeFormat;
}

function Group<DATUM>(props: GroupProps<DATUM>) {
    const {
        label,
        bars,
        colorSelector,
        tooltipSelector,
        longMonthFormat,
    } = props;

    const labelId = useId();
    const rows = packIntoRows(bars);

    return (
        <div
            className={styles.group}
            role="group"
            aria-labelledby={labelId}
            style={{ '--num-rows': rows.length } as React.CSSProperties}
        >
            <div
                id={labelId}
                className={styles.groupLabel}
            >
                {label}
            </div>
            {Array.from({ length: NUM_MONTHS }, (_, index) => (
                <div
                    key={index}
                    className={_cs(
                        styles.monthCell,
                        index === NUM_MONTHS - 1 && styles.lastMonthCell,
                    )}
                    style={{ gridColumn: index + 2 }}
                    aria-hidden
                />
            ))}
            {rows.flatMap((row, rowIndex) => row.map((bar) => {
                const tooltip = tooltipSelector?.(bar.datum);
                return (
                    <div
                        key={bar.key}
                        className={styles.bar}
                        style={{
                            // NOTE: the band's name is the first column, padding the first row
                            gridColumn: `${bar.startMonth + 1} / ${bar.endMonth + 1}`,
                            gridRow: rowIndex + 2,
                            backgroundColor: colorSelector?.(bar.datum),
                        }}
                        // NOTE: focusable so keyboard users can reach the details in the tooltip
                        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                        tabIndex={tooltip ? 0 : undefined}
                    >
                        <span className={styles.barLabel}>{bar.label}</span>
                        <span className={styles.visuallyHidden}>
                            {longMonthFormat.format(getMonthDate(bar.startMonth))}
                            {bar.endMonth - bar.startMonth > 1 && (
                                ` – ${longMonthFormat.format(getMonthDate(bar.endMonth - 1))}`
                            )}
                        </span>
                        {tooltip && (
                            <TooltipLayout
                                heading={bar.label}
                                description={tooltip}
                            />
                        )}
                    </div>
                );
            }))}
        </div>
    );
}

/**
 * Periods that recur each year, such as seasons, as bars over a twelve-month
 * axis. Items are grouped into named bands; within a band, bars that do not
 * overlap share a row. Each bar carries its months as text, so the chart
 * reads without seeing the bars.
 */
function MonthRangeChart<DATUM>(props: Props<DATUM>) {
    const {
        className,
        ariaLabel,
        data,
        keySelector,
        labelSelector,
        monthsSelector,
        groupSelector,
        colorSelector,
        tooltipSelector,
    } = props;

    const { currentLanguage } = useContext(LanguageContext);
    const shortMonthFormat = new Intl.DateTimeFormat(currentLanguage, { month: 'short' });
    const narrowMonthFormat = new Intl.DateTimeFormat(currentLanguage, { month: 'narrow' });
    const longMonthFormat = new Intl.DateTimeFormat(currentLanguage, { month: 'long' });

    const groups = (data ?? []).reduce<{ label: string; bars: Bar<DATUM>[] }[]>(
        (acc, datum) => {
            const runs = getMonthRuns(monthsSelector(datum) ?? []);
            if (runs.length === 0) {
                return acc;
            }
            const groupLabel = groupSelector(datum);
            const datumKey = keySelector(datum);
            const bars = runs.map((run) => ({
                key: `${datumKey}-${run.start}`,
                datum,
                label: labelSelector(datum),
                startMonth: run.start,
                endMonth: run.end,
            }));

            const group = acc.find((item) => item.label === groupLabel);
            if (isDefined(group)) {
                group.bars.push(...bars);
                return acc;
            }
            return [...acc, { label: groupLabel, bars }];
        },
        [],
    );

    return (
        <div className={_cs(styles.monthRangeChart, className)}>
            <div
                className={styles.chart}
                role="group"
                aria-label={ariaLabel}
            >
                {groups.map((group) => (
                    <Group
                        key={group.label}
                        label={group.label}
                        bars={group.bars}
                        colorSelector={colorSelector}
                        tooltipSelector={tooltipSelector}
                        longMonthFormat={longMonthFormat}
                    />
                ))}
                <div
                    className={styles.monthAxis}
                    aria-hidden
                >
                    {Array.from({ length: NUM_MONTHS }, (_, index) => (
                        <div
                            key={index}
                            className={styles.monthName}
                            style={{ gridColumn: index + 2 }}
                        >
                            <span className={styles.shortMonthName}>
                                {shortMonthFormat.format(getMonthDate(index + 1))}
                            </span>
                            <span className={styles.narrowMonthName}>
                                {narrowMonthFormat.format(getMonthDate(index + 1))}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default MonthRangeChart;
