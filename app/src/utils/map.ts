import { isDefined } from '@togglecorp/fujs';
import type {
    Expression,
    LayerSpecification,
    LineLayer,
    NavigationControl,
    SymbolLayer,
} from 'mapbox-gl';

import { type Country } from '#hooks/domain/useCountryRaw';
import {
    COLOR_LIGHT_GREY,
    COLOR_WHITE,
} from '#utils/constants';
import { getGeoJsonBounds } from '#utils/geo';

export const defaultMapStyle = 'mapbox://styles/go-ifrc/ckrfe16ru4c8718phmckdfjh0';
export const localUnitMapStyle = 'mapbox://styles/go-ifrc/clvvgugzh00x501pc1n00b8cz';

// NOTE: re-map assigns the id and source of a layer
export type MapLayerOptions<LAYER extends LayerSpecification> = Omit<LAYER, 'id' | 'source'>;

type NavControlOptions = NonNullable<ConstructorParameters<typeof NavigationControl>[0]>;
export const defaultNavControlOptions: NavControlOptions = {
    showCompass: false,
};

export const defaultNavControlPosition = 'top-right' as const;

export const defaultMapOptions: Omit<mapboxgl.MapboxOptions, 'style' | 'container'> = {
    logoPosition: 'bottom-left' as const,
    zoom: 1.5,
    minZoom: 1,
    maxZoom: 18,
    scrollZoom: false,
    pitchWithRotate: false,
    dragRotate: false,
    renderWorldCopies: true,
    attributionControl: false,
    preserveDrawingBuffer: true,
    // interactive: false,
};

export function getCountryListBoundingBox(countryList: Country[]) {
    if (countryList.length < 1) {
        return undefined;
    }

    const countryWithBbox = countryList.filter((country) => isDefined(country.bbox));

    if (countryWithBbox.length < 1) {
        return undefined;
    }
    const collection = {
        type: 'FeatureCollection' as const,
        features: countryWithBbox.map((country) => ({
            type: 'Feature' as const,
            geometry: country.bbox as unknown as GeoJSON.Geometry,
            properties: null,
        })),
    } as GeoJSON.FeatureCollection;

    return getGeoJsonBounds(collection);
}

type Bbox = Record<string, unknown> | GeoJSON.Geometry;

export function getBboxListBoundingBox(bboxList: (Bbox | null | undefined)[] | undefined) {
    const definedBboxList = bboxList?.filter(isDefined) ?? [];

    if (definedBboxList.length < 1) {
        return undefined;
    }

    const collection: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: definedBboxList.map((bbox) => ({
            type: 'Feature' as const,
            geometry: bbox as GeoJSON.Geometry,
            properties: null,
        })),
    };

    return getGeoJsonBounds(collection);
}

const TILESET_OWNER = 'go-ifrc';

function getTileset(sourceLayer: string) {
    return {
        sourceLayer,
        url: `mapbox://${TILESET_OWNER}.${sourceLayer}`,
    };
}

export function getAdmin1CentroidTileset() {
    return getTileset('go-district-centroids');
}

export function getAdmin2Tileset(iso3: string) {
    return getTileset(`go-admin2-${iso3}-staging`);
}

export function getAdmin2CentroidTileset(iso3: string) {
    return getTileset(`go-admin2-${iso3}-centroids`);
}

// NOTE: the helpers below make some countries stand out on a world map, with a
// fill and a label colour of their own and muted borders for the rest (and the
// CountryOutline component)

/** Borders between the other countries recede */
export const mutedCountryBoundaryLayerOptions: MapLayerOptions<LineLayer> = {
    type: 'line',
    layout: { visibility: 'visible' },
    paint: { 'line-color': COLOR_LIGHT_GREY },
};

/** One colour for the given countries and another for the rest */
export function getCountryMatchColor(
    iso3Property: string,
    countryIso3List: string[],
    countryColor: string,
    otherColor: string,
): Expression | string {
    if (countryIso3List.length === 0) {
        return otherColor;
    }
    return ['match', ['get', iso3Property], countryIso3List, countryColor, otherColor];
}

/** District borders in white within the given countries, and none in the rest */
export function getCountryAdminOneBoundaryLayerOptions(
    countryIso3List: string[],
): MapLayerOptions<LineLayer> {
    return {
        type: 'line',
        layout: { visibility: 'visible' },
        paint: {
            'line-color': COLOR_WHITE,
            'line-opacity': countryIso3List.length > 0
                ? ['match', ['get', 'country_iso3'], countryIso3List, 1, 0]
                : 0,
        },
    };
}

/** District names within the given countries, and none in the rest */
export function getCountryAdminOneLabelLayerOptions(
    countryIso3List: string[],
): MapLayerOptions<SymbolLayer> {
    return {
        type: 'symbol',
        layout: { visibility: 'visible' },
        paint: {
            'text-opacity': countryIso3List.length > 0
                ? ['match', ['get', 'country_iso3'], countryIso3List, 1, 0]
                : 0,
        },
    };
}
