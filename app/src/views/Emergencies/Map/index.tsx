import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Description,
    Legend,
    ListView,
    RadioInput,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
    listToGroupList,
    listToMap,
    unique,
} from '@togglecorp/fujs';
import {
    MapLayer,
    MapSource,
} from '@togglecorp/re-map';

import GlobalMap, { type AdminZeroFeatureProperties } from '#components/domain/GlobalMap';
import GoMapContainer from '#components/GoMapContainer';
import MapPopup from '#components/MapPopup';
import Link from '#components/next/Link';
import useCountryRaw from '#hooks/domain/useCountryRaw';
import useInputState from '#hooks/useInputState';
import { getNumAffected } from '#utils/domain/emergency';
import type { GoApiResponse } from '#utils/restRequest';

import {
    basePointLayerOptions,
    COLOR_MIXED_RESPONSE,
    COLOR_WITH_IFRC_RESPONSE,
    COLOR_WITHOUT_IFRC_RESPONSE,
    optionKeySelector,
    optionLabelSelector,
    outerCircleLayerOptionsForNumEvents,
    outerCircleLayerOptionsForPeopleTargeted,
    RESPONSE_LEVEL_MIXED_RESPONSE,
    RESPONSE_LEVEL_WITH_IFRC_RESPONSE,
    RESPONSE_LEVEL_WITHOUT_IFRC_RESPONSE,
    type ScaleOption,
} from './utils';

import i18n from './i18n.json';

const sourceOptions: mapboxgl.GeoJSONSourceSpecification = {
    type: 'geojson',
};

type EventResponse = GoApiResponse<'/api/v2/event/'>;
type EventListItem = NonNullable<EventResponse['results']>[number];

interface LegendOption {
    value: number;
    label: string;
    color: string;
}

function legendKeySelector(option: LegendOption) {
    return option.value;
}
function legendLabelSelector(option: LegendOption) {
    return option.label;
}
function legendColorSelector(option: LegendOption) {
    return option.color;
}

interface ClickedPoint {
    properties: AdminZeroFeatureProperties;
    lngLat: mapboxgl.LngLatLike;
}

interface Props {
    eventList: EventListItem[] | undefined;
}

