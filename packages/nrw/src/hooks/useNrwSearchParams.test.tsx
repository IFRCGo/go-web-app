import {
    act,
    renderHook,
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import {
    type CountryCodeIso3,
    type Latitude,
    type Longitude,
    type PlaceCode,
    type Zoom,
} from '../types';
import {
    createBrowserNavigation,
    useBrowserNavigation,
} from '../utils/browserNavigation';
import useNrwSearchParams from './useNrwSearchParams';

// Renders the hook at the given url with the History API navigation of the
// standalone app. The hook writes from window.location, so this is the real
// browser history, not an in-memory one.
function renderNrwSearchParams(url: string, countries?: CountryCodeIso3[]) {
    window.history.replaceState(null, '', url);
    // A new navigation per render, so the first location counts as a history navigation.
    const browserNavigation = createBrowserNavigation();
    const pushState = vi.spyOn(window.history, 'pushState');
    const replaceState = vi.spyOn(window.history, 'replaceState');
    const numNavigationsBefore = pushState.mock.calls.length + replaceState.mock.calls.length;

    const { result } = renderHook(() => {
        const navigation = useBrowserNavigation(browserNavigation);
        return {
            params: useNrwSearchParams({ navigation, countries }),
            navigationType: navigation.type,
        };
    });

    return {
        result,
        get searchParams() {
            return new URLSearchParams(window.location.search);
        },
        get numNavigations() {
            return pushState.mock.calls.length
                + replaceState.mock.calls.length
                - numNavigationsBefore;
        },
    };
}

describe('useNrwSearchParams', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('layers', () => {
        test('shows no layers when the url names none that is supported', () => {
            // Act & Assert
            expect(renderNrwSearchParams('/').result.current.params.layersFromUrlParams)
                .toEqual([]);
            expect(renderNrwSearchParams('/?layers=').result.current.params.layersFromUrlParams)
                .toEqual([]);
            expect(renderNrwSearchParams('/?layers=%20').result.current.params.layersFromUrlParams)
                .toEqual([]);
            expect(
                renderNrwSearchParams('/?layers=notALayer').result.current.params.layersFromUrlParams,
            ).toEqual([]);
        });

        test('keeps the supported layer names only, in the panel order', () => {
            // Act
            const { result } = renderNrwSearchParams(
                '/?layers=clinics,windSpeed,%20floodDepth%20,notALayer,clinics',
            );

            // Assert
            expect(result.current.params.layersFromUrlParams).toEqual(['floodDepth', 'clinics']);
        });

        test('writes the visible layers to the url and keeps the other parameters', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?z=5&countries=MWI');

            // Act
            act(() => {
                rendered.result.current.params.setLayersFromUrlParams(['floodDepth', 'clinics']);
            });

            // Assert
            // A toggle adds a history entry, so the back button undoes it.
            expect(rendered.result.current.navigationType).toBe('push');
            expect(rendered.searchParams.get('layers')).toBe('floodDepth,clinics');
            expect(rendered.searchParams.get('z')).toBe('5');
            expect(rendered.searchParams.get('countries')).toBe('MWI');
            expect(rendered.result.current.params.layersFromUrlParams)
                .toEqual(['floodDepth', 'clinics']);
        });

        test('removes the layers parameter when no layer is visible', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?layers=clinics');

            // Act
            act(() => {
                rendered.result.current.params.setLayersFromUrlParams([]);
            });

            // Assert
            expect(rendered.searchParams.has('layers')).toBe(false);
            expect(rendered.result.current.params.layersFromUrlParams).toEqual([]);
        });

        test('reads the layers back in the panel order, whatever the toggle order', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/');

            // Act
            act(() => {
                rendered.result.current.params.setLayersFromUrlParams(['clinics', 'floodDepth']);
            });

            // Assert
            expect(rendered.result.current.params.layersFromUrlParams)
                .toEqual(['floodDepth', 'clinics']);
        });
    });

    describe('map view', () => {
        test('reads the zoom and the centre from the url', () => {
            // Act
            const { result } = renderNrwSearchParams('/?z=5.5&lat=-13.25&lon=34.3');

            // Assert
            expect(result.current.params.zoomFromUrlParams).toBe(5.5);
            expect(result.current.params.latitudeFromUrlParams).toBe(-13.25);
            expect(result.current.params.longitudeFromUrlParams).toBe(34.3);
        });

        test('rejects a zoom or a centre out of range', () => {
            // Act
            const { result } = renderNrwSearchParams('/?z=24.1&lat=90.5&lon=-180.5');

            // Assert
            expect(result.current.params.zoomFromUrlParams).toBeNull();
            expect(result.current.params.latitudeFromUrlParams).toBeNull();
            expect(result.current.params.longitudeFromUrlParams).toBeNull();
        });

        test('accepts a zoom and a centre on the range limits', () => {
            // Act
            const low = renderNrwSearchParams('/?z=0&lat=-90&lon=-180').result.current.params;
            const high = renderNrwSearchParams('/?z=24&lat=90&lon=180').result.current.params;

            // Assert
            expect([low.zoomFromUrlParams, low.latitudeFromUrlParams, low.longitudeFromUrlParams])
                .toEqual([0, -90, -180]);
            expect([
                high.zoomFromUrlParams,
                high.latitudeFromUrlParams,
                high.longitudeFromUrlParams,
            ]).toEqual([24, 90, 180]);
        });

        test('rejects a zoom or a centre that is not a finite number', () => {
            // Act
            const { result } = renderNrwSearchParams('/?z=&lat=abc&lon=Infinity');

            // Assert
            expect(result.current.params.zoomFromUrlParams).toBeNull();
            expect(result.current.params.latitudeFromUrlParams).toBeNull();
            expect(result.current.params.longitudeFromUrlParams).toBeNull();
        });

        test('writes the map view with a 2 decimal zoom and 6 decimal coordinates', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?layers=clinics');

            // Act
            act(() => {
                rendered.result.current.params.handleMapViewChange(
                    5.126 as Zoom,
                    -13.1234567 as Latitude,
                    34.98765449 as Longitude,
                );
            });

            // Assert
            // Every "moveend" writes the map view, so it must not add a history entry.
            expect(rendered.result.current.navigationType).toBe('replace');
            expect(rendered.searchParams.get('z')).toBe('5.13');
            expect(rendered.searchParams.get('lat')).toBe('-13.123457');
            expect(rendered.searchParams.get('lon')).toBe('34.987654');
            expect(rendered.searchParams.get('layers')).toBe('clinics');
        });

        test('does not navigate for the map view already in the url, e.g. after the back button', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?z=5.13&lat=-13.123457&lon=34.987654');
            const { numNavigations } = rendered;

            // Act
            act(() => {
                rendered.result.current.params.handleMapViewChange(
                    5.126 as Zoom,
                    -13.1234567 as Latitude,
                    34.98765449 as Longitude,
                );
            });

            // Assert
            expect(rendered.numNavigations).toBe(numNavigations);
            expect(rendered.result.current.params.isHistoryNavigation).toBe(true);
        });

        test('is a history navigation for a link and the back button, not for the user navigating', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?event=42');
            expect(rendered.result.current.params.isHistoryNavigation).toBe(true);

            // Act
            act(() => {
                rendered.result.current.params.handleUrlPlaceCodeChange('MW2' as PlaceCode);
            });

            // Assert
            expect(rendered.result.current.params.isHistoryNavigation).toBe(false);

            // Act
            act(() => {
                window.history.back();
            });

            // Assert
            return vi.waitFor(() => {
                expect(rendered.result.current.params.isHistoryNavigation).toBe(true);
            });
        });
    });

    describe('selected event', () => {
        test('reads a positive integer event id only', () => {
            // Act & Assert
            expect(renderNrwSearchParams('/?event=42').result.current.params.selectedEventId)
                .toBe(42);
            expect(renderNrwSearchParams('/?event=0').result.current.params.selectedEventId)
                .toBeUndefined();
            expect(renderNrwSearchParams('/?event=-1').result.current.params.selectedEventId)
                .toBeUndefined();
            expect(renderNrwSearchParams('/?event=1.5').result.current.params.selectedEventId)
                .toBeUndefined();
            expect(renderNrwSearchParams('/?event=abc').result.current.params.selectedEventId)
                .toBeUndefined();
        });

        test('selecting an event shows the default layers and drops the map view', () => {
            // Arrange
            const rendered = renderNrwSearchParams(
                '/?countries=MWI&z=6.50&lat=-13.250000&lon=34.300000&layers=clinics&placeCode=MW201',
            );
            const { numNavigations } = rendered;

            // Act
            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(42);
            });

            // Assert
            expect(rendered.numNavigations).toBe(numNavigations + 1);
            expect(rendered.result.current.navigationType).toBe('push');
            expect(rendered.searchParams.get('event')).toBe('42');
            expect(rendered.searchParams.get('layers')).toBe('exposedPopulation');
            expect(rendered.searchParams.has('z')).toBe(false);
            expect(rendered.searchParams.has('lat')).toBe(false);
            expect(rendered.searchParams.has('lon')).toBe(false);
            expect(rendered.searchParams.has('placeCode')).toBe(false);
            expect(rendered.searchParams.get('countries')).toBe('MWI');
            expect(rendered.result.current.params.selectedEventId).toBe(42);
            expect(rendered.result.current.params.layersFromUrlParams)
                .toEqual(['exposedPopulation']);
            expect(rendered.result.current.params.placeCodeFromUrlParams).toBeUndefined();
        });

        test('selecting a flood event also shows the flood depth layer', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?countries=MWI&layers=clinics');

            // Act
            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(42, 'floods');
            });

            // Assert
            expect(rendered.searchParams.get('layers')).toBe('exposedPopulation,floodDepth');
            expect(rendered.result.current.params.layersFromUrlParams)
                .toEqual(['exposedPopulation', 'floodDepth']);
        });

        test('clearing the event hides all layers and drops the map view', () => {
            // Arrange
            const rendered = renderNrwSearchParams(
                '/?countries=MWI&event=42&layers=exposedPopulation&z=5&lat=-13&lon=34&placeCode=MW201',
            );

            // Act
            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(undefined);
            });

            // Assert
            expect(rendered.result.current.navigationType).toBe('push');
            expect(Array.from(rendered.searchParams.keys())).toEqual(['countries']);
            expect(rendered.result.current.params.selectedEventId).toBeUndefined();
            expect(rendered.result.current.params.layersFromUrlParams).toEqual([]);
        });

        test('selecting the selected event again does not navigate', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?event=42&z=5&lat=-13&lon=34');
            const { numNavigations } = rendered;

            // Act
            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(42);
            });

            // Assert
            expect(rendered.numNavigations).toBe(numNavigations);
            expect(rendered.searchParams.get('z')).toBe('5');
        });

        test('a map view change after selecting an event keeps the event and its layers', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?countries=MWI');
            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(1);
            });

            // Act
            // The fit-bounds animation after a selection ends with a "moveend", so
            // this write must build on the url that the selection wrote.
            act(() => {
                rendered.result.current.params.handleMapViewChange(
                    7.14 as Zoom,
                    -15.314335 as Latitude,
                    35.083364 as Longitude,
                );
            });

            // Assert
            expect(Array.from(rendered.searchParams.keys()).sort())
                .toEqual(['countries', 'event', 'lat', 'layers', 'lon', 'z']);
            expect(rendered.searchParams.get('event')).toBe('1');
            expect(rendered.searchParams.get('layers')).toBe('exposedPopulation');
            expect(rendered.searchParams.get('z')).toBe('7.14');
            expect(rendered.result.current.params.selectedEventId).toBe(1);
        });

        test('a map view change from before the event was unselected keeps it unselected', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?countries=MWI');
            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(1);
            });

            // The map container keeps the handler of an earlier render in a ref, so
            // the "moveend" at the end of a fit-bounds animation can call this one.
            const { handleMapViewChange } = rendered.result.current.params;

            act(() => {
                rendered.result.current.params.handleSelectedEventIdChange(undefined);
            });

            // Act
            act(() => {
                handleMapViewChange(7.14 as Zoom, -15.314335 as Latitude, 35.083364 as Longitude);
            });

            // Assert
            expect(Array.from(rendered.searchParams.keys()).sort())
                .toEqual(['countries', 'lat', 'lon', 'z']);
            expect(rendered.searchParams.get('z')).toBe('7.14');
            expect(rendered.searchParams.get('lat')).toBe('-15.314335');
            expect(rendered.searchParams.get('lon')).toBe('35.083364');
            expect(rendered.searchParams.get('countries')).toBe('MWI');
            expect(rendered.result.current.params.selectedEventId).toBeUndefined();
        });
    });

    describe('drilled admin area', () => {
        test('reads a place code that is safe for the admin areas filter only', () => {
            // Arrange
            const placeCodeAt = (url: string) => (
                renderNrwSearchParams(url).result.current.params.placeCodeFromUrlParams
            );

            // Act & Assert
            expect(placeCodeAt('/?placeCode=KEN.10_1')).toBe('KEN.10_1');
            expect(placeCodeAt('/?placeCode=')).toBeUndefined();
            expect(placeCodeAt("/?placeCode=MW201'")).toBeUndefined();
            expect(placeCodeAt('/')).toBeUndefined();
        });

        test('drilling into an admin area keeps it in the url, drilling up to the top drops it', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?event=42&layers=exposedPopulation&z=5');

            // Act
            act(() => {
                rendered.result.current.params.handleUrlPlaceCodeChange('MW201' as PlaceCode);
            });

            // Assert
            expect(rendered.result.current.navigationType).toBe('push');
            expect(rendered.searchParams.get('placeCode')).toBe('MW201');
            expect(Array.from(rendered.searchParams.keys()).sort())
                .toEqual(['event', 'layers', 'placeCode', 'z']);
            expect(rendered.result.current.params.placeCodeFromUrlParams).toBe('MW201');

            // Act
            act(() => {
                rendered.result.current.params.handleUrlPlaceCodeChange(undefined);
            });

            // Assert
            expect(rendered.result.current.navigationType).toBe('push');
            expect(rendered.searchParams.has('placeCode')).toBe(false);
            expect(rendered.searchParams.get('z')).toBe('5');
            expect(rendered.result.current.params.placeCodeFromUrlParams).toBeUndefined();
        });

        test('correcting the admin area replaces the url, so the back button skips it', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?event=42&placeCode=MW201');

            // Act
            act(() => {
                rendered.result.current.params.handleUrlPlaceCodeChange(
                    undefined,
                    { replace: true },
                );
            });

            // Assert
            expect(rendered.result.current.navigationType).toBe('replace');
            expect(rendered.searchParams.has('placeCode')).toBe(false);
            expect(rendered.searchParams.get('event')).toBe('42');
        });

        test('the back button returns to the admin area drilled into before', () => {
            // Arrange
            const rendered = renderNrwSearchParams('/?event=42');
            act(() => {
                rendered.result.current.params.handleUrlPlaceCodeChange('MW2' as PlaceCode);
            });
            act(() => {
                rendered.result.current.params.handleUrlPlaceCodeChange('MW201' as PlaceCode);
            });

            // Act
            act(() => {
                window.history.back();
            });

            // Assert
            return vi.waitFor(() => {
                expect(rendered.result.current.navigationType).toBe('pop');
                expect(rendered.result.current.params.placeCodeFromUrlParams).toBe('MW2');
            });
        });
    });

    describe('countries', () => {
        test('standalone: reads the valid country codes from the url', () => {
            // Act
            const { result } = renderNrwSearchParams('/?countries=mwi,%20KEN%20,XX,1234,');

            // Assert
            expect(result.current.params.urlCountries).toEqual(['MWI', 'KEN']);
        });

        test('standalone: has no countries when the url names none', () => {
            // Act & Assert
            expect(renderNrwSearchParams('/').result.current.params.urlCountries).toEqual([]);
        });

        test('embedded: takes the countries of the host over the url', () => {
            // Act
            const { result } = renderNrwSearchParams(
                '/countries/123/risk-watch?countries=KEN',
                ['MWI' as CountryCodeIso3],
            );

            // Assert
            expect(result.current.params.urlCountries).toEqual(['MWI']);
        });
    });
});
