import { useMemo } from 'react';
import { isDefined } from '@togglecorp/fujs';
import { MapLayer } from '@togglecorp/re-map';
import {
    type FillLayer,
    type SymbolLayer,
} from 'mapbox-gl';

import {
    COLOR_ACTIVE_REGION,
    COLOR_LIGHT_GREY,
} from '#utils/constants';
import {
    getCountryAdminOneBoundaryLayerOptions,
    type MapLayerOptions,
} from '#utils/map';

const hiddenFillLayerOptions: MapLayerOptions<FillLayer> = {
    type: 'fill',
    layout: {
        visibility: 'none',
    },
};

interface Props {
    activeCountryIso3: string | undefined | null;
}

function ActiveCountryBaseMapLayer(props: Props) {
    const { activeCountryIso3 } = props;

    const adminZeroHighlightLayerOptions = useMemo<MapLayerOptions<FillLayer>>(
        () => ({
            type: 'fill',
            layout: { visibility: 'visible' },
            paint: {
                'fill-color': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    2,
                    [
                        'match',
                        ['get', 'iso3'],
                        activeCountryIso3,
                        COLOR_ACTIVE_REGION,
                        COLOR_LIGHT_GREY,
                    ],
                    10,
                    COLOR_LIGHT_GREY,
                ],
            },
        }),
        [activeCountryIso3],
    );

    // NOTE: other countries show no districts
    const adminOneBoundaryLayerOptions = useMemo(
        () => getCountryAdminOneBoundaryLayerOptions(
            isDefined(activeCountryIso3) ? [activeCountryIso3] : [],
        ),
        [activeCountryIso3],
    );

    const adminOneLabelLayerOptions = useMemo<MapLayerOptions<SymbolLayer>>(
        () => ({
            type: 'symbol',
            layout: {
                visibility: 'visible',
                'text-size': 12,
            },
            paint: {
                'text-opacity': [
                    'match',
                    ['get', 'country_iso3'],
                    activeCountryIso3,
                    1.0,
                    0,
                ],
            },
        }),
        [activeCountryIso3],
    );

    return (
        <>
            <MapLayer
                layerKey="admin-0"
                layerOptions={adminZeroHighlightLayerOptions}
            />
            <MapLayer
                layerKey="admin-0-highlight"
                layerOptions={hiddenFillLayerOptions}
            />
            <MapLayer
                layerKey="admin-1-boundary"
                layerOptions={adminOneBoundaryLayerOptions}
            />
            <MapLayer
                layerKey="admin-1-label"
                layerOptions={adminOneLabelLayerOptions}
            />
            <MapLayer
                layerKey="admin-1-label-selected"
                layerOptions={adminOneLabelLayerOptions}
            />
        </>
    );
}

export default ActiveCountryBaseMapLayer;
