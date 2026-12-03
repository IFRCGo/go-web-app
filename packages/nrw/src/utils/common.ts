import {
    isDefined,
    isNotDefined,
    unique,
} from '@togglecorp/fujs';

import {
    type AdminAreaProperties,
    type AdminAreasRequest,
    type AdminLevel,
    type CountryCodeIso3,
    type Latitude,
    type Longitude,
    type LongitudeLatitudeBounds,
    type MapView,
    type NrwAdminAreaFeature,
    type NrwAdminAreaFeatureCollection,
    type NrwAdminAreaProperties,
    type NrwEvent,
    type PlaceCode,
    type Zoom,
} from '../types';
import {
    getGeoJsonBounds,
    getGeoJsonPointOnFeature,
} from './geo';
import NrwLngLat from './NrwLngLat';

// Sanitize to a valid country code in ISO_A3.
// Returns null if invalid.
export function parseCountryCode(value: string | undefined): CountryCodeIso3 | null {
    const countryRegex = /^[A-Z]{3}$/;
    const cleaned = value?.trim().toUpperCase() ?? '';
    return countryRegex.test(cleaned) ? (cleaned as CountryCodeIso3) : null;
}

// The countries that have events, deduplicated and sorted.
export function getEventCountries(events: NrwEvent[]): CountryCodeIso3[] {
    const countryCodes = events
        .map((event) => parseCountryCode(event.countryCodeIso3))
        .filter(isDefined);

    return unique(countryCodes, (countryCode) => countryCode).sort();
}

export function getMapView(
    latitude: Latitude | null,
    longitude: Longitude | null,
    zoom: Zoom,
): MapView | undefined {
    if (latitude === null || longitude === null) {
        return undefined;
    }

    return {
        center: new NrwLngLat(longitude, latitude),
        zoom,
    };
}

// The parent place code properties of an admin area, one per admin level.
// Checked against the API schema, so a schema change shows up here.
export const placeCodeLevelKeys = [
    'placeCodeLevel0',
    'placeCodeLevel1',
    'placeCodeLevel2',
    'placeCodeLevel3',
    'placeCodeLevel4',
] as const satisfies readonly (keyof NrwAdminAreaProperties)[];

// The deepest admin level whose areas can be fetched by parent,
// as the parent must have a place code property.
export const maxQueryableAdminLevel = placeCodeLevelKeys.length as AdminLevel;

// The least granular admin level shown: the country and admin level 1 are skipped.
export const minAdminLevel = 2 as AdminLevel;

// Build the pg_featureserv-style filters for the given countries and admin levels.
// Country codes and place codes are already validated, so it's safe to interpolate
// them into the filter string.
function getCountryFilter(countryCodes: CountryCodeIso3[]) {
    return countryCodes
        .map((countryCode) => `countryCodeIso3='${countryCode}'`)
        .join(' OR ');
}

function getAdminLevelFilter(
    adminLevel: AdminLevel,
    parentPlaceCode?: PlaceCode,
    placeCodes?: PlaceCode[],
) {
    const parentPlaceCodeKey = placeCodeLevelKeys[adminLevel - 1];
    const parentFilter = isDefined(parentPlaceCode) && isDefined(parentPlaceCodeKey)
        ? ` AND ${parentPlaceCodeKey}='${parentPlaceCode}'`
        : '';

    const placeCodesFilter = isDefined(placeCodes)
        ? ` AND placeCode IN (${placeCodes.map((placeCode) => `'${placeCode}'`).join(',')})`
        : '';

    return `adminLevel=${adminLevel}${parentFilter}${placeCodesFilter}`;
}

// Build the query to fetch country admin areas.
export function getAdminAreasQuery(
    countryCodes: CountryCodeIso3[],
    adminLevel: AdminLevel,
    parentPlaceCode?: PlaceCode,
    placeCodes?: PlaceCode[],
) {
    const countryFilter = getCountryFilter(countryCodes);
    const adminLevelFilter = getAdminLevelFilter(adminLevel, parentPlaceCode, placeCodes);

    return {
        filter: `(${countryFilter}) AND ${adminLevelFilter}`,
        limit: 10000,
        transform: adminLevel === 0 ? 'simplify,0.05' : undefined,
    };
}

// Build the query to fetch the admin areas of several requests at once.
export function getAdminAreasOfRequestsQuery(
    countryCodes: CountryCodeIso3[],
    requests: AdminAreasRequest[],
) {
    const requestsFilter = requests
        .map(({ adminLevel, parentPlaceCode, placeCodes }) => (
            `(${getAdminLevelFilter(adminLevel, parentPlaceCode, placeCodes)})`
        ))
        .join(' OR ');

    return {
        filter: `(${getCountryFilter(countryCodes)}) AND (${requestsFilter})`,
        limit: 10000,
    };
}

// Sanitize to a valid place code. The formats differ per country, e.g. SS0303 or KEN.8_1,
// so only the characters are checked, which is what keeps the filter string safe.
// Returns null if invalid.
export function parsePlaceCode(value: unknown): PlaceCode | null {
    const placeCodeRegex = /^[A-Za-z0-9._-]+$/;
    return typeof value === 'string' && placeCodeRegex.test(value) ? (value as PlaceCode) : null;
}

// Read the admin area properties of a rendered /admin-areas feature.
// Mapbox returns these untyped, so they are validated here. Returns null if invalid.
export function parseAdminAreaProperties(properties: unknown): AdminAreaProperties | null {
    if (typeof properties !== 'object' || properties === null) {
        return null;
    }

    const { adminLevel, placeCode, nameEn } = properties as Record<string, unknown>;
    const parsedPlaceCode = parsePlaceCode(placeCode);

    if (typeof adminLevel !== 'number' || parsedPlaceCode === null || typeof nameEn !== 'string') {
        return null;
    }

    return {
        adminLevel: adminLevel as AdminLevel,
        placeCode: parsedPlaceCode,
        name: nameEn,
    };
}

// Compute the combined lon/lat bounds of an admin-areas feature collection.
// Returns undefined when the collection has no usable geometries.
export function getFeatureCollectionBounds(
    featureCollection: NrwAdminAreaFeatureCollection,
) {
    const [west, south, east, north] = getGeoJsonBounds(featureCollection);

    if (![west, south, east, north].every(Number.isFinite)) {
        return undefined;
    }

    return [
        new NrwLngLat(
            west as Longitude,
            south as Latitude,
        ),
        new NrwLngLat(
            east as Longitude,
            north as Latitude,
        ),
    ] as LongitudeLatitudeBounds;
}

// A point on the admin area itself, to anchor its tooltip when the pointer is not on the map.
export function getAdminAreaAnchor(feature: NrwAdminAreaFeature): NrwLngLat | undefined {
    if (isNotDefined(feature.geometry)) {
        return undefined;
    }

    const [longitude, latitude] = getGeoJsonPointOnFeature(feature);

    return new NrwLngLat(longitude as Longitude, latitude as Latitude);
}
