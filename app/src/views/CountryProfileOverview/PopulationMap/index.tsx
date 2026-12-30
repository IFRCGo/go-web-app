import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Legend,
    ListView,
    NumberDisplay,
    Section,
    SourceDisplay,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToMap,
    unique,
} from '@togglecorp/fujs';
import {
    MapBounds,
    MapLayer,
} from '@togglecorp/re-map';
import {
    type FillLayer,
    type LineLayer,
    type LngLatBoundsLike,
    type SymbolLayer,
} from 'mapbox-gl';

import BaseMap from '#components/domain/BaseMap';
import GoMapContainer from '#components/GoMapContainer';
import MapPopup from '#components/MapPopup';
import Link from '#components/next/Link';
import useCountry from '#hooks/domain/useCountry';
import {
    COLOR_BLACK,
    COLOR_CHOROPLETH_HIGH,
    COLOR_CHOROPLETH_LOW,
    COLOR_CHOROPLETH_MEDIUM,
    COLOR_DARK_GREY,
    COLOR_MAP_LAND,
    COLOR_WHITE,
    DEFAULT_MAP_PADDING,
    DURATION_MAP_ZOOM,
} from '#utils/constants';
import { getGeoJsonBounds } from '#utils/geo';
import { type MapLayerOptions } from '#utils/map';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type PopulationData = GoApiResponse<'/api/v2/country/{id}/databank/'>['wb_population'] | undefined
interface Props {
    data: PopulationData;
}

interface DistrictProperties {
    district_id: number;
    country_id: number;
    name: string;
}

interface ClickedPoint {
    feature: GeoJSON.Feature<GeoJSON.Point, DistrictProperties>;
    lngLat: mapboxgl.LngLatLike;
}

const hiddenSymbolLayerOptions: MapLayerOptions<SymbolLayer> = {
    type: 'symbol',
    layout: { visibility: 'none' },
};

interface PopulationGroup {
    min: number;
    /** Undefined for the last group, which has no upper bound */
    max?: number;
    color: string;
}

// NOTE: fewer groups keep the ends of the scale, so their colours stay apart
function getGroupColors(numGroups: number) {
    if (numGroups === 3) {
        return [COLOR_CHOROPLETH_LOW, COLOR_CHOROPLETH_MEDIUM, COLOR_CHOROPLETH_HIGH];
    }
    if (numGroups === 2) {
        return [COLOR_CHOROPLETH_LOW, COLOR_CHOROPLETH_HIGH];
    }
    return [COLOR_CHOROPLETH_MEDIUM];
}

function roundToTwoSignificantDigits(value: number) {
    return Number(value.toPrecision(2));
}

/**
 * Up to three groups that split the districts in thirds; populations differ
 * too much from country to country for fixed groups. The breaks are rounded,
 * so the legend reads easily
 */
function getPopulationGroups(populations: number[]): PopulationGroup[] {
    const sorted = [...populations].sort((a, b) => a - b);
    const lowest = sorted[0];
    if (isNotDefined(lowest)) {
        return [];
    }
    const breaks = unique(
        [1, 2]
            .map((third) => sorted[Math.floor((sorted.length * third) / 3)])
            .filter(isDefined)
            .map(roundToTwoSignificantDigits),
    ).filter((value) => value > lowest);

    const colors = getGroupColors(breaks.length + 1);
    return [0, ...breaks].map((min, index) => ({
        min,
        max: breaks[index],
        color: colors[index] ?? COLOR_CHOROPLETH_HIGH,
    }));
}

function getPopulationGroup(groups: PopulationGroup[], population: number) {
    return groups.findLast((group) => population >= group.min);
}

function populationGroupKeySelector(group: PopulationGroup) {
    return group.min;
}

function populationGroupColorSelector(group: PopulationGroup) {
    return group.color;
}

