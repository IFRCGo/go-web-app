import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { Legend } from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import {
    MapBounds,
    MapLayer,
} from '@togglecorp/re-map';
import type {
    FillLayer,
    SymbolLayer,
} from 'mapbox-gl';

import BaseMap from '#components/domain/BaseMap';
import CountryOutline from '#components/domain/CountryOutline';
import GoMapContainer from '#components/GoMapContainer';
import useCountryRaw from '#hooks/domain/useCountryRaw';
import {
    COLOR_AFFECTED_COUNTRY,
    COLOR_AFFECTED_PROVINCE,
    COLOR_DARK_GREY,
    COLOR_MAP_LAND,
    COLOR_TEXT,
    DEFAULT_MAP_PADDING,
    DURATION_MAP_ZOOM,
} from '#utils/constants';
import {
    getCountryAdminOneBoundaryLayerOptions,
    getCountryAdminOneLabelLayerOptions,
    getCountryListBoundingBox,
    getCountryMatchColor,
    type MapLayerOptions,
    mutedCountryBoundaryLayerOptions,
} from '#utils/map';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

type EventItem = GoApiResponse<'/api/v2/emergency/{id}/'>;

interface LegendOption {
    key: number;
    label: string;
    color: string;
}

function legendKeySelector(option: LegendOption) {
    return option.key;
}
function legendLabelSelector(option: LegendOption) {
    return option.label;
}
function legendColorSelector(option: LegendOption) {
    return option.color;
}

interface Props {
    event: EventItem;
}

const hiddenFillLayerOptions: MapLayerOptions<FillLayer> = {
    type: 'fill',
    layout: { visibility: 'none' },
};

function EmergencyMap(props: Props) {
    const { event } = props;

    const strings = useTranslation(i18n);
    const countriesRaw = useCountryRaw();

    const countryMapById = useMemo(
        () => listToMap(
            countriesRaw,
            (country) => country.id,
        ),
        [countriesRaw],
    );

    const countryIdList = useMemo(
        () => event.countries.map(
            (country) => country.id,
        ),
        [event],
    );

    const countryList = useMemo(
        () => countryIdList.map(
            (countryId) => {
                const country = countryMapById?.[countryId];

                if (isNotDefined(country)) {
                    return undefined;
                }

                return country;
            },
        ).filter(isDefined),
        [countryIdList, countryMapById],
    );

    const bounds = useMemo(
        () => getCountryListBoundingBox(countryList),
        [countryList],
    );
    const countryIso3List = useMemo(
        () => countryList.map((country) => country.iso3).filter(isDefined),
        [countryList],
    );
    const districtIdList = useMemo(
        () => {
            // event.districts are copied from the dref once at approval and
            // not resynced when a revision changes the targeted districts
            const { dref } = event;
            const drefDistricts = [
                dref?.final_report_details?.district_details,
                dref?.operational_update_details?.district_details,
                dref?.district_details,
            ].find((districts) => isDefined(districts) && districts.length > 0);

            return (drefDistricts ?? event.districts).map(
                (district) => district.id,
            );
        },
        [event],
    );

    const adminOneHighlightLayerOptions = useMemo<MapLayerOptions<FillLayer>>(
        () => ({
            type: 'fill',
            layout: { visibility: 'visible' },
            filter: [
                'in',
                'district_id',
                ...districtIdList,
            ],
            paint: {
                'fill-color': COLOR_AFFECTED_PROVINCE,
                'fill-opacity': 1,
            },
        }),
        [districtIdList],
    );

    // FIXME: this might be a mistake
    const adminOneLabelSelectedLayerOptions = useMemo<MapLayerOptions<FillLayer>>(
        () => ({
            type: 'fill',
            layout: { visibility: 'visible' },
            filter: [
                'in',
                'district_id',
                ...districtIdList,
            ],
        }),
        [districtIdList],
    );

    const adminZeroLayerOptions = useMemo<MapLayerOptions<FillLayer>>(
        () => ({
            type: 'fill',
            layout: { visibility: 'visible' },
            paint: {
                'fill-color': getCountryMatchColor(
                    'iso3',
                    countryIso3List,
                    COLOR_AFFECTED_COUNTRY,
                    COLOR_MAP_LAND,
                ),
                'fill-outline-color': COLOR_MAP_LAND,
            },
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

    const legendOptions = useMemo<LegendOption[]>(
        () => ([
            {
                key: 0,
                label: strings.affectedCountry,
                color: COLOR_AFFECTED_COUNTRY,
            },
            {
                key: 1,
                label: strings.affectedProvince,
                color: COLOR_AFFECTED_PROVINCE,
            },
        ]),
        [
            strings.affectedCountry,
            strings.affectedProvince,
        ],
    );

    return (
        <div>
            <BaseMap
                baseLayers={(
                    <>
                        <MapLayer
                            layerKey="admin-0"
                            layerOptions={adminZeroLayerOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-highlight"
                            layerOptions={hiddenFillLayerOptions}
                        />
                        <MapLayer
                            layerKey="hillshade"
                            layerOptions={hiddenFillLayerOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-boundary"
                            layerOptions={mutedCountryBoundaryLayerOptions}
                        />
                        <MapLayer
                            layerKey="admin-0-boundary-disputed"
                            layerOptions={mutedCountryBoundaryLayerOptions}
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
                        <MapLayer
                            layerKey="admin-1-label"
                            layerOptions={getCountryAdminOneLabelLayerOptions(countryIso3List)}
                        />
                        <MapLayer
                            layerKey="admin-1-boundary"
                            layerOptions={getCountryAdminOneBoundaryLayerOptions(countryIso3List)}
                        />
                        <MapLayer
                            layerKey="admin-1-highlight"
                            layerOptions={adminOneHighlightLayerOptions}
                        />
                        <MapLayer
                            layerKey="admin-1-label-selected"
                            layerOptions={adminOneLabelSelectedLayerOptions}
                        />
                    </>
                )}
            >
                <GoMapContainer
                    title={strings.mapTitle}
                    footer={(
                        <Legend
                            items={legendOptions}
                            keySelector={legendKeySelector}
                            labelSelector={legendLabelSelector}
                            colorSelector={legendColorSelector}
                        />
                    )}
                />
                <CountryOutline countryIso3List={countryIso3List} />
                {isDefined(bounds) && (
                    <MapBounds
                        duration={DURATION_MAP_ZOOM}
                        bounds={bounds}
                        padding={DEFAULT_MAP_PADDING}
                    />
                )}
            </BaseMap>
        </div>
    );
}

export default EmergencyMap;
