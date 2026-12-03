// We add an "opaque type" to a value to communicate that it has been validated.

import type NrwLngLat from './utils/NrwLngLat';
import { type NrwApiResponse } from './utils/restRequest';

// https://evertpot.com/opaque-ts-types/
export type UrlParameter = string | null | undefined;

// How the current search was reached: 'pop' when a link was opened or the
// browser back or forward button was used, as react-router's navigation type.
export type NrwNavigationType = 'pop' | 'push' | 'replace';

// The URL state the risk watch keeps its view in, supplied by the host so the
// package does not depend on a router.
export interface NrwNavigation {
    search: string;
    type: NrwNavigationType;
    navigate: (search: string, options: { replace: boolean }) => void;
}

declare const validZoom: unique symbol;

export type Zoom = number & {
    [validZoom]: true;
};

declare const validLatitude: unique symbol;

export type Latitude = number & {
    [validLatitude]: true;
};

declare const validLongitude: unique symbol;

export type Longitude = number & {
    [validLongitude]: true;
};

declare const validCountryCode: unique symbol;

export type CountryCodeIso3 = string & {
    [validCountryCode]: true;
};

declare const validAdminLevel: unique symbol;

export type AdminLevel = number & {
    [validAdminLevel]: true;
};

declare const validPlaceCode: unique symbol;

export type PlaceCode = string & {
    [validPlaceCode]: true;
};

export type NrwAdminAreaFeatureCollection = NrwApiResponse<'/admin-areas'>;
export type NrwAdminAreaFeature = NrwAdminAreaFeatureCollection['features'][number];
export type NrwAdminAreaProperties = NrwAdminAreaFeature['properties'];

// The validated properties of an /admin-areas feature, narrowed from the API type.
// Mapbox returns the rendered feature properties untyped, so they are parsed back into this.
export interface AdminAreaProperties {
    adminLevel: AdminLevel;
    placeCode: PlaceCode;
    name: NrwAdminAreaProperties['nameEn'];
}

// The admin areas to fetch: on an admin level, optionally under one parent, and limited to
// the given place codes, if any.
export interface AdminAreasRequest {
    adminLevel: AdminLevel;
    parentPlaceCode: PlaceCode | undefined;
    placeCodes: PlaceCode[] | undefined;
}

// eslint-disable-next-line max-len
export type MapViewChangeHandler = (newZoom: Zoom, newLatitude: Latitude, newLongitude: Longitude) => void;

// Lon/lat bounds as two bounding box corners, i.e. the southwest and northeast corners.
// The order doesn't matter for Mapbox.
export type LongitudeLatitudeBounds = [NrwLngLat, NrwLngLat];

export type MapView = {
    zoom: Zoom;
    center: NrwLngLat;
    fitBounds?: LongitudeLatitudeBounds;
    // Move the map to the center and zoom when they change, e.g. on the browser back button.
    followCenterAndZoom?: boolean;
};

export type NrwEvent = NrwApiResponse<'/events'>[number];
export type NrwEventHazardType = NrwEvent['hazardType'];
export type NrwEventIdChangeHandler = (eventId: NrwEvent['eventId'] | undefined) => void;
export type NrwEventSelectHandler = (
    eventId?: NrwEvent['eventId'],
    hazardType?: NrwEventHazardType,
) => void;
export type NrwExposedAdminArea = NrwEvent['exposedAdminAreas'][string][number];
export type NrwForecastSource = NrwEvent['forecastSources'][number];
export type NrwFloodsDetails = NonNullable<NrwEvent['hazardTypeDetails']['floods']>;
export type NrwReturnPeriodThreshold = NrwFloodsDetails['returnPeriodThresholds'][number];
export type NrwSeverityThreshold = NrwReturnPeriodThreshold & {
    severityClass: NonNullable<NrwReturnPeriodThreshold['severityClass']>;
};

export type NrwCountry = NrwApiResponse<'/countries'>[number];
export type NrwAdminLevelLabels = NonNullable<NrwCountry['adminLevelLabels']>;
export type PlaceCodeChangeHandler = (placeCode: PlaceCode | undefined) => void;
// Corrections replace the url, so the back button does not return to an invalid admin area.
export type UrlPlaceCodeChangeHandler = (
    placeCode: PlaceCode | undefined,
    options?: { replace: boolean },
) => void;
export type AdminAreaDrillDownHandler = (adminArea: AdminAreaProperties) => void;
export type AdminLevelDrillHandler = (adminLevel: AdminLevel) => void;

export type NrwStaticLayer = NrwApiResponse<'/layers'>[number];
export type NrwEventLayer = NrwEvent['availableLayers'][number];
export type NrwLayer = NrwStaticLayer | NrwEventLayer;
export type NrwLayerName = NrwLayer['name'];
export type VisibleLayersChangeHandler = (layerNames: NrwLayerName[]) => void;
export type LayerToggleHandler = (layerName: NrwLayerName) => void;

export enum NrwLegendType {
    Gradient = 'gradient',
    Categories = 'categories',
}

// Marks an open end of a stepped scale, e.g. "< 100" or "> 1000"
type Unbounded = undefined;
export const unbounded: Unbounded = undefined;

// One band of a stepped scale.
export interface NrwLegendCategory {
    color: string;
    from: number | Unbounded;
    to: number | Unbounded;
}

interface NrwLegendItemBase {
    layerName: NrwLayerName;
    label: NrwLayer['label'];
}

export type NrwLegendItem = NrwLegendItemBase & ({
    type: NrwLegendType.Gradient;
    colors: readonly string[];
    lowLabel?: string;
    highLabel?: string;
} | {
    type: NrwLegendType.Categories;
    categories: NrwLegendCategory[];
});

// There are two possible placements for legend items:
// a popup panel over the the map, or in a banner below the map.
export type NrwLegendPlacement = 'panel' | 'banner';

export enum NrwLegendState {
    NoEvent = 'noEvent',
    NoLayers = 'noLayers',
    Items = 'items',
}

export type NrwLegend = {
    state: NrwLegendState.NoEvent;
} | {
    state: NrwLegendState.NoLayers;
} | {
    state: NrwLegendState.Items;
    items: NrwLegendItem[];
};
