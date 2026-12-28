import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Legend,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import { MapBounds } from '@togglecorp/re-map';
import {
    type FillPaint,
    type LngLatLike,
} from 'mapbox-gl';

import GlobalMap, { type AdminZeroFeatureProperties } from '#components/domain/GlobalMap';
import GoMapContainer from '#components/GoMapContainer';
import MapPopup from '#components/MapPopup';
import Link from '#components/next/Link';
import useCountry from '#hooks/domain/useCountry';
import {
    COLOR_CHOROPLETH_HIGH,
    COLOR_CHOROPLETH_LOW,
    COLOR_CHOROPLETH_MEDIUM,
    COLOR_MAP_LAND,
    DEFAULT_MAP_PADDING,
    DURATION_MAP_ZOOM,
} from '#utils/constants';
import { getCountryListBoundingBox } from '#utils/map';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type OperationLearningStatsResponse = GoApiResponse<'/api/v2/ops-learning/stats/'>;

interface ClickedCountry {
    countryId: number;
    name: string;
    learningCount: number;
    lngLat: LngLatLike;
}

interface LearningCountGroup {
    min: number;
    /** Undefined for the last group, which has no upper bound */
    max?: number;
    color: string;
}

// NOTE: fixed groups keep countries apart where a scale up to the largest
// count would leave most of them alike, as the counts are skewed
const learningCountGroups: LearningCountGroup[] = [
    { min: 1, max: 40, color: COLOR_CHOROPLETH_LOW },
    { min: 41, max: 100, color: COLOR_CHOROPLETH_MEDIUM },
    { min: 101, color: COLOR_CHOROPLETH_HIGH },
];

function getLearningCountGroup(count: number) {
    return learningCountGroups.findLast((group) => count >= group.min);
}

function learningCountGroupKeySelector(group: LearningCountGroup) {
    return group.min;
}

function learningCountGroupColorSelector(group: LearningCountGroup) {
    return group.color;
}

interface Props {
    learningByCountry: OperationLearningStatsResponse['learning_by_country'] | undefined;
}

function OperationalLearningMap(props: Props) {
    const strings = useTranslation(i18n);
    const { learningByCountry } = props;

    const [clickedCountry, setClickedCountry] = useState<ClickedCountry | undefined>();

    const countries = useCountry();

    const countriesMap = useMemo(() => (
        listToMap(countries, (country) => country.id)
    ), [countries]);

    const learningCountByCountryId = useMemo(() => (
        listToMap(learningByCountry, (item) => item.country_id, (item) => item.count)
    ), [learningByCountry]);

    const adminZeroFillPaint = useMemo((): FillPaint => {
        const countryColors = learningByCountry?.flatMap((item) => {
            const group = getLearningCountGroup(item.count);
            return isDefined(group) ? [item.country_id, group.color] : [];
        }) ?? [];

        if (countryColors.length === 0) {
            return { 'fill-color': COLOR_MAP_LAND };
        }

        return {
            'fill-color': [
                'match',
                ['get', 'country_id'],
                ...countryColors,
                COLOR_MAP_LAND,
            ],
        };
    }, [learningByCountry]);

    const learningCountGroupLabelSelector = useCallback(
        (group: LearningCountGroup) => (
            isDefined(group.max)
                ? resolveToString(
                    strings.learningCountRangeLabel,
                    { min: group.min, max: group.max },
                )
                : resolveToString(strings.learningCountMinimumLabel, { min: group.min })
        ),
        [strings],
    );

    const handleCountryClick = useCallback(
        (
            properties: AdminZeroFeatureProperties,
            lngLat: LngLatLike,
        ) => {
            const learningCount = learningCountByCountryId?.[properties.country_id];
            setClickedCountry(isDefined(learningCount) ? {
                countryId: properties.country_id,
                name: properties.name,
                learningCount,
                lngLat,
            } : undefined);
        },
        [learningCountByCountryId, setClickedCountry],
    );

    const handlePopupClose = useCallback(
        () => {
            setClickedCountry(undefined);
        },
        [setClickedCountry],
    );

    const bounds = useMemo(
        () => {
            if (isNotDefined(learningByCountry)) {
                return undefined;
            }
            const countryList = learningByCountry
                .map((d) => countriesMap?.[d.country_id])
                .filter(isDefined);
            return getCountryListBoundingBox(countryList);
        },
        [countriesMap, learningByCountry],
    );

    return (
        <GlobalMap
            adminZeroFillPaint={adminZeroFillPaint}
            onAdminZeroFillClick={handleCountryClick}
        >
            <GoMapContainer
                title={strings.downloadMapTitle}
                size="sm"
                footer={(
                    <Legend
                        layout="inline"
                        label={strings.learningCount}
                        items={learningCountGroups}
                        keySelector={learningCountGroupKeySelector}
                        labelSelector={learningCountGroupLabelSelector}
                        colorSelector={learningCountGroupColorSelector}
                    />
                )}
            />
            {isDefined(clickedCountry) && (
                <MapPopup
                    onCloseButtonClick={handlePopupClose}
                    coordinates={clickedCountry.lngLat}
                    heading={(
                        <Link
                            to="countriesLayout"
                            urlParams={{ countryId: clickedCountry.countryId }}
                        >
                            {clickedCountry.name}
                        </Link>
                    )}
                >
                    <DataDisplay
                        value={clickedCountry.learningCount}
                        label={strings.learningCount}
                        valueType="number"
                        variant="plain"
                    />
                </MapPopup>
            )}
            {isDefined(bounds) && (
                <MapBounds
                    duration={DURATION_MAP_ZOOM}
                    bounds={bounds}
                    padding={DEFAULT_MAP_PADDING}
                />
            )}
        </GlobalMap>
    );
}

export default OperationalLearningMap;
