import {
    ArrowDownSmallFillIcon,
    ArrowUpSmallFillIcon,
} from '@ifrc-go/icons';
import { Tag } from '@ifrc-go/ui/next';

interface Props {
    value: number;
    direction: 'up' | 'down';
}

function RatingChange({ value, direction }: Props) {
    const isUp = direction === 'up';

    return (
        <Tag
            label={Math.abs(value).toFixed(2)}
            before={isUp ? <ArrowUpSmallFillIcon /> : <ArrowDownSmallFillIcon />}
            status={isUp ? 'positive' : 'negative'}
        />
    );
}

export default RatingChange;
