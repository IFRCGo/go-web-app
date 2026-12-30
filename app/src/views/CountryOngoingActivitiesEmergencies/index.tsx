import {
    useCallback,
    useContext,
    useMemo,
    useState,
} from 'react';
import {
    generatePath,
    Navigate,
    useOutletContext,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createElementColumn,
    createStringColumn,
    DataDisplay,
    FilterBar,
    Legend,
    ListView,
    Pagination,
    ProgressBar,
    type ProgressBarProps,
    RadioInput,
    Section,
    Table,
    TabPage,
    Text,
} from '@ifrc-go/ui/next';
import {
    getPercentage,
    hasSomeDefinedValue,
    resolveToComponent,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    listToGroupList,
    mapToMap,
    unique,
} from '@togglecorp/fujs';
import {
    MapBounds,
    MapLayer,
    MapSource,
} from '@togglecorp/re-map';
import {
    type FillPaint,
    type LngLatBoundsLike,
    type SymbolLayer,
} from 'mapbox-gl';

import {
    APPEAL_TYPE_DREF,
    APPEAL_TYPE_EAP,
    APPEAL_TYPE_EMERGENCY,
    APPEAL_TYPE_MULTIPLE,
    basePointLayerOptions,
    COLOR_DREF,
    COLOR_EAP,
    COLOR_EMERGENCY_APPEAL,
    COLOR_MULTIPLE_TYPES,
    optionKeySelector,
    optionLabelSelector,
    outerCircleLayerOptionsForFinancialRequirements,
    outerCircleLayerOptionsForPeopleTargeted,
    type ScaleOption,
} from '#components/domain/ActiveOperationMap/utils';
import CountryOutline from '#components/domain/CountryOutline';
import GlobalMap, { type AdminZeroFeatureProperties } from '#components/domain/GlobalMap';
import GoMapContainer from '#components/GoMapContainer';
import MapPopup from '#components/MapPopup';
import HighlightedOperations from '#components/next/domain/HighlightedOperations';
import Link from '#components/next/Link';
import RouteContext from '#contexts/route';
import useCountryRaw from '#hooks/domain/useCountryRaw';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import useInputState from '#hooks/useInputState';
import { getOrderingWithFallback } from '#utils/common';
import {
    COLOR_AFFECTED_COUNTRY,
    COLOR_DARK_GREY,
    COLOR_MAP_LAND,
    COLOR_TEXT,
    DEFAULT_MAP_PADDING,
    DURATION_MAP_ZOOM,
} from '#utils/constants';
import {
    createAppealCodeColumn,
    createBudgetColumn,
    createDisasterTypeColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import { getGeoJsonBounds } from '#utils/geo';
import {
    getCountryAdminOneBoundaryLayerOptions,
    getCountryAdminOneLabelLayerOptions,
    getCountryMatchColor,
    type MapLayerOptions,
    mutedCountryBoundaryLayerOptions,
} from '#utils/map';
import { type CountryOutletContext } from '#utils/outletContext';
import type {
    GoApiResponse,
    GoApiUrlQuery,
} from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import CountryKeyFigures from './CountryKeyFigures';
import Filters from './Filters';

import i18n from './i18n.json';

type AppealQueryParams = GoApiUrlQuery<'/api/v2/appeal/'>;
type AppealResponse = GoApiResponse<'/api/v2/appeal/'>;
type AppealListItem = NonNullable<AppealResponse['results']>[number];

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type AppealTypeOption = NonNullable<GlobalEnumsResponse['api_appeal_type']>[number];

const appealKeySelector = (option: AppealListItem) => option.id;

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
const sourceOptions: mapboxgl.GeoJSONSourceSpecification = {
    type: 'geojson',
};

const now = new Date().toISOString();

interface ClickedPoint {
    properties: AdminZeroFeatureProperties;
    lngLat: mapboxgl.LngLatLike;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { countryOngoingActivitiesEmergencies } = useContext(RouteContext);
    const [presentationMode, setPresentationMode] = useState(false);

    const strings = useTranslation(i18n);

    const {
        countryId,
        countryResponse,
    } = useOutletContext<CountryOutletContext>();
    const countryRawResponse = useCountryRaw();
    const getRouteHref = useRouteHref();

    const {
        filter,
        filtered,
        limit,
        offset,
        ordering,
        page,
        rawFilter,
        resetFilter,
        setFilterField,
        setPage,
        sortState,
    } = useFilterState<{
        appeal?: AppealTypeOption['key'],
        district?: number[],
        displacement?: number,
        startDateAfter?: string,
        startDateBefore?: string,
    }>({
        filter: {},
        ordering: { name: 'start_date', direction: 'dsc' },
        pageSize: 5,
    });

    // NOTE: the country stands out from the rest of the map, as on the emergency map
    const countryIso3List = useMemo(
        () => (isDefined(countryResponse?.iso3) ? [countryResponse.iso3] : []),
        [countryResponse],
    );
    const adminZeroFillPaint = useMemo<FillPaint>(
        () => ({
            'fill-color': getCountryMatchColor(
                'iso3',
                countryIso3List,
                COLOR_AFFECTED_COUNTRY,
                COLOR_MAP_LAND,
            ),
            'fill-outline-color': COLOR_MAP_LAND,
        }),
        [countryIso3List],
    );
    const countryLabelLayerOptions = useMemo<MapLayerOptions<SymbolLayer>>(
        () => ({
            type: 'symbol',
            layout: { visibility: 'visible' },
            paint: {
                'text-color': getCountryMatchColor('iso3', countryIso3List, COLOR_TEXT, COLOR_DARK_GREY),
            },
        }),
        [countryIso3List],
    );

    const countryBounds = useMemo<LngLatBoundsLike | undefined>(() => (
        (countryResponse && countryResponse.bbox)
            ? getGeoJsonBounds(countryResponse.bbox)
            : undefined
    ), [countryResponse]);

    const query = useMemo<AppealQueryParams>(
        () => {
            const baseQuery: AppealQueryParams = {
                atype: filter.appeal,
                dtype: filter.displacement,
                district: hasSomeDefinedValue(filter.district) ? filter.district : undefined,
                end_date__gt: now,
                start_date__gte: filter.startDateAfter,
                start_date__lte: filter.startDateBefore,
                limit,
                offset,
                ordering: getOrderingWithFallback(ordering, ['-start_date', '-id']),
            };

            return {
                ...baseQuery,
                region: undefined,
                country: countryId ? [Number(countryId)] : undefined,
            };
        },
        [filter, limit, offset, ordering, countryId],
    );

    const [
        clickedPointProperties,
        setClickedPointProperties,
    ] = useState<ClickedPoint | undefined>();
    const isFiltered = hasSomeDefinedValue(rawFilter);

    const [scaleBy, setScaleBy] = useInputState<ScaleOption['value']>('peopleTargeted');

    const {
        pending: aggregatedAppealPending,
        response: aggregatedAppealResponse,
        error: aggregatedAppealError,
    } = useRequest({
        skip: isNotDefined(countryId),
        url: '/api/v2/appeal/aggregated',
        query: { country: Number(countryId) },
    });

    const {
        pending: appealsPending,
        response: appealsResponse,
        error: appealsResponseError,
    } = useRequest({
        url: '/api/v2/appeal/',
        preserveResponse: true,
        query,
    });

    const heading = resolveToComponent(
        strings.countryOngoingActiveOperationsTitle,
        { numAppeals: appealsResponse?.count ?? '--' },
    );

    const columns = useMemo(
        () => ([
            createDateColumn<AppealListItem, string>(
                'start_date',
                strings.appealsTableStartDate,
                (item) => item.start_date,
                { sortable: true },
            ),
            createStringColumn<AppealListItem, string>(
                'atype',
                strings.appealsTableType,
                (item) => item.atype_display,
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            createAppealCodeColumn<AppealListItem, string>(
                'code',
                strings.appealsTableCode,
                (item) => item.code,
            ),
            createEventColumn<AppealListItem, string>(
                'operation',
                strings.appealsTableOperation,
                (item) => item.name,
                (item) => item.event,
                getRouteHref,
            ),
            createDisasterTypeColumn<AppealListItem, string>(
                'dtype',
                strings.appealsTableDisasterType,
                (item) => item.dtype?.name,
                { sortable: true },
            ),
            createBudgetColumn<AppealListItem, string>(
                'amount_requested',
                strings.appealsTableRequestedAmount,
                (item) => item.amount_requested,
                { sortable: true },
            ),
            createElementColumn<AppealListItem, string, ProgressBarProps>(
                'amount_funded',
                strings.appealsTableFundedAmount,
                ProgressBar,
                (_, item) => ({
                    value: getPercentage(item.amount_funded, item.amount_requested),
                    totalValue: 100,
                    variant: 'primary',
                    withPercentage: true,
                }),
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
        ]),
        [
            getRouteHref,
            strings.appealsTableStartDate,
            strings.appealsTableType,
            strings.appealsTableCode,
            strings.appealsTableOperation,
            strings.appealsTableDisasterType,
            strings.appealsTableRequestedAmount,
            strings.appealsTableFundedAmount,
        ],
    );

    const countryGroupedAppeal = useMemo(() => (
        listToGroupList(
            appealsResponse?.results ?? [],
            (appeal) => appeal.country.iso3 ?? '<no-key>',
        )
    ), [appealsResponse]);

    const countryCentroidGeoJson = useMemo(
        (): GeoJSON.FeatureCollection<GeoJSON.Geometry> => {
            const countryToOperationTypeMap = mapToMap(
                countryGroupedAppeal,
                (key) => key,
                (appealList) => {
                    const uniqueAppealList = unique(
                        appealList.map((appeal) => appeal.atype),
                    );

                    const peopleTargeted = sumSafe(
                        appealList.map((appeal) => appeal.num_beneficiaries),
                    );
                    const financialRequirements = sumSafe(
                        appealList.map((appeal) => appeal.amount_requested),
                    );

                    if (uniqueAppealList.length > 1) {
                        // multiple types
                        return {
                            appealType: APPEAL_TYPE_MULTIPLE,
                            peopleTargeted,
                            financialRequirements,
                        };
                    }

                    return {
                        appealType: uniqueAppealList[0],
                        peopleTargeted,
                        financialRequirements,
                    };
                },
            );
            return {
                type: 'FeatureCollection' as const,
                features: countryRawResponse
                    ?.map((country) => {
                        if (
                            (!country.independent && isNotDefined(country.record_type))
                            || isNotDefined(country.centroid)
                            || isNotDefined(country.iso3)
                        ) {
                            return undefined;
                        }

                        const operation = countryToOperationTypeMap[country.iso3];
                        if (isNotDefined(operation)) {
                            return undefined;
                        }

                        return {
                            type: 'Feature' as const,
                            geometry: country.centroid as {
                                type: 'Point',
                                coordinates: [number, number],
                            },
                            properties: {
                                id: country.iso3,
                                variant: 'appeal',
                                appealType: operation.appealType,
                                peopleTargeted: operation.peopleTargeted,
                                financialRequirements: operation.financialRequirements,
                            },
                        };
                    }).filter(isDefined) ?? [],
            };
        },
        [countryRawResponse, countryGroupedAppeal],
    );

    const allAppealsType = useMemo(() => {
        if (isDefined(countryId)) {
            return {
                searchParam: `country=${countryId}`,
                title: strings.operationMapViewAllInCountry,
            };
        }
        return {
            searchParam: undefined,
            title: strings.operationMapViewAll,
        };
    }, [
        countryId,
        strings.operationMapViewAllInCountry,
        strings.operationMapViewAll,
    ]);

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

    const scaleOptions: ScaleOption[] = useMemo(() => ([
        { value: 'peopleTargeted', label: strings.explanationBubblePopulationLabel },
        { value: 'financialRequirements', label: strings.explanationBubbleAmountLabel },
    ]), [
        strings.explanationBubblePopulationLabel,
        strings.explanationBubbleAmountLabel,
    ]);

    const legendOptions = useMemo<LegendOption[]>(() => ([
        {
            value: APPEAL_TYPE_EMERGENCY,
            label: strings.explanationBubbleEmergencyAppeal,
            color: COLOR_EMERGENCY_APPEAL,
        },
        {
            value: APPEAL_TYPE_DREF,
            label: strings.explanationBubbleDref,
            color: COLOR_DREF,
        },
        {
            value: APPEAL_TYPE_EAP,
            label: strings.explanationBubbleEAP,
            color: COLOR_EAP,
        },
        {
            value: APPEAL_TYPE_MULTIPLE,
            label: strings.explanationBubbleMultiple,
            color: COLOR_MULTIPLE_TYPES,
        },
    ]), [
        strings.explanationBubbleEmergencyAppeal,
        strings.explanationBubbleDref,
        strings.explanationBubbleEAP,
        strings.explanationBubbleMultiple,
    ]);

    const popupDetails = useMemo(() => {
        if (isNotDefined(clickedPointProperties)) {
            return undefined;
        }

        const appealList = countryGroupedAppeal[clickedPointProperties.properties.iso3];

        if (isNotDefined(appealList) || appealList.length === 0) {
            return undefined;
        }

        return appealList.map((appeal) => (
            <ListView
                key={appeal.id}
                layout="block"
                spacing="2xs"
            >
                <Text variant="strong">
                    {appeal.name}
                </Text>
                <DataDisplay
                    value={appeal.num_beneficiaries}
                    label={strings.operationPopoverPeopleAffected}
                    valueType="number"
                    variant="plain"
                />
                <DataDisplay
                    value={appeal.amount_requested}
                    label={strings.operationAmountRequested}
                    valueType="number"
                    variant="plain"
                />
                <DataDisplay
                    value={appeal.amount_funded}
                    label={strings.operationPopoverAmountFunded}
                    valueType="number"
                    variant="plain"
                />
            </ListView>
        ));
    }, [
        clickedPointProperties,
        countryGroupedAppeal,
        strings.operationAmountRequested,
        strings.operationPopoverAmountFunded,
        strings.operationPopoverPeopleAffected,
    ]);

    if (countryResponse?.sovereign_state_id && countryResponse?.independent === false) {
        const redirectCountryId = countryResponse.sovereign_state_id;
        const countryPath = generatePath(
            countryOngoingActivitiesEmergencies.absoluteForwardPath,
            { countryId: redirectCountryId },
        );

        return (
            <Navigate
                to={countryPath}
                replace
            />
        );
    }

    return (
        <TabPage>
            <Section
                description={strings.countryOngoingActivitiesEmergenciesDescription}
                withCenteredHeader
            />
            <Section
                pending={aggregatedAppealPending}
                errored={isDefined(aggregatedAppealError)}
                messages={{ errored: aggregatedAppealError?.value?.messageForNotification }}
                empty={isNotDefined(aggregatedAppealResponse)}
            >
                {aggregatedAppealResponse && (
                    <CountryKeyFigures
                        data={aggregatedAppealResponse}
                    />
                )}
            </Section>
            {isDefined(countryId) && (
                <HighlightedOperations
                    variant="country"
                    countryId={Number(countryId)}
                />
            )}
            {isDefined(countryId) && (
                <Section
                    heading={!presentationMode && heading}
                    filterBar={(
                        <FilterBar>
                            <Filters
                                value={rawFilter}
                                onChange={setFilterField}
                            />
                        </FilterBar>
                    )}
                    filtered={filtered}
                    onFiltersClear={resetFilter}
                    actions={!presentationMode && (
                        <Link
                            to="allAppeals"
                            urlSearch={allAppealsType.searchParam}
                            variant="underline"
                            withLinkIcon
                        >
                            {allAppealsType.title}
                        </Link>
                    )}
                    footerActions={(
                        <Pagination
                            activePage={page}
                            numItems={appealsResponse?.count ?? 0}
                            numItemsPerPage={limit}
                            onActivePageChange={setPage}
                        />
                    )}
                >
                    <GlobalMap
                        // FIXME: We should use CountryMap instead
                        onAdminZeroFillClick={handleCountryClick}
                        adminZeroFillPaint={adminZeroFillPaint}
                        withoutHoverHighlight
                        baseLayers={(
                            <>
                                <MapLayer
                                    layerKey="admin-0-boundary"
                                    layerOptions={mutedCountryBoundaryLayerOptions}
                                />
                                <MapLayer
                                    layerKey="admin-0-boundary-disputed"
                                    layerOptions={mutedCountryBoundaryLayerOptions}
                                />
                                <MapLayer
                                    layerKey="admin-1-boundary"
                                    layerOptions={
                                        getCountryAdminOneBoundaryLayerOptions(countryIso3List)
                                    }
                                />
                                <MapLayer
                                    layerKey="admin-1-label"
                                    layerOptions={
                                        getCountryAdminOneLabelLayerOptions(countryIso3List)
                                    }
                                />
                                <MapLayer
                                    layerKey="admin-0-label"
                                    layerOptions={countryLabelLayerOptions}
                                />
                                <MapLayer
                                    layerKey="admin-0-label-priority"
                                    layerOptions={countryLabelLayerOptions}
                                />
                                <MapLayer
                                    layerKey="admin-0-label-non-independent"
                                    layerOptions={countryLabelLayerOptions}
                                />
                            </>
                        )}
                    >
                        <GoMapContainer
                            title={strings.downloadMapTitle}
                            withPresentationMode
                            onPresentationModeChange={setPresentationMode}
                            footer={(
                                <>
                                    <RadioInput
                                        label={strings.explanationBubbleScalePoints}
                                        name={undefined}
                                        options={scaleOptions}
                                        keySelector={optionKeySelector}
                                        labelSelector={optionLabelSelector}
                                        value={scaleBy}
                                        onChange={setScaleBy}
                                    />
                                    <Legend
                                        items={legendOptions}
                                        keySelector={legendKeySelector}
                                        labelSelector={legendLabelSelector}
                                        colorSelector={legendColorSelector}
                                    />
                                </>
                            )}
                        />
                        <CountryOutline countryIso3List={countryIso3List} />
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
                                    scaleBy === 'peopleTargeted'
                                        ? outerCircleLayerOptionsForPeopleTargeted
                                        : outerCircleLayerOptionsForFinancialRequirements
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
                                            countryId: clickedPointProperties
                                                .properties.country_id,
                                        }}
                                    >
                                        {clickedPointProperties.properties.name}
                                    </Link>
                                )}
                                withPadding
                                pending={false}
                                filtered={false}
                                errored={false}
                                empty={isNotDefined(popupDetails)}
                                emptyMessage={strings.operationPopoverEmpty}
                                withCompactMessage
                            >
                                <ListView layout="block">
                                    {popupDetails}
                                </ListView>
                            </MapPopup>
                        )}
                        {isDefined(countryBounds) && (
                            <MapBounds
                                duration={DURATION_MAP_ZOOM}
                                bounds={countryBounds}
                                padding={DEFAULT_MAP_PADDING}
                            />
                        )}
                    </GlobalMap>
                    <Table
                        caption={heading}
                        pending={appealsPending}
                        filtered={isFiltered}
                        errored={isDefined(appealsResponseError)}
                        columns={columns}
                        keySelector={appealKeySelector}
                        data={appealsResponse?.results}
                        sorting={sortState.sorting}
                        onSortingChange={sortState.setSorting}
                    />
                </Section>
            )}
        </TabPage>
    );
}
