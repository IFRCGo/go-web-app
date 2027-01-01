import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { isDefined } from '@togglecorp/fujs';
import {
    MapLayer,
    MapSource,
} from '@togglecorp/re-map';
import {
    type Expression,
    type FillLayer,
    type FillPaint,
    type LineLayer,
    type LngLatLike,
    type MapboxGeoJSONFeature,
    type SymbolLayer,
} from 'mapbox-gl';

import BaseMap, { type Props as BaseMapProps } from '#components/domain/BaseMap';
import {
    COLOR_BLACK,
    COLOR_PRIMARY_BLUE,
    COLOR_WHITE,
    type CountryRecordTypeEnum,
} from '#utils/constants';
import {
    getCountryTileset,
    getRegionFadeOpacity,
    getRegionTintColor,
} from '#utils/map';

export interface AdminZeroFeatureProperties {
    country_id: number;
    disputed: boolean;
    independent: boolean;
    is_deprecated: boolean;
    name: string;
    name_ar: string;
    name_es: string;
    name_fr: string;
    record_type: CountryRecordTypeEnum;

    // NOTE: we check for undefined iso3 before triggering
    // onClick and onHover
    iso3: string;

    fdrs?: string;
    iso?: string;
    region_id?: number;
}

const KOSOVO_ISO3 = 'XKX';
const WESTERN_SAHARA_ISO3 = 'ESH';

const overlappedDisputedCountriesIso3 = [
    KOSOVO_ISO3,
    WESTERN_SAHARA_ISO3,
];

const countryTileset = getCountryTileset();
const countriesSourceOptions = {
    type: 'vector',
    url: countryTileset.url,
} as const;

const countryLabelLayerKeys = [
    'admin-0-label',
    'admin-0-label-non-independent',
    'admin-0-label-priority',
];

const boundaryLayerKeys = [
    'admin-0-boundary',
    'admin-0-boundary-disputed',
    'admin-1-boundary',
];

// NOTE: the borders carry no country to fade by, but white ones show on the
// grey of the region and vanish on the faded rest
const regionBoundaryLayerOptions: Omit<LineLayer, 'id'> = {
    type: 'line',
    paint: { 'line-color': COLOR_WHITE },
};

// NOTE: the layer stays to take the clicks, but draws nothing
const hiddenHighlightPaint: FillPaint = {
    'fill-opacity': 0,
};

const adminZeroHighlightPaint: FillPaint = {
    'fill-color': COLOR_BLACK,
    'fill-opacity': [
        'case',
        ['all',
            ['==', ['feature-state', 'hovered'], true],
            ['!=', ['get', 'iso3'], null],
        ],
        0.2,
        0,
    ],
};

interface Props extends BaseMapProps {
    adminZeroFillPaint?: mapboxgl.FillPaint,
    onAdminZeroFillHover?: (
        hoveredFeatureProperties: AdminZeroFeatureProperties | undefined
    ) => void;
    onAdminZeroFillClick?: (
        clickedFeatureProperties: AdminZeroFeatureProperties,
        lngLat: LngLatLike,
    ) => void;
    /** Countries stay clickable but do not darken on hover */
    withoutHoverHighlight?: boolean;
    /**
     * The countries of this region get the tint of the countries a map is about,
     * the rest fade and take no clicks, and a line marks its edge
     */
    highlightedRegionId?: number;
}

