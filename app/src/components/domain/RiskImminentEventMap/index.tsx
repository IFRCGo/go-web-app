import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    Container,
    RawList,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DrillDownList } from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    mapToList,
} from '@togglecorp/fujs';
import {
    getLayerName,
    MapBounds,
    MapImage,
    MapLayer,
    MapOrder,
    MapSource,
    MapState,
} from '@togglecorp/re-map';
import getBuffer from '@turf/buffer';
import type {
    LngLatBoundsLike,
    SymbolLayer,
} from 'mapbox-gl';

import GlobalMap from '#components/domain/GlobalMap';
import GoMapContainer from '#components/GoMapContainer';
import { type components } from '#generated/riskTypes';
import useDebouncedValue from '#hooks/useDebouncedValue';
import {
    COLOR_WHITE,
    DEFAULT_MAP_PADDING,
    DURATION_MAP_ZOOM,
} from '#utils/constants';
import { getGeoJsonBounds } from '#utils/geo';

import LayerOptions, { type LayerOptionsValue } from './LayerOptions';
import {
    activeHazardPointLayer,
    exposureFillLayer,
    exposureFillOutlineLayer,
    geojsonSourceOptions,
    hazardKeyToIconMap,
    hazardPointIconLayout,
    hazardPointLayer,
    invisibleCircleLayer,
    invisibleFillLayer,
    invisibleLayout,
    invisibleLineLayer,
    trackLineLayer,
    trackPointLayer,
    trackPointOuterCircleLayer,
    uncertaintyConeLayer,
} from './mapStyles';
import { type RiskLayerProperties } from './utils';

import i18n from './i18n.json';
import styles from './styles.module.css';

const mapImageOption = {
    sdf: true,
};

type CommonHazardType = components<'read'>['schemas']['CommonHazardTypeEnumKey'];

const hazardKeys = Object.keys(hazardKeyToIconMap) as CommonHazardType[];

const mapIcons = mapToList(
    hazardKeyToIconMap,
    (icon, key) => (icon ? ({ key, icon }) : undefined),
).filter(isDefined);

type EventPointProperties = {
    id: string | number,
    hazard_type: CommonHazardType,
}

export type EventPointFeature = GeoJSON.Feature<GeoJSON.Point, EventPointProperties>;

export interface RiskEventListItemProps<EVENT> {
    data: EVENT;
    expanded: boolean;
    onExpandClick: (eventId: number | string) => void;
    className?: string;
    children?: React.ReactNode;
}

export interface RiskEventDetailProps<EVENT, EXPOSURE> {
    data: EVENT;
    exposure: EXPOSURE | undefined;
    pending: boolean;
    children?: React.ReactNode;
}

type Footprint = GeoJSON.FeatureCollection<GeoJSON.Geometry, RiskLayerProperties> | undefined;

interface Props<EVENT, EXPOSURE, KEY extends string | number> {
    events: EVENT[] | undefined;
    keySelector: (event: EVENT) => KEY;
    hazardTypeSelector: (event: EVENT) => CommonHazardType | '' | undefined;
    pointFeatureSelector: (event: EVENT) => EventPointFeature | undefined;
    footprintSelector: (activeEventExposure: EXPOSURE | undefined) => Footprint | undefined;
    activeEventExposure: EXPOSURE | undefined;
    listItemRenderer: React.ComponentType<RiskEventListItemProps<EVENT>>;
    detailRenderer: React.ComponentType<RiskEventDetailProps<EVENT, EXPOSURE>>;
    pending: boolean;
    sidePanelHeading: React.ReactNode;
    bbox: LngLatBoundsLike | undefined;
    /** The region the map is about, which stands out from the rest of the world */
    regionId?: number;
    onActiveEventChange: (eventId: KEY | undefined) => void;
    activeEventExposurePending: boolean;
    // Shows the exposed-area toggle in the storm layer options
    withExposureAreaControl?: boolean;
    errored?: boolean;
    errorMessage?: React.ReactNode;
    emptyMessage?: React.ReactNode;
    headerActions?: React.ReactNode;
    headerDescription?: React.ReactNode;
    // Slots for source-specific map content
    baseLayers?: React.ReactNode;
    mapChildren?: React.ReactNode;
    mapLegend?: React.ReactNode;
    layerSelection?: React.ReactNode;
    // Overrides the default "Sources: …" map attribution labels
    mapInfoLabel?: string;
    mapSourcesLabel?: string;
}

