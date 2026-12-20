import {
    InlineView,
    ListView,
    ProgressBar,
    Text,
} from '@ifrc-go/ui/next';

import RatingChange from './RatingChange';
import { MAX_PER_RATING } from './ratingScale';
import RatingStatusBadge from './RatingStatusBadge';
import Sparkline from './Sparkline';
import type { CycleRating } from './types';

interface Props {
    name: React.ReactNode;
    /** Names the rating in the trend tooltips */
    trendName: string;
    rating: number;
    /** Colour of the rating bar */
    color: string;
    cycleRatings: CycleRating[];
    change: number;
    changeDirection: 'up' | 'down';
}

function RatingRow(props: Props) {
    const {
        name,
        trendName,
        rating,
        color,
        cycleRatings,
        change,
        changeDirection,
    } = props;

    // NOTE: the name and the details sit in fixed-width columns, so the bars of all
    // rows share one scale; InlineView centres the name and bar on the row; the
    // change comes before the trend so the trends line up when a row has no change
    return (
        <ListView
            layout="grid"
            layoutOptions={{ sidebar: { position: 'start', size: 'md' } }}
            spacing="sm"
        >
            <InlineView wrapBreakpoint="none">
                {name}
            </InlineView>
            <ListView
                layout="grid"
                layoutOptions={{ sidebar: { position: 'end', size: 'md' } }}
                spacing="sm"
            >
                <InlineView wrapBreakpoint="none">
                    <ProgressBar
                        value={rating}
                        totalValue={MAX_PER_RATING}
                        color={color}
                        size="lg"
                        steps={MAX_PER_RATING}
                    />
                </InlineView>
                <ListView
                    layout="inline"
                    layoutOptions={{
                        align: 'between',
                        wrap: true,
                    }}
                    spacing="sm"
                >
                    <ListView spacing="sm">
                        <Text variant="strong">
                            {rating > 0 ? rating.toFixed(2) : '-'}
                        </Text>
                        <RatingStatusBadge rating={rating} />
                    </ListView>
                    <ListView spacing="sm">
                        {change !== 0 && (
                            <RatingChange
                                value={change}
                                direction={changeDirection}
                            />
                        )}
                        <Sparkline
                            name={trendName}
                            cycleRatings={cycleRatings}
                        />
                    </ListView>
                </ListView>
            </ListView>
        </ListView>
    );
}

export default RatingRow;
