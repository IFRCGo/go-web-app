import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    ListView,
} from '@ifrc-go/ui/next';
import {
    type DateLike,
    getNumberOfDays,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    startDate: DateLike | undefined | null;
    endDate: DateLike | undefined | null;
}

function TimelineProgressBar(props: Props) {
    const {
        startDate,
        endDate,
    } = props;

    const strings = useTranslation(i18n);

    const start = useMemo(() => (
        isDefined(startDate) ? new Date(startDate) : undefined
    ), [startDate]);
    const end = useMemo(() => (
        isDefined(endDate) ? new Date(endDate) : undefined
    ), [endDate]);
    const today = useMemo(() => new Date(), []);

    const progress = useMemo(() => {
        if (isNotDefined(start) || isNotDefined(end)) {
            return 0;
        }

        if (today <= start) {
            return 0;
        }

        if (today >= end) {
            return 100;
        }

        const total = getNumberOfDays(start, end);
        const numDaysSinceStart = getNumberOfDays(start, today);
        return (100 * numDaysSinceStart) / total;
    }, [end, start, today]);

    const hasDates = isDefined(start) && isDefined(end);

    // NOTE: a missing date shows as empty with no progress, so the card is never blank
    return (
        <div className={styles.timelineProgressBar}>
            <div className={styles.startBorder} />
            <div className={styles.progressSection}>
                <div className={styles.barTrack}>
                    <div
                        className={styles.progress}
                        style={{ width: `${progress}%` }}
                    />
                    {hasDates && (
                        <div
                            className={styles.thumb}
                            style={{ left: `calc(${progress}% - 0.5rem * ${progress / 100})` }}
                        />
                    )}
                </div>
                <ListView layoutOptions={{ align: 'between' }}>
                    <DataDisplay
                        label={strings.startLabel}
                        value={start}
                        valueType="date"
                        textSize="sm"
                        layout="block"
                    />
                    <div className={styles.endLabel}>
                        <DataDisplay
                            label={strings.endLabel}
                            value={end}
                            valueType="date"
                            textSize="sm"
                            layout="block"
                        />
                    </div>
                </ListView>
            </div>
            <div className={styles.endBorder} />
        </div>
    );
}

export default TimelineProgressBar;