function RiskImminentEventMap<
    EVENT,
    EXPOSURE,
    KEY extends string | number
>(props: Props<EVENT, EXPOSURE, KEY>) {
    const {
        events,
        pointFeatureSelector,
        keySelector,
        listItemRenderer,
        detailRenderer,
        pending,
        activeEventExposure,
        hazardTypeSelector,
        footprintSelector,
        sidePanelHeading,
        bbox,
        regionId,
        onActiveEventChange,
        activeEventExposurePending,
        withExposureAreaControl = false,
        errored,
        errorMessage,
        emptyMessage,
        headerActions,
        headerDescription,
        baseLayers,
        mapChildren,
        mapLegend,
        layerSelection,
        mapInfoLabel,
        mapSourcesLabel,
    } = props;

    const strings = useTranslation(i18n);

    const [activeEventId, setActiveEventId] = useState<KEY | undefined>(undefined);
    const [layerOptions, setLayerOptions] = useState<LayerOptionsValue>({
        showStormPosition: true,
        showForecastUncertainty: true,
        showTrackLine: true,
        showExposedArea: true,
    });
    const activeEvent = useMemo(
        () => {
            if (isNotDefined(activeEventId)) {
                return undefined;
            }

            return events?.find(
                (event) => keySelector(event) === activeEventId,
            );
        },
        [activeEventId, keySelector, events],
    );
    // Events can change under a selection; a stale id must not hide the others
    const currentActiveEventId = isDefined(activeEvent) ? activeEventId : undefined;

    const eventVisibilityAttributes = useMemo(
        () => events?.map((event) => {
            const key = keySelector(event);

            return {
                id: key,
                value: isNotDefined(currentActiveEventId) || currentActiveEventId === key,
            };
        }),
        [events, currentActiveEventId, keySelector],
    );

    const activeEventFootprint = useMemo(
        () => {
            if (isNotDefined(currentActiveEventId) || activeEventExposurePending) {
                return undefined;
            }

            return footprintSelector(activeEventExposure);
        },
        [currentActiveEventId, activeEventExposure, activeEventExposurePending, footprintSelector],
    );

    const bounds = useMemo(
        () => {
            if (isNotDefined(activeEvent) || activeEventExposurePending) {
                return bbox;
            }

            const activePoint = pointFeatureSelector(activeEvent);
            if (isNotDefined(activePoint)) {
                return bbox;
            }

            const bufferedPoint = getBuffer(activePoint, 10);

            if (isNotDefined(bufferedPoint)) {
                return bbox;
            }

            if (activeEventFootprint) {
                return getGeoJsonBounds({
                    ...activeEventFootprint,
                    features: [
                        ...activeEventFootprint.features,
                        bufferedPoint,
                    ],
                });
            }

            return getGeoJsonBounds(bufferedPoint);
        },
        [activeEvent, activeEventFootprint, pointFeatureSelector, bbox, activeEventExposurePending],
    );

    // Avoid abrupt zooming
    const boundsSafe = useDebouncedValue(bounds);

    const pointFeatureCollection = useMemo<
        GeoJSON.FeatureCollection<GeoJSON.Point, EventPointProperties>
    >(
        () => ({
            type: 'FeatureCollection' as const,
            features: events?.map(
                (event) => {
                    const feature = pointFeatureSelector(event);

                    if (isNotDefined(feature)) {
                        return undefined;
                    }

                    return {
                        ...feature,
                        id: keySelector(event),
                    };
                },
            ).filter(isDefined) ?? [],
        }),
        [events, pointFeatureSelector, keySelector],
    );

    const setActiveEventIdSafe = useCallback(
        (eventId: string | number | undefined) => {
            const eventIdSafe = eventId as KEY | undefined;

            if (currentActiveEventId === eventIdSafe) {
                setActiveEventId(undefined);
                onActiveEventChange(undefined);
            } else {
                setActiveEventId(eventIdSafe);
                onActiveEventChange(eventIdSafe);
            }
        },
        [onActiveEventChange, currentActiveEventId],
    );

    const handlePointClick = useCallback(
        (e: mapboxgl.MapboxGeoJSONFeature) => {
            const pointProperties = e.properties as EventPointProperties;
            setActiveEventIdSafe(pointProperties.id as KEY | undefined);
            return undefined;
        },
        [setActiveEventIdSafe],
    );

    const DetailComponent = detailRenderer;

    const eventListRendererParams = useCallback(
        (_: string | number, event: EVENT): RiskEventListItemProps<EVENT> => ({
            data: event,
            onExpandClick: setActiveEventIdSafe,
            expanded: currentActiveEventId === keySelector(event),
            className: styles.riskEventListItem,
            children: currentActiveEventId === keySelector(event) && (
                <DetailComponent
                    data={event}
                    exposure={activeEventExposure}
                    pending={activeEventExposurePending}
                >
                    {hazardTypeSelector(event) === 'TC' && (
                        <LayerOptions
                            value={layerOptions}
                            exposureAreaControlHidden={!withExposureAreaControl}
                            onChange={setLayerOptions}
                        />
                    )}
                </DetailComponent>
            ),
        }),
        [
            setActiveEventIdSafe,
            activeEventExposure,
            activeEventExposurePending,
            layerOptions,
            hazardTypeSelector,
            DetailComponent,
            currentActiveEventId,
            keySelector,
            withExposureAreaControl,
        ],
    );

    const [loadedIcons, setLoadedIcons] = useState<Record<string, boolean>>({});

    const handleIconLoad = useCallback(
        (loaded: boolean, key: CommonHazardType) => {
            setLoadedIcons((prevValue) => ({
                ...prevValue,
                [key]: loaded,
            }));
        },
        [],
    );

    const allIconsLoaded = useMemo(
        () => (
            Object.values(loadedIcons)
                .filter(Boolean).length === mapIcons.length
        ),
        [loadedIcons],
    );

    const hazardPointIconLayer = useMemo<Omit<SymbolLayer, 'id'>>(
        () => ({
            type: 'symbol',
            paint: {
                'icon-color': COLOR_WHITE,
                'icon-opacity': [
                    'case',
                    ['boolean', ['feature-state', 'eventVisible'], true],
                    1,
                    0,
                ],
                /*
                'icon-opacity-transition': {
                    duration: 200,
                },
                */
            },
            layout: allIconsLoaded ? hazardPointIconLayout : invisibleLayout,
        }),
        [allIconsLoaded],
    );

    return (
        <div className={styles.riskImminentEventMap}>
            <GlobalMap
                mapOptions={{ bounds }}
                baseLayers={baseLayers}
                highlightedRegionId={regionId}
            >
                <GoMapContainer
                    className={styles.mapContainer}
                    title={strings.riskImminentEventsMap}
                    layerSelection={layerSelection}
                    infoLabel={mapInfoLabel}
                    mapSourcesLabel={mapSourcesLabel}
                >
                    {mapLegend}
                </GoMapContainer>
                {mapChildren}
                {hazardKeys.map((key) => {
                    const url = hazardKeyToIconMap[key];

                    if (isNotDefined(url)) {
                        return null;
                    }

                    return (
                        <MapImage
                            key={key}
                            name={key}
                            url={url}
                            onLoad={handleIconLoad}
                            imageOptions={mapImageOption}
                        />
                    );
                })}
                {activeEventFootprint && (
                    <MapSource
                        sourceKey="active-event-footprint"
                        sourceOptions={geojsonSourceOptions}
                        geoJson={activeEventFootprint}
                    >
                        <MapLayer
                            layerKey="exposure-fill"
                            layerOptions={layerOptions.showExposedArea
                                ? exposureFillLayer
                                : invisibleFillLayer}
                        />
                        <MapLayer
                            layerKey="exposure-fill-outline"
                            layerOptions={layerOptions.showExposedArea
                                ? exposureFillOutlineLayer
                                : invisibleFillLayer}
                        />
                        <MapLayer
                            layerKey="track-line"
                            layerOptions={layerOptions.showTrackLine
                                ? trackLineLayer
                                : invisibleLineLayer}
                        />
                        {/*
                        <MapLayer
                            layerKey="track-arrow"
                            layerOptions={layerOptions.showTrackLine
                                ? trackArrowLayer
                                : invisibleSymbolLayer}
                        />
                        */}
                        <MapLayer
                            layerKey="track-point"
                            layerOptions={layerOptions.showStormPosition
                                ? trackPointLayer
                                : invisibleCircleLayer}
                        />
                        <MapLayer
                            layerKey="track-point-outer-circle"
                            layerOptions={layerOptions.showStormPosition
                                ? trackPointOuterCircleLayer
                                : invisibleCircleLayer}
                        />
                        <MapLayer
                            layerKey="uncertainty-cone"
                            layerOptions={layerOptions.showForecastUncertainty
                                ? uncertaintyConeLayer
                                : invisibleLineLayer}
                        />
                        <MapLayer
                            layerKey="hazard-point"
                            layerOptions={activeHazardPointLayer}
                        />
                    </MapSource>
                )}
                <MapSource
                    sourceKey="event-points"
                    sourceOptions={geojsonSourceOptions}
                    geoJson={pointFeatureCollection}
                >
                    <MapLayer
                        onClick={handlePointClick}
                        layerKey="point-circle"
                        layerOptions={hazardPointLayer}
                    />
                    <MapLayer
                        layerKey="hazard-points-icon"
                        layerOptions={hazardPointIconLayer}
                    />
                    <MapState
                        // sourceLayer="event-points"
                        attributeKey="eventVisible"
                        // @ts-expect-error Wrong typing in @togglecorp/re-map
                        attributes={eventVisibilityAttributes}
                    />
                </MapSource>
                <MapOrder
                    ordering={[
                        getLayerName('active-event-footprint', 'exposure-fill', true),
                        getLayerName('active-event-footprint', 'exposure-fill-outline', true),
                        getLayerName('active-event-footprint', 'uncertainty-cone', true),
                        getLayerName('active-event-footprint', 'track-point-outer-circle', true),
                        getLayerName('active-event-footprint', 'track-line', true),
                        getLayerName('active-event-footprint', 'track-arrow', true),
                        getLayerName('active-event-footprint', 'track-point', true),
                        getLayerName('active-event-footprint', 'hazard-point', true),
                        getLayerName('event-points', 'point-circle', true),
                        getLayerName('event-points', 'hazard-points-icon', true),
                    ]}
                />
                {boundsSafe && (
                    <MapBounds
                        duration={DURATION_MAP_ZOOM}
                        bounds={boundsSafe}
                        padding={DEFAULT_MAP_PADDING}
                    />
                )}
            </GlobalMap>
            <Container
                className={styles.sidePanel}
                // NOTE: an open event names the panel itself, with its way back
                heading={isDefined(activeEvent) ? undefined : sidePanelHeading}
                headerDescription={isDefined(activeEvent) ? undefined : headerDescription}
                headerActions={headerActions}
                pending={pending}
                errored={errored}
                errorMessage={errorMessage}
                empty={isNotDefined(events) || events.length === 0}
                emptyMessage={emptyMessage ?? strings.emptyImminentEventMessage}
                withHeaderBorder={!isDefined(activeEvent)}
                withPadding
                withBackground
                withShadow
                withContentOverflow
                spacing="sm"
                withoutSpacingOpticalCorrection
            >
                <DrillDownList>
                    {/* NOTE: an open event takes the whole panel; its back
                    button brings the list back */}
                    <RawList
                        data={isDefined(activeEvent) ? [activeEvent] : events}
                        keySelector={keySelector}
                        renderer={listItemRenderer}
                        rendererParams={eventListRendererParams}
                    />
                </DrillDownList>
            </Container>
        </div>
    );
}

export default RiskImminentEventMap;
