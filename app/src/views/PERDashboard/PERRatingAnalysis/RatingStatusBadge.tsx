import {
    ColorPreview,
    Tag,
} from '@ifrc-go/ui/next';

import { getPerRatingColor } from '#utils/domain/per';

import { getPERRatingLevel } from './ratingScale';
import usePERRatingLevelLabels from './usePERRatingLevelLabels';

interface Props {
    rating: number;
}

function RatingStatusBadge({ rating }: Props) {
    const ratingLevelLabels = usePERRatingLevelLabels();
    const level = getPERRatingLevel(rating);

    // NOTE: the swatch keeps the PER rating colour that the trend bars use too; a tag
    // only takes status colours
    return (
        <Tag
            label={ratingLevelLabels[level]}
            before={<ColorPreview value={getPerRatingColor(level)} />}
        />
    );
}

export default RatingStatusBadge;
