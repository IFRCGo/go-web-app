import {
    useCallback,
    useMemo,
} from 'react';
import { isDefined } from '@togglecorp/fujs';

import {
    type CountryCodeIso3,
    type Latitude,
    type Longitude,
    type MapViewChangeHandler,
    type NrwEvent,
    type NrwEventHazardType,
    type NrwEventSelectHandler,
    type NrwLayerName,
    type NrwNavigation,
    type PlaceCode,
    type UrlParameter,
    type UrlPlaceCodeChangeHandler,
    type Zoom,
} from '../types';
import {
    parseCountryCode,
    parsePlaceCode,
} from '../utils/common';
import supportedLayerNames from '../utils/layers';

function sanitizeFloatInRange(
    value: UrlParameter,
    min: number,
    max: number,
) {
    const trimmed = value?.trim() ?? '';
    if (trimmed === '') {
        return null;
    }

    const casted = Number(trimmed);
    if (!Number.isFinite(casted) || casted < min || casted > max) {
        return null;
    }

    // We now have a valid value.
    return casted;
}

// We can now confidently assert that it's either null or a specific opaque
// type.
function parseZoomUrlParameter(value: UrlParameter) {
    return sanitizeFloatInRange(value, 0, 24) as Zoom | null;
}

function parseMapLatitudeParameter(value: UrlParameter) {
    return sanitizeFloatInRange(value, -90, 90) as Latitude | null;
}

function parseMapLongitudeParameter(value: UrlParameter) {
    return sanitizeFloatInRange(value, -180, 180) as Longitude | null;
}

function parseEventIdUrlParameter(value: UrlParameter) {
    const casted = Number(value);

    return Number.isInteger(casted) && casted > 0
        ? casted as NrwEvent['eventId']
        : undefined;
}

function parsePlaceCodeUrlParameter(value: UrlParameter): PlaceCode | undefined {
    return parsePlaceCode(value) ?? undefined;
}

// Parse comma-separated ISO_A3 country codes from a URL search parameter.
// Returns an empty array if there are no valid codes.
export function parseCountriesUrlParameter(value: UrlParameter) {
    if (!value || value.trim() === '') {
        return [];
    }

    return value
        .split(',')
        .map(parseCountryCode)
        .filter(isDefined);
}

// TODO: consider moving default visibility to a layer property in the NRW data model.
function getDefaultVisibleLayers(hazardType?: NrwEventHazardType): NrwLayerName[] {
    const defaultVisibleLayers: NrwLayerName[] = [supportedLayerNames.exposedPopulation];

    if (hazardType === 'floods') {
        defaultVisibleLayers.push(supportedLayerNames.floodDepth);
    }

    return defaultVisibleLayers;
}

// Only accept layer names that are supported by the frontend.
function parseLayersUrlParameter(value: UrlParameter): NrwLayerName[] {
    if (!value || value.trim() === '') {
        return [];
    }

    const requestedNames = value.split(',').map((name) => name.trim());

    return Object.values(supportedLayerNames)
        .filter((name) => requestedNames.includes(name));
}

function serializeLayersUrlParameter(layerNames: NrwLayerName[] | undefined) {
    if (!layerNames || layerNames.length === 0) {
        return undefined;
    }

    return layerNames.join(',');
}

const roundZoomForUrl = (zoom: Zoom) => zoom.toFixed(2).toString();

const roundLatitudeOrLongitudeForUrl = (value: Latitude | Longitude) => value.toFixed(6).toString();

// Parse a search parameter only when its raw value changes, so arrays keep
// their identity between renders.
function useSearchParam<VALUE>(
    searchParams: URLSearchParams,
    key: string,
    parse: (value: UrlParameter) => VALUE,
) {
    const rawValue = searchParams.get(key);
    return useMemo(() => parse(rawValue), [parse, rawValue]);
}

