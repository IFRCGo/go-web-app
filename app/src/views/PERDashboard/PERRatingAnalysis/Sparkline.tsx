import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Tooltip,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';

import { getPerRatingColor } from '#utils/domain/per';

import { getPERRatingLevel } from './ratingScale';
import type { CycleRating } from './types';
import usePERRatingLevelLabels from './usePERRatingLevelLabels';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    /** Names the rating in the tooltips */
    name: string;
    cycleRatings: CycleRating[];
}

function Sparkline({
    name,
    cycleRatings,
}: Props) {
    const strings = useTranslation(i18n);
    const ratingLevelLabels = usePERRatingLevelLabels();

    const bars = cycleRatings.map((cycleRating) => {
        const {
            cycle,
            rating,
        } = cycleRating;
        const level = getPERRatingLevel(rating);
        return (
            <div
                key={cycle}
                className={styles.sparklineBar}
                style={{
                    height: `${(rating + 2) * 12}%`,
                    backgroundColor: getPerRatingColor(level),
                }}
            >
                <Tooltip
                    heading={name}
                    description={(
                        <ListView
                            layout="block"
                            spacing="none"
                        >
                            <span>
                                {resolveToString(
                                    strings.ratingSparklineCycleLabel,
                                    { cycle },
                                )}
                            </span>
                            <span>
                                {rating.toFixed(2)}
                                {' / 5.0'}
                            </span>
                            <span>{ratingLevelLabels[level]}</span>
                        </ListView>
                    )}
                />
            </div>
        );
    });

    return (
        <div
            className={styles.sparkline}
            role="img"
            aria-label={strings.ratingSparklineLabel}
        >
            {bars}
        </div>
    );
}

export default Sparkline;
