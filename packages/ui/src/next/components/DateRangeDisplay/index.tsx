import { useContext } from 'react';
import {
    _cs,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import DefaultsContext from '#contexts/defaults';
import useTranslation from '#hooks/useTranslation';
import RawDisplay from '#next/base/RawDisplay';
import type { DateLike } from '#utils/common';

import i18n from './i18n.json';
import styles from './styles.module.css';

export interface Props {
    className?: string;
    startDate: DateLike | null | undefined;
    endDate: DateLike | null | undefined;
    /** Date format tokens for both ends; defaults to yyyy-MM-dd */
    format?: string;
    /** Shown when both dates are missing; defaults to "--" from the defaults context */
    invalidText?: React.ReactNode;
}

/**
 * A start and end date, each in its own <time dateTime> element, joined by
 * "to" (a dash would read as part of the date format). Without an end it
 * shows the start alone; when both are missing it shows one empty value.
 */
function DateRangeDisplay(props: Props) {
    const {
        className,
        startDate,
        endDate,
        format,
        invalidText: invalidTextFromProps,
    } = props;

    const strings = useTranslation(i18n);
    const { invalidText: defaultInvalidText } = useContext(DefaultsContext);
    const invalidText = invalidTextFromProps ?? defaultInvalidText;

    if (isNotDefined(startDate) && isNotDefined(endDate)) {
        return <span className={className}>{invalidText}</span>;
    }

    return (
        <span className={_cs(styles.dateRangeDisplay, className)}>
            <RawDisplay
                valueType="date"
                value={startDate}
                format={format}
                invalidText={invalidText}
            />
            {isDefined(endDate) && (
                <>
                    <span>{strings.dateRangeSeparator}</span>
                    <RawDisplay
                        valueType="date"
                        value={endDate}
                        format={format}
                        invalidText={invalidText}
                    />
                </>
            )}
        </span>
    );
}

export default DateRangeDisplay;