function GlobalMap(props: Props) {
    const {
        onAdminZeroFillHover: onHover,
        onAdminZeroFillClick: onClick,
        adminZeroFillPaint,
        withoutHoverHighlight,
        highlightedRegionId,
        baseLayers,
        children,
        ...baseMapProps
    } = props;

    const [hoveredCountryIso3, setHoveredCountryIso3] = useState<string | undefined>();

    const handleFeatureMouseEnter = useCallback(
        (feature: MapboxGeoJSONFeature) => {
            const hoveredFeatureProperties = feature.properties as (
                AdminZeroFeatureProperties | undefined
            );

            setHoveredCountryIso3(hoveredFeatureProperties?.iso3);

            if (onHover) {
                onHover(hoveredFeatureProperties);
            }
        },
        [setHoveredCountryIso3, onHover],
    );

    const handleFeatureMouseLeave = useCallback(
        () => {
            setHoveredCountryIso3(undefined);

            if (onHover) {
                onHover(undefined);
            }
        },
        [setHoveredCountryIso3, onHover],
    );

    const handleClick = (feature: MapboxGeoJSONFeature, lngLat: LngLatLike) => {
        if (onClick) {
            onClick(
                feature.properties as AdminZeroFeatureProperties,
                lngLat,
            );
        }

        return true;
    };

    const fillSortKey = useMemo<number | Expression>(() => [
        'match',
        ['get', 'iso3'],
        // NOTE: Hovered geoarea should be at the top
        hoveredCountryIso3 ?? '???',
        2,
        // NOTE: After that, we should have geoarea that is 100%
        // included in another geoarea
        ...(overlappedDisputedCountriesIso3.filter(
            (iso3) => !(iso3 === hoveredCountryIso3),
        ).flatMap((iso3) => [iso3, 1])),
        // NOTE: Everything else should be after that
        0,
    ], [hoveredCountryIso3]);

    const adminZeroHighlightLayerOptions = useMemo<Omit<FillLayer, 'id'>>(
        () => ({
            type: 'fill',
            layout: {
                visibility: 'visible',
                'fill-sort-key': fillSortKey,
            },
            paint: withoutHoverHighlight ? hiddenHighlightPaint : adminZeroHighlightPaint,
            filter: isDefined(highlightedRegionId)
                ? [
                    'all',
                    ['!=', ['get', 'iso3'], null],
                    ['==', ['get', 'region_id'], highlightedRegionId],
                ]
                : ['!=', ['get', 'iso3'], null],
        }),
        [fillSortKey, withoutHoverHighlight, highlightedRegionId],
    );

    const adminZeroBaseLayerOptions = useMemo<Omit<FillLayer, 'id'>>(
        () => ({
            type: 'fill',
            layout: {
                visibility: 'visible',
                'fill-sort-key': fillSortKey,
            },
            paint: isDefined(highlightedRegionId)
                ? {
                    // NOTE: a map with colours of its own, such as a choropleth, keeps them
                    'fill-color': getRegionTintColor(highlightedRegionId),
                    ...adminZeroFillPaint,
                    'fill-opacity': getRegionFadeOpacity(highlightedRegionId),
                }
                : adminZeroFillPaint,
        }),
        [fillSortKey, adminZeroFillPaint, highlightedRegionId],
    );

    const regionLabelLayerOptions = useMemo<Omit<SymbolLayer, 'id'> | undefined>(
        () => (isDefined(highlightedRegionId)
            ? {
                type: 'symbol',
                paint: { 'text-opacity': getRegionFadeOpacity(highlightedRegionId) },
            }
            : undefined),
        [highlightedRegionId],
    );

    // NOTE: drawn under the countries, the line shows only where they fade,
    // so it marks the edge of the region and not the borders within it
    const regionOutlineLayerOptions = useMemo<Omit<LineLayer, 'id'> | undefined>(
        () => (isDefined(highlightedRegionId)
            ? {
                type: 'line',
                'source-layer': countryTileset.sourceLayer,
                filter: ['==', ['get', 'region_id'], highlightedRegionId],
                paint: {
                    'line-color': COLOR_PRIMARY_BLUE,
                    'line-width': 2,
                    'line-opacity': 0.4,
                },
            }
            : undefined),
        [highlightedRegionId],
    );

    return (
        <BaseMap
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...baseMapProps}
            baseLayers={(
                <>
                    <MapLayer
                        layerKey="admin-0"
                        layerOptions={adminZeroBaseLayerOptions}
                        onMouseEnter={handleFeatureMouseEnter}
                        onMouseLeave={handleFeatureMouseLeave}
                    />
                    {(onHover || onClick) && (
                        <MapLayer
                            layerKey="admin-0-highlight"
                            layerOptions={adminZeroHighlightLayerOptions}
                            onClick={onClick ? handleClick : undefined}
                        />
                    )}
                    {regionLabelLayerOptions && countryLabelLayerKeys.map((layerKey) => (
                        <MapLayer
                            key={layerKey}
                            layerKey={layerKey}
                            layerOptions={regionLabelLayerOptions}
                        />
                    ))}
                    {isDefined(highlightedRegionId) && boundaryLayerKeys.map((layerKey) => (
                        <MapLayer
                            key={layerKey}
                            layerKey={layerKey}
                            layerOptions={regionBoundaryLayerOptions}
                        />
                    ))}
                    {baseLayers}
                </>
            )}
        >
            {regionOutlineLayerOptions && (
                <MapSource
                    sourceKey="region-outline"
                    sourceOptions={countriesSourceOptions}
                >
                    <MapLayer
                        layerKey="region-outline"
                        layerOptions={regionOutlineLayerOptions}
                        beneath="admin-0"
                    />
                </MapSource>
            )}
            {children}
        </BaseMap>
    );
}

export default GlobalMap;