function EmergenciesMap(props: Props) {
    const { eventList } = props;

    const [
        clickedPointProperties,
        setClickedPointProperties,
    ] = useState<ClickedPoint| undefined>();

    const [scaleBy, setScaleBy] = useInputState<ScaleOption['value']>('numAffected');
    const strings = useTranslation(i18n);

    const scaleOptions: ScaleOption[] = useMemo(() => ([
        { value: 'numAffected', label: strings.emergenciesScaleByNumPeopleAffected },
        { value: 'numEvents', label: strings.emergenciesScaleByNumEmergencies },
    ]), [
        strings.emergenciesScaleByNumPeopleAffected,
        strings.emergenciesScaleByNumEmergencies,
    ]);

    const legendOptions = useMemo<LegendOption[]>(() => ([
        {
            value: RESPONSE_LEVEL_WITHOUT_IFRC_RESPONSE,
            label: strings.emergenciesMapWithoutIFRC,
            color: COLOR_WITHOUT_IFRC_RESPONSE,
        },
        {
            value: RESPONSE_LEVEL_WITH_IFRC_RESPONSE,
            label: strings.emergenciesMapWithIFRC,
            color: COLOR_WITH_IFRC_RESPONSE,
        },
        {
            value: RESPONSE_LEVEL_MIXED_RESPONSE,
            label: strings.emergenciesMapMixResponse,
            color: COLOR_MIXED_RESPONSE,
        },
    ]), [
        strings.emergenciesMapWithoutIFRC,
        strings.emergenciesMapWithIFRC,
        strings.emergenciesMapMixResponse,
    ]);

    const countryResponse = useCountryRaw();

    const countryGroupedEvents = useMemo(() => {
        if (isNotDefined(countryResponse) || isNotDefined(eventList)) {
            return {};
        }

        const countryCentroidMap = listToMap(
            countryResponse?.filter(
                (country) => isTruthyString(country.iso3) && isDefined(country.centroid),
            ),
            (country) => country.iso3 ?? 'unknown',
            (country) => country.centroid,
        );

        const allEventCountries = eventList.flatMap(
            (event) => event.countries.map((country) => ({
                details: event,
                country: {
                    ...country,
                    centroid: country.iso3 ? countryCentroidMap?.[country.iso3] : undefined,
                },
            })),
        );

        return listToGroupList(
            allEventCountries,
            (eventCountry) => eventCountry.country.iso3 ?? 'unknown',
        );
    }, [eventList, countryResponse]);

    const countryCentroidGeoJson = useMemo(
        (): GeoJSON.FeatureCollection<GeoJSON.Geometry> => {
            const countryKeys = Object.keys(countryGroupedEvents);

            return {
                type: 'FeatureCollection' as const,
                features: countryKeys
                    .filter((key) => {
                        const groupedEvents = countryGroupedEvents[key]!;
                        const currentCountry = groupedEvents[0]!.country;

                        return currentCountry.independent || currentCountry.record_type;
                    })
                    .map((key) => {
                        const groupedEvents = countryGroupedEvents[key]!;
                        const currentEvent = groupedEvents[0]!;
                        const currentCountry = currentEvent.country;

                        if (
                            isNotDefined(currentCountry.centroid)
                            || isNotDefined(currentCountry.iso3)
                        ) {
                            return undefined;
                        }

                        let responseLevel = RESPONSE_LEVEL_WITHOUT_IFRC_RESPONSE;
                        const uniqueGroupedEvents = unique(
                            groupedEvents,
                            (event) => event.details.id,
                        );

                        if (uniqueGroupedEvents.length > 1) {
                            responseLevel = RESPONSE_LEVEL_MIXED_RESPONSE;
                        } else {
                            const event = currentEvent;
                            if (event.details.appeals && event.details.appeals.length > 0) {
                                responseLevel = RESPONSE_LEVEL_WITH_IFRC_RESPONSE;
                            }
                        }
                        const peopleAffected = sumSafe(
                            (groupedEvents.map(
                                (event) => (
                                    getNumAffected(event.details)
                                ),
                            )),
                        );

                        return {
                            type: 'Feature' as const,
                            geometry: currentCountry.centroid as {
                                type: 'Point',
                                coordinates: [number, number],
                            },
                            properties: {
                                id: key,
                                responseLevel,
                                numEvents: groupedEvents.length,
                                peopleAffected,
                            },
                        };
                    }).filter(isDefined) ?? [],
            };
        },
        [countryGroupedEvents],
    );

    const heading = resolveToComponent(
        strings.emergenciesMapTitle,
        { numEmergencies: eventList?.length ?? '--' },
    );

    const handleCountryClick = useCallback((
        properties: AdminZeroFeatureProperties,
        lngLat: mapboxgl.LngLatLike,
    ) => {
        setClickedPointProperties({
            properties,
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

    const popupDetails = clickedPointProperties
        ? countryGroupedEvents[clickedPointProperties.properties.iso3]
        : undefined;

    return (
        <Section
            heading={heading}
            actions={(
                <Link
                    to="allEmergencies"
                    variant="underline"
                    withLinkIcon
                >
                    {strings.emergenciesMapViewAll}
                </Link>
            )}
        >
            <GlobalMap onAdminZeroFillClick={handleCountryClick}>
                <GoMapContainer
                    title={strings.emergenciesDownloadMapTitle}
                    footer={(
                        <>
                            <RadioInput
                                label={strings.emergenciesScaleByLabel}
                                name={undefined}
                                options={scaleOptions}
                                keySelector={optionKeySelector}
                                labelSelector={optionLabelSelector}
                                value={scaleBy}
                                onChange={setScaleBy}
                            />
                            <ListView
                                layout="block"
                                spacing="sm"
                            >
                                <Legend
                                    items={legendOptions}
                                    keySelector={legendKeySelector}
                                    labelSelector={legendLabelSelector}
                                    colorSelector={legendColorSelector}
                                />
                                <Description textSize="sm">
                                    {strings.emergenciesMapDescription}
                                </Description>
                            </ListView>
                        </>
                    )}
                />
                <MapSource
                    sourceKey="points"
                    sourceOptions={sourceOptions}
                    geoJson={countryCentroidGeoJson}
                >
                    <MapLayer
                        layerKey="point-circle"
                        layerOptions={basePointLayerOptions}
                    />
                    <MapLayer
                        key={scaleBy}
                        layerKey="point-outer-circle"
                        layerOptions={
                            scaleBy === 'numEvents'
                                ? outerCircleLayerOptionsForNumEvents
                                : outerCircleLayerOptionsForPeopleTargeted
                        }
                    />
                </MapSource>
                {clickedPointProperties?.lngLat && (
                    <MapPopup
                        onCloseButtonClick={handlePointClose}
                        coordinates={clickedPointProperties.lngLat}
                        heading={(
                            <Link
                                to="countriesLayout"
                                urlParams={{
                                    countryId: clickedPointProperties.properties.country_id,
                                }}
                            >
                                {clickedPointProperties.properties.name}
                            </Link>
                        )}
                        empty={isNotDefined(popupDetails) || popupDetails.length === 0}
                        emptyMessage={strings.emergenciesMapPopoverEmpty}
                    >
                        <ListView layout="block">
                            {popupDetails?.map(
                                (event) => (
                                    <ListView
                                        key={event.details.id}
                                        layout="block"
                                        spacing="2xs"
                                    >
                                        <Text variant="strong">
                                            {event.details.name}
                                        </Text>
                                        <DataDisplay
                                            label={strings.emergenciesPeopleAffected}
                                            value={getNumAffected(event.details)}
                                            valueType="number"
                                            variant="plain"
                                        />
                                    </ListView>
                                ),
                            )}
                        </ListView>
                    </MapPopup>
                )}
            </GlobalMap>
        </Section>
    );
}

export default EmergenciesMap;
