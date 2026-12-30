import { useId } from 'react';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import RawDisplay from '#next/base/RawDisplay';
import TextLayout from '#next/base/TextLayout';
import type { StatusType } from '#utils/style';

import styles from './styles.module.css';

interface BaseProps {
    className?: string;
    /** What is measured, such as "Funding coverage" */
    heading?: React.ReactNode;
    description?: React.ReactNode;
    /** A missing value (or total) is unknown, so the percentage shows the missing-value text */
    value: number | null | undefined;
    totalValue: number | null | undefined;
    /** Shows the percentage at the end of the heading row, or after the bar without a heading */
    withPercentage?: boolean;
    /** Defaults to md; lg for a bar that is the main reading of its row, such as a rating */
    size?: 'md' | 'lg';
    /** Divides the bar into this many equal steps, such as 5 for a rating out of 5 */
    steps?: number;
}

/** default: the brand blue; primary: the brand red, as for funding coverage in tables */
export type ProgressBarVariant = 'default' | 'primary';

/** A variant, a status colour, or a colour from the data (a hazard or sector colour) */
type ColorProps =
    | { variant?: ProgressBarVariant; status?: never; color?: never }
    | { variant?: never; status?: StatusType; color?: never }
    | { variant?: never; status?: never; color: string };

export type Props = BaseProps & ColorProps;

const statusToClassName: Record<StatusType, string> = {
    positive: styles.positive,
    information: styles.information,
    warning: styles.warning,
    negative: styles.negative,
};

/**
 * A bar showing how much of a known total is reached, such as funding
 * coverage. Screen readers get a native <meter> named by the heading.
 */
function ProgressBar(props: Props) {
    const {
        className,
        heading,
        description,
        value: valueFromProps,
        totalValue: totalValueFromProps,
        withPercentage,
        size = 'md',
        steps,
        variant = 'default',
        status,
        color,
    } = props;

    const headingId = useId();
    const known = isDefined(valueFromProps) && isDefined(totalValueFromProps);
    const value = valueFromProps ?? 0;
    const totalValue = totalValueFromProps ?? 0;
    const percentage = totalValue === 0 ? 0 : (value / totalValue) * 100;
    const stepPositions = isDefined(steps) && steps > 1
        ? Array.from({ length: steps - 1 }, (_, index) => ((index + 1) / steps) * 100)
        : [];

    const percentageNode = (
        <RawDisplay
            valueType="number"
            value={known ? percentage : undefined}
            format="percent"
        />
    );
    const track = (
        <div
            className={styles.track}
            aria-hidden
        >
            <div
                className={styles.bar}
                style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }}
            />
            {stepPositions.map((position) => (
                <span
                    key={position}
                    className={styles.stepDivider}
                    style={{ insetInlineStart: `${position}%` }}
                />
            ))}
        </div>
    );

    return (
        <div
            className={_cs(
                styles.progressBar,
                size === 'lg' && styles.large,
                variant === 'primary' && styles.primary,
                isDefined(status) && statusToClassName[status],
                className,
            )}
            style={isDefined(color) ? { '--bar-color': color } as React.CSSProperties : undefined}
        >
            {heading && (
                <div className={styles.headingRow}>
                    <span id={headingId}>{heading}</span>
                    {withPercentage && percentageNode}
                </div>
            )}
            {known && (
                <meter
                    className={styles.meter}
                    min={0}
                    max={totalValue || 1}
                    value={Math.min(value, totalValue || 1)}
                    aria-labelledby={heading ? headingId : undefined}
                />
            )}
            {/* NOTE: without a heading, the percentage ends the bar's own row */}
            {!heading && withPercentage ? (
                <div className={styles.barRow}>
                    {track}
                    <span className={styles.percentage}>
                        {percentageNode}
                    </span>
                </div>
            ) : track}
            {description && (
                <TextLayout
                    as="div"
                    textColor="light"
                    textSize="sm"
                >
                    {description}
                </TextLayout>
            )}
        </div>
    );
}

export default ProgressBar;
