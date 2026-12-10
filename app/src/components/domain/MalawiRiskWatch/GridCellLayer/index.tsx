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

import {
    BASEMAP_ADMIN_1_BOUNDARY_LAYER,
    type MetricFormat,
} from '../constants';

export interface GridCellProperties {
    color: string;
    value: number;
    count: number | undefined;
}

const sourceOptions: mapboxgl.GeoJSONSourceRaw = {
    type: 'geojson',
};

const fillLayerOptions: Omit<FillLayer, 'id'> = {
    type: 'fill',
    paint: {
        'fill-color': ['get', 'color'],
        'fill-opacity': 0.8,
    },
};

// Thin light edges keep neighbouring cells of the same class apart
const outlineLayerOptions: Omit<LineLayer, 'id'> = {
    type: 'line',
    paint: {
        'line-color': COLOR_WHITE,
        'line-width': 0.5,
        'line-opacity': 0.6,
    },
};

interface ClickedCell {
    properties: GridCellProperties;
    coordinates: [number, number];
}

interface Props {
    title: string;
    valueLabel: string;
    valueFormat: MetricFormat;
    countLabel: string;
    cells: GeoJSON.FeatureCollection<GeoJSON.Polygon, GridCellProperties>;
}

function GridCellLayer(props: Props) {
    const {
        title,
        valueLabel,
        valueFormat,
        countLabel,
        cells,
    } = props;

    const [clickedCell, setClickedCell] = useState<ClickedCell | undefined>();

    const handleClick = (feature: mapboxgl.MapboxGeoJSONFeature, lngLat: mapboxgl.LngLat) => {
        setClickedCell({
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
                    hoverable
                />
                <MapLayer
                    layerKey="grid-cell-outline"
                    layerOptions={outlineLayerOptions}
                    beneath={BASEMAP_ADMIN_1_BOUNDARY_LAYER}
                />
            </MapSource>
            {isDefined(clickedCell) && (
                <MapPopup
                    coordinates={clickedCell.coordinates}
                    onCloseButtonClick={() => setClickedCell(undefined)}
                    heading={title}
                    headingLevel={5}
                >
                    <ListView
                        layout="block"
                        spacing="xs"
                    >
                        <TextOutput
                            label={valueLabel}
                            value={clickedCell.properties.value}
                            valueType="number"
                            maximumFractionDigits={valueFormat === 'index' ? 2 : 1}
                            suffix={valueFormat === 'percent' ? '%' : undefined}
                            strongValue
                        />
                        <TextOutput
                            label={countLabel}
                            value={clickedCell.properties.count}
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
