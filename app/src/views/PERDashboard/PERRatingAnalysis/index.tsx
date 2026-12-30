import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    ArrowDropDownLineIcon,
    ArrowDropUpLineIcon,
    TableSortingLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    RadioInput,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import { getPerRatingColor } from '#utils/domain/per';

import RatingRow from './RatingRow';
import { getPERRatingLevel } from './ratingScale';
import type { Props } from './types';

import i18n from './i18n.json';

export type { Props } from './types';

type SortBy = 'number' | 'rating';
type SortDirection = 'asc' | 'desc';

interface SortOption {
    key: SortBy;
    label: string;
}

const sortKeySelector = (option: SortOption) => option.key;

// NOTE: The same format as `getFormattedComponentName` on the other PER pages, e.g. "14 A"
function getComponentNumber(component: { id: number; letter: string | null }): string {
    return [component.id, component.letter].filter(isDefined).join(' ');
}

function PERRatingAnalysis({
    overallRating,
    areaData,
    componentData,
}: Props) {
    const strings = useTranslation(i18n);
    const [sortBy, setSortBy] = useState<SortBy>('number');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

    // NOTE: choosing the active sort again (reported as undefined) flips its direction
    const handleSortChange = useCallback(
        (newSortBy: SortBy | undefined) => {
            if (newSortBy === undefined || newSortBy === sortBy) {
                setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
                return;
            }
            setSortDirection(newSortBy === 'rating' ? 'desc' : 'asc');
            setSortBy(newSortBy);
        },
        [sortBy, setSortDirection, sortDirection, setSortBy],
    );

    const sortedComponentData = [...componentData].sort((a, b) => {
        if (sortBy === 'number') {
            const numberOrder = a.id - b.id || (a.letter ?? '').localeCompare(b.letter ?? '');
            return sortDirection === 'asc' ? numberOrder : -numberOrder;
        }
        return sortDirection === 'asc'
            ? Number(a.rating ?? 0) - Number(b.rating ?? 0)
            : Number(b.rating ?? 0) - Number(a.rating ?? 0);
    });

    const sortDirectionIcon = useMemo(
        () => (sortDirection === 'asc'
            ? <ArrowDropUpLineIcon />
            : <ArrowDropDownLineIcon />),
        [sortDirection],
    );
    const sortOptions = useMemo<SortOption[]>(
        () => ([
            { key: 'number', label: strings.ratingSortComponent },
            { key: 'rating', label: strings.ratingSortRating },
        ]),
        [strings],
    );
    // NOTE: the icons of a sortable table column header
    const sortLabelSelector = useCallback(
        (option: SortOption) => (
            <ListView spacing="4xs">
                {option.label}
                {option.key === sortBy ? sortDirectionIcon : <TableSortingLineIcon />}
            </ListView>
        ),
        [sortBy, sortDirectionIcon],
    );

    return (
        <ListView
            layout="block"
            spacing="xl"
        >
            <RatingRow
                name={(
                    <Text
                        variant="strong"
                        textSize="sm"
                    >
                        {strings.ratingAverageLabel}
                    </Text>
                )}
                trendName={strings.ratingAverageLabel}
                rating={overallRating.rating}
                color={getPerRatingColor(getPERRatingLevel(overallRating.rating))}
                cycleRatings={overallRating.cycleRatings}
                change={overallRating.change}
                changeDirection={overallRating.changeDirection}
            />
            <Section heading={strings.ratingAreasHeading}>
                <ListView
                    layout="block"
                    spacing="lg"
                >
                    {areaData.map((area) => (
                        <RatingRow
                            key={area.name}
                            name={<Text textSize="sm">{area.name}</Text>}
                            trendName={area.name}
                            rating={area.rating}
                            color={area.areaColor ?? 'gray'}
                            cycleRatings={area.cycleRatings}
                            change={area.change}
                            changeDirection={area.changeDirection}
                        />
                    ))}
                </ListView>
            </Section>
            <Section
                heading={strings.ratingComponentsHeading}
                actions={(
                    <ListView
                        layout="inline"
                        spacing="xs"
                    >
                        <Text>{strings.ratingSortByLabel}</Text>
                        <RadioInput
                            name={undefined}
                            ariaLabel={strings.ratingSortByLabel}
                            options={sortOptions}
                            keySelector={sortKeySelector}
                            labelSelector={sortLabelSelector}
                            value={sortBy}
                            onChange={handleSortChange}
                            withDeselect
                            variant="text"
                        />
                    </ListView>
                )}
            >
                <ListView
                    layout="block"
                    spacing="lg"
                >
                    {sortedComponentData.map((component) => (
                        <RatingRow
                            key={component.key}
                            name={(
                                <Text textSize="sm">
                                    <Text variant="strong">
                                        {getComponentNumber(component)}
                                        :
                                    </Text>
                                    {' '}
                                    {component.name}
                                </Text>
                            )}
                            trendName={component.name}
                            rating={component.rating}
                            color={component.areaColor ?? 'gray'}
                            cycleRatings={component.cycleRatings}
                            change={component.change}
                            changeDirection={component.changeDirection}
                        />
                    ))}
                </ListView>
            </Section>
        </ListView>
    );
}

export default PERRatingAnalysis;