function useNrwSearchParams(props: {
    navigation: NrwNavigation;
    // Countries chosen by the host. Without them, the `countries` search parameter decides.
    countries: CountryCodeIso3[] | undefined;
}) {
    const {
        navigation: {
            search,
            type: navigationType,
            navigate,
        },
        countries,
    } = props;

    // A link was opened, or the browser back or forward button was used.
    const isHistoryNavigation = navigationType === 'pop';
    const searchParams = useMemo(() => new URLSearchParams(search), [search]);

    // Unlikely that these URL params will have invalid values, but let's be defensive.
    const zoomFromUrlParams = useSearchParam(searchParams, 'z', parseZoomUrlParameter);
    const latitudeFromUrlParams = useSearchParam(searchParams, 'lat', parseMapLatitudeParameter);
    const longitudeFromUrlParams = useSearchParam(searchParams, 'lon', parseMapLongitudeParameter);
    const countriesFromUrlParams = useSearchParam(searchParams, 'countries', parseCountriesUrlParameter);
    const selectedEventId = useSearchParam(searchParams, 'event', parseEventIdUrlParameter);
    const layersFromUrlParams = useSearchParam(searchParams, 'layers', parseLayersUrlParameter);
    const placeCodeFromUrlParams = useSearchParam(searchParams, 'placeCode', parsePlaceCodeUrlParameter);

    // Countries are set once at load and never change.
    const urlCountries = countries ?? countriesFromUrlParams;

    // Update several params in one navigation, starting from the live URL.
    // User navigation adds a history entry, so the browser back button undoes it.
    const setSearchParams = useCallback(
        (update: (params: URLSearchParams) => void, replace: boolean) => {
            const params = new URLSearchParams(window.location.search);
            update(params);
            navigate(`?${params}`, { replace });
        },
        [navigate],
    );

    // A toggle adds a history entry, so the back button undoes it.
    const setLayersFromUrlParams = useCallback(
        (layerNames: NrwLayerName[]) => {
            setSearchParams((params) => {
                const layers = serializeLayersUrlParameter(layerNames);
                if (isDefined(layers)) {
                    params.set('layers', layers);
                } else {
                    params.delete('layers');
                }
            }, false);
        },
        [setSearchParams],
    );

    // Every "moveend" writes the map view, also after a fit-bounds, so a history
    // entry per map view would let the back button land on a view that moves on again.
    const handleMapViewChange: MapViewChangeHandler = useCallback(
        (newZoom, newLatitude, newLongitude) => {
            const zoom = roundZoomForUrl(newZoom);
            const latitude = roundLatitudeOrLongitudeForUrl(newLatitude);
            const longitude = roundLatitudeOrLongitudeForUrl(newLongitude);

            // The map also ends a move on the map view of the url, e.g. after the back
            // button. Not navigating then keeps it known as a history navigation.
            const params = new URLSearchParams(window.location.search);
            if (params.get('z') === zoom
                && params.get('lat') === latitude
                && params.get('lon') === longitude) {
                return;
            }

            setSearchParams((newParams) => {
                newParams.set('z', zoom);
                newParams.set('lat', latitude);
                newParams.set('lon', longitude);
            }, true);
        },
        [setSearchParams],
    );

    const handleSelectedEventIdChange: NrwEventSelectHandler = useCallback(
        (eventId, hazardType) => {
            if (eventId === selectedEventId) {
                return;
            }

            setSearchParams((params) => {
                if (isDefined(eventId)) {
                    params.set('event', String(eventId));
                    params.set('layers', getDefaultVisibleLayers(hazardType).join(','));
                } else {
                    params.delete('event');
                    params.delete('layers');
                }
                params.delete('z');
                params.delete('lat');
                params.delete('lon');
                params.delete('placeCode');
            }, false);
        },
        [selectedEventId, setSearchParams],
    );

    // The drill starts again at the top when the admin area is cleared.
    const handleUrlPlaceCodeChange: UrlPlaceCodeChangeHandler = useCallback(
        (placeCode, options) => {
            setSearchParams((params) => {
                if (isDefined(placeCode)) {
                    params.set('placeCode', placeCode);
                } else {
                    params.delete('placeCode');
                }
            }, options?.replace ?? false);
        },
        [setSearchParams],
    );

    return {
        isHistoryNavigation,
        zoomFromUrlParams,
        latitudeFromUrlParams,
        longitudeFromUrlParams,
        urlCountries,
        handleMapViewChange,
        selectedEventId,
        handleSelectedEventIdChange,
        layersFromUrlParams,
        setLayersFromUrlParams,
        placeCodeFromUrlParams,
        handleUrlPlaceCodeChange,
    };
}

export default useNrwSearchParams;
