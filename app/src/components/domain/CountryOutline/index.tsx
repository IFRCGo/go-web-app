import {
    MapLayer,
    MapSource,
} from '@togglecorp/re-map';
import { type LineLayer } from 'mapbox-gl';

import { COLOR_PRIMARY_BLUE } from '#utils/constants';
import { getCountryTileset } from '#utils/map';

const countryTileset = getCountryTileset();
const countriesSourceOptions = {
    type: 'vector',
    url: countryTileset.url,
} as const;

interface Props {
    countryIso3List: string[];
}

/**
 * A blue outline around the countries a map is about. The base style's country
 * borders carry no country, so the outline is drawn over them; place it before
 * the map's points, so they stay on top
 */
function CountryOutline(props: Props) {
    const { countryIso3List } = props;

    if (countryIso3List.length === 0) {
        return null;
    }

    const outlineLayerOptions: Omit<LineLayer, 'id'> = {
        type: 'line',
        'source-layer': countryTileset.sourceLayer,
        filter: ['in', ['get', 'iso3'], ['literal', countryIso3List]],
        paint: {
            'line-color': COLOR_PRIMARY_BLUE,
            'line-width': 1,
        },
    };

    return (
        <MapSource
            sourceKey="country-outline"
            sourceOptions={countriesSourceOptions}
        >
            <MapLayer
                layerKey="country-outline"
                layerOptions={outlineLayerOptions}
            />
        </MapSource>
    );
}

export default CountryOutline;