function PopulationMap(props: Props) {
    const { data } = props;
    const [
        clickedPointProperties,
        setClickedPointProperties,
    ] = useState<ClickedPoint | undefined>();

    const strings = useTranslation(i18n);

    const countryData = useCountry({ id: data?.id ?? -1 });

    const bounds: LngLatBoundsLike | undefined = (
        isDefined(countryData) && isDefined(countryData.bbox)
    ) ? getGeoJsonBounds(countryData.bbox)
        : undefined;

    const populationGroups = useMemo(() => getPopulationGroups(
        data?.districts.map(({ population }) => population).filter(isDefined) ?? [],
    ), [data]);

    const hasPopulationData = populationGroups.length > 0;

    const populationGroupLabelSelector = useCallback(
        (group: PopulationGroup) => {
            const min = (
                <NumberDisplay
                    value={group.min}
                    format="compact"
                    formatOptions={{ maximumFractionDigits: 1 }}
                />
            );
            if (isNotDefined(group.max)) {
                return resolveToComponent(strings.populationMinimumLabel, { min });
            }
            return resolveToComponent(strings.populationRangeLabel, {
                min,
                max: (
                    <NumberDisplay
                        value={group.max}
                        format="compact"
                        formatOptions={{ maximumFractionDigits: 1 }}
                    />
                ),
            });
        },
        [strings],
    );

    const districtsMap = useMemo(() => (
        listToMap(
            data?.districts ?? [],
            (district) => district.id ?? '<no-key>',
        )
    ), [data]);

    const handleDistrictClick = useCallback((
        feature: mapboxgl.MapboxGeoJSONFeature,
        lngLat: mapboxgl.LngLatLike,
    ) => {
        setClickedPointProperties({
            feature: feature as unknown as ClickedPoint['feature'],
            lngLat,
        });
        return false;
    }, []);

    const handlePointClose = useCallback(
        () => {
            setClickedPointProperties(undefined);
        },
        [setClickedPointProperties],
    );

    const districtFillOptions = useMemo<MapLayerOptions<FillLayer>>(
        () => {
            if (
                isNotDefined(data)
                || isNotDefined(data.iso3)
                || isNotDefined(data.districts)
                || data.districts.length === 0
            ) {
                return {
                    type: 'fill',
                    layout: {
                        visibility: 'none',
                    },
                };
            }

            const districtColors = data.districts.flatMap(({ code, population }) => {
                const group = isDefined(population)
                    ? getPopulationGroup(populationGroups, population)
                    : undefined;
                return isDefined(group) ? [code, group.color] : [];
            });

            if (districtColors.length === 0) {
                return {
                    type: 'fill',
                    layout: {
                        visibility: 'none',
                    },
                };
            }

            return {
                type: 'fill',
                filter: ['==', ['get', 'country_iso3'], data.iso3.toUpperCase()],
                paint: {
                    'fill-opacity': 1,
                    // NOTE: a district without a population takes the land colour,
                    // which the lightest group stands out from
                    'fill-color': [
                        'match',
                        ['get', 'code'],
                        ...districtColors,
                        COLOR_MAP_LAND,
                    ],
                    'fill-outline-color': undefined,
                },
                layout: {
                    visibility: 'visible',
                },
            };
        },
        [data, populationGroups],
    );

    const countryFillOptions = useMemo<MapLayerOptions<FillLayer>>(
        () => {
            if (isNotDefined(data) || isNotDefined(data.iso3)) {
                return {
                    type: 'fill',
                    layout: {
                        visibility: 'none',
                    },
                };
            }

            return {
                type: 'fill',
                paint: {
                    'fill-color': COLOR_DARK_GREY,
                    'fill-opacity': [
                        'match',
                        ['get', 'iso3'],
                        data.iso3.toUpperCase(),
                        1,
                        0.1,
                    ],
                    'fill-outline-color': undefined,
                },
                layout: {
                    visibility: 'visible',
                },
            };
        },
        [data],
    );

    const countryLineOptions = useMemo<MapLayerOptions<LineLayer>>(
        () => ({
            type: 'line',
            layout: {
                visibility: 'none',
            },
        }),
        [],
    );

    const districtLineOptions = useMemo<MapLayerOptions<LineLayer>>(
        () => {
            if (isNotDefined(data) || isNotDefined(data.iso3)) {
                return {
                    type: 'line',
                    layout: {
                        visibility: 'none',
                    },
                };
            }

            return {
                type: 'line',
                filter: ['==', ['get', 'country_iso3'], data.iso3.toUpperCase()],
                paint: {
                    'line-color': [
                        'case',
                        ['boolean', ['feature-state', 'hovered'], false],
                        COLOR_DARK_GREY,
                        COLOR_WHITE,
                    ],
                    'line-opacity': 1,
                },
                layout: {
                    visibility: 'visible',
                },
            };
        },
        [data],
    );

    const districtSymbolOptions = useMemo<MapLayerOptions<SymbolLayer>>(
        () => {
            if (isNotDefined(data) || isNotDefined(data.iso3)) {
                return {
                    type: 'symbol',
                    layout: {
                        visibility: 'none',
                    },
                };
            }

            return {
                type: 'symbol',
                filter: ['==', ['get', 'country_iso3'], data.iso3.toUpperCase()],
                paint: {
                    'text-color': COLOR_BLACK,
                    'text-opacity': 1,
                    'text-halo-blur': 6,
                    'text-halo-width': 3,
                    'text-halo-color': COLOR_WHITE,
                },
            };
        },
        [data],
    );

    const selectedDistrict = clickedPointProperties?.feature.properties.district_id
        ? districtsMap[clickedPointProperties.feature.properties.district_id]
        : undefined;

    return (
        <Section
            heading={strings.populationMapTitle}
            empty={!hasPopulationData}
            messages={{ empty: strings.populationMapEmptyMessage }}
            footer={hasPopulationData && (
                <Legend
                    layout="inline"
                    label={strings.populationLegendLabel}
                    items={populationGroups}
                    keySelector={populationGroupKeySelector}
                    labelSelector={populationGroupLabelSelector}
                    colorSelector={populationGroupColorSelector}
                />
            )}
            footerActions={hasPopulationData && (
                <SourceDisplay>
                    <Link
                        href="https://data.worldbank.org/"
                        external
                        variant="underline"
                    >
                        {strings.populationMapWorldBank}
                    </Link>
                </SourceDisplay>
            )}
        >
            <BaseMap
                baseLayers={(
                    <>
                        <MapLayer
                            layerKey="background"
                            layerOptions={{
                                type: 'background',
                                paint: { 'background-color': COLOR_WHITE },
                            }}
                        />
                        <MapLayer
                            layerKey="admin-0"
                            layerOptions={countryFillOptions}
                        />
                        <MapLayer
                            layerKey="admin-1-highlight"
                            layerOptions={districtFillOptions}
                            hoverable
                            onClick={handleDistrictClick}
                        />
                        <MapLayer
                            layerKey="admin-0-boundary-mask"
                            layerOptions={countryLineOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-boundary"
                            layerOptions={countryLineOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-boundary-disputed"
                            layerOptions={countryLineOptions}
                        />
                        <MapLayer
                            layerKey="admin-1-boundary"
                            layerOptions={districtLineOptions}
                        />
                        <MapLayer
                            layerKey="admin-1-label"
                            layerOptions={districtSymbolOptions}
                        />
                        {/* NOTE: a country label repeats what the page already names */}
                        <MapLayer
                            layerKey="admin-0-label"
                            layerOptions={hiddenSymbolLayerOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-label-priority"
                            layerOptions={hiddenSymbolLayerOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-label-non-independent"
                            layerOptions={hiddenSymbolLayerOptions}
                        />
                        <MapLayer
                            layerKey="hillshade"
                            layerOptions={{ type: 'fill', layout: { visibility: 'none' } }}
                        />
                    </>
                )}
            >
                <GoMapContainer
                    title="Population Map"
                />
                <MapBounds
                    duration={DURATION_MAP_ZOOM}
                    bounds={bounds}
                    padding={DEFAULT_MAP_PADDING}
                />
                {clickedPointProperties?.lngLat && selectedDistrict && (
                    <MapPopup
                        onCloseButtonClick={handlePointClose}
                        coordinates={clickedPointProperties.lngLat}
                        heading={clickedPointProperties.feature.properties.name}
                    >
                        <ListView
                            layout="block"
                            spacing="2xs"
                        >
                            <DataDisplay
                                label={strings.populationPopupYearLabel}
                                value={selectedDistrict.year}
                                variant="plain"
                            />
                            <DataDisplay
                                label={strings.populationLegendLabel}
                                value={selectedDistrict.population}
                                valueType="number"
                                variant="plain"
                            />
                        </ListView>
                    </MapPopup>
                )}
            </BaseMap>
        </Section>
    );
}

export default PopulationMap;
