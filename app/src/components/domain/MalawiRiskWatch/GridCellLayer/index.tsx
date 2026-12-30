import { useState } from 'react';
import {
    ListView,
    TextOutput,
} from '@ifrc-go/ui';
import { isDefined } from '@togglecorp/fujs';
import {
    MapLayer,
    MapSource,
} from '@togglecorp/re-map';
import type {
    FillLayer,
    LineLayer,
} from 'mapbox-gl';

import MapPopup from '#components/MapPopup';
import { COLOR_WHITE } from '#utils/constants';
import { type MapLayerOptions } from '#utils/map';

import { BASEMAP_ADMIN_1_BOUNDARY_LAYER } from '../constants';
import { type GridDataset } from '../useMapDatasets';

export interface GridCellProperties {
    color: string;
    value: number;
    count: number | undefined;
}

const sourceOptions: mapboxgl.GeoJSONSourceSpecification = {
    type: 'geojson',
};

const fillLayerOptions: MapLayerOptions<FillLayer> = {
    type: 'fill',
    paint: {
        'fill-color': ['get', 'color'],
        'fill-opacity': 0.8,
    },
};

// NOTE: thin light edges keep neighbouring cells of the same class apart
const outlineLayerOptions: MapLayerOptions<LineLayer> = {
    type: 'line',
    paint: {
        'line-color': COLOR_WHITE,
        'line-width': 0.5,
        'line-opacity': 0.6,
    },
};

type GridCells = GeoJSON.FeatureCollection<GeoJSON.Polygon, GridCellProperties>;

interface ClickedCell {
    cells: GridCells;
    properties: GridCellProperties;
    coordinates: [number, number];
}

interface Props {
    dataset: GridDataset | undefined;
    cells: GridCells;
}

function GridCellLayer(props: Props) {
    const {
        dataset,
        cells,
    } = props;

    const [clickedCell, setClickedCell] = useState<ClickedCell | undefined>();
    // NOTE: a click on cells that are no longer shown (another grid, or the layer off) is stale
    const activeCell = clickedCell?.cells === cells ? clickedCell : undefined;

    const handleClick = (feature: mapboxgl.MapboxGeoJSONFeature, lngLat: mapboxgl.LngLat) => {
        setClickedCell({
            cells,
            properties: feature.properties as GridCellProperties,
            coordinates: [lngLat.lng, lngLat.lat],
        });
        return true;
    };

    return (
        <>
            <MapSource
                sourceKey="malawi-grid-cells"
                sourceOptions={sourceOptions}
                geoJson={cells}
            >
                <MapLayer
                    layerKey="grid-cell-fill"
                    layerOptions={fillLayerOptions}
                    beneath={BASEMAP_ADMIN_1_BOUNDARY_LAYER}
                    onClick={handleClick}
                />
                <MapLayer
                    layerKey="grid-cell-outline"
                    layerOptions={outlineLayerOptions}
                    beneath={BASEMAP_ADMIN_1_BOUNDARY_LAYER}
                />
            </MapSource>
            {isDefined(dataset) && isDefined(activeCell) && (
                <MapPopup
                    coordinates={activeCell.coordinates}
                    onCloseButtonClick={() => setClickedCell(undefined)}
                    heading={dataset.title}
                    headingLevel={5}
                >
                    <ListView
                        layout="block"
                        spacing="xs"
                    >
                        <TextOutput
                            label={dataset.valueLabel}
                            value={activeCell.properties.value}
                            valueType="number"
                            maximumFractionDigits={dataset.format === 'index' ? 2 : 1}
                            suffix={dataset.format === 'percent' ? '%' : undefined}
                            strongValue
                        />
                        <TextOutput
                            label={dataset.countLabel}
                            value={activeCell.properties.count}
                            valueType="number"
                            strongValue
                        />
                    </ListView>
                </MapPopup>
            )}
        </>
    );
}

export default GridCellLayer;
