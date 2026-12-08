import {
    useContext,
    useMemo,
} from 'react';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import {
    FORECAST_METRIC_KEY,
    LAYER_COLOR_RAMPS,
} from './constants';
import MalawiLayersContext, { type LayerSelection } from './context';
import { type GridCellProperties } from './GridCellLayer';
import useCsvRows from './useCsvRows';
import useGridCells, { type GridCell } from './useGridCells';
import useMapDatasets, { type GridDataset } from './useMapDatasets';
import {
    getBinColor,
    getValueBins,
    parseNumber,
} from './utils';

// Metric the active source (JBA or ARC) exposes to the map layers
export interface SourceMetric {
    label: string;
    valueByPcode: Record<string, number>;
    // Across every forecast day so classes stay stable when the day changes
    allValues: number[];
    loadedAt?: string;
}

// Cloud Optimized GeoTIFF the active source exposes; no url when the day has none
export interface SourceRaster {
    key: string;
    label: string;
    url: string | undefined;
    loadedAt?: string;
}

const EMPTY_VALUES: Record<string, number> = {};

function getCellValue(cell: GridCell, dataset: GridDataset | undefined) {
    return isDefined(dataset) ? cell.properties[dataset.valueColumn] : undefined;
}
const EMPTY_LIST: number[] = [];

function useLayerMetric(
    selection: LayerSelection | undefined,
    sourceMetric: SourceMetric | undefined,
) {
    const {
        districtMetricByKey,
        pending: datasetsPending,
        errored: datasetsErrored,
    } = useMapDatasets();

    const isForecast = selection?.key === FORECAST_METRIC_KEY;
    const districtMetric = isDefined(selection) && !isForecast
        ? districtMetricByKey[selection.key]
        : undefined;
    const {
        rows,
        pending: rowsPending,
        errored: rowsErrored,
    } = useCsvRows(districtMetric?.fileUrl);

    const districtValueByPcode = useMemo(
        () => {
            if (isNotDefined(districtMetric) || isNotDefined(rows)) {
                return undefined;
            }
            const values: Record<string, number> = {};
            rows.forEach((row) => {
                const pcode = row[districtMetric.joinColumn];
                const value = parseNumber(row[districtMetric.column]);
                if (isDefined(pcode) && isDefined(value)) {
                    values[pcode] = value;
                }
            });
            return values;
        },
        [rows, districtMetric],
    );

    const valueByPcode = (isForecast ? sourceMetric?.valueByPcode : districtValueByPcode)
        ?? EMPTY_VALUES;
    // Zero impact means nothing to show, while zero in a district table is a real value
    const binValues = useMemo(
        () => {
            if (isForecast) {
                return (sourceMetric?.allValues ?? EMPTY_LIST).filter((value) => value > 0);
            }
            return Object.values(districtValueByPcode ?? EMPTY_VALUES);
        },
        [isForecast, sourceMetric, districtValueByPcode],
    );

    // NOTE: a selection can outlive its dataset when the dataset list is fetched again
    const metricMissing = isDefined(selection)
        && !isForecast
        && !datasetsPending
        && isNotDefined(districtMetric);

    return {
        selection,
        label: isForecast ? sourceMetric?.label : selection?.label,
        format: selection?.format ?? 'number',
        valueByPcode,
        binValues,
        loadedAt: isForecast ? sourceMetric?.loadedAt : districtMetric?.dataUpdatedAt,
        pending: isDefined(selection) && !isForecast && (datasetsPending || rowsPending),
        errored: datasetsErrored || rowsErrored || metricMissing,
    };
}

function useThematicLayers(
    sourceMetric: SourceMetric | undefined,
    rasters?: SourceRaster[],
) {
    const {
        shadeEnabled,
        shadeLayer,
        shadeColor,
        bubbleEnabled,
        bubbleLayer,
        bubbleColor,
        gridEnabled,
        gridDatasetKey,
        gridId,
        gridColor,
        rasterEnabled,
        rasterLayer,
        rasterColor,
        rasterOpacity,
        showLocalUnits,
    } = useContext(MalawiLayersContext);

    const shadeMetric = useLayerMetric(shadeEnabled ? shadeLayer : undefined, sourceMetric);
    const bubbleMetric = useLayerMetric(bubbleEnabled ? bubbleLayer : undefined, sourceMetric);

    const shadeBins = useMemo(
        () => getValueBins(shadeMetric.binValues, LAYER_COLOR_RAMPS[shadeColor]),
        [shadeMetric.binValues, shadeColor],
    );
    const shadeColorByPcode = useMemo(
        () => {
            const colors: Record<string, string> = {};
            Object.entries(shadeMetric.valueByPcode).forEach(([pcode, value]) => {
                const color = getBinColor(value, shadeBins);
                if (isDefined(color)) {
                    colors[pcode] = color;
                }
            });
            return colors;
        },
        [shadeMetric.valueByPcode, shadeBins],
    );

    const {
        gridDatasets,
        pending: datasetsPending,
        errored: datasetsErrored,
    } = useMapDatasets();
    const gridDataset = gridEnabled
        ? gridDatasets.find((dataset) => dataset.key === gridDatasetKey)
        : undefined;
    const grid = gridDataset?.grids.find((item) => item.id === gridId);
    // NOTE: the backend recreates the grids, and their ids, each time it reloads gridded layers
    const gridMissing = gridEnabled && !datasetsPending && isNotDefined(grid);
    const {
        cells: gridCells,
        pending: gridCellsPending,
        errored: gridCellsErrored,
    } = useGridCells(grid?.file.url);

    const gridBins = useMemo(
        () => {
            const values = (gridCells?.features ?? [])
                .map((cell) => getCellValue(cell, gridDataset))
                .filter(isDefined);
            return getValueBins(values, LAYER_COLOR_RAMPS[gridColor]);
        },
        [gridCells, gridDataset, gridColor],
    );
    // NOTE: memoized because the map source re-uploads its data whenever this changes
    const gridFeatures = useMemo(
        (): GeoJSON.FeatureCollection<GeoJSON.Polygon, GridCellProperties> => ({
            type: 'FeatureCollection',
            features: (gridCells?.features ?? []).flatMap((cell) => {
                const value = getCellValue(cell, gridDataset);
                const color = getBinColor(value, gridBins);
                if (isNotDefined(value) || isNotDefined(color)) {
                    return [];
                }
                return [{
                    ...cell,
                    properties: {
                        color,
                        value,
                        count: cell.properties.count,
                    },
                }];
            }),
        }),
        [gridCells, gridDataset, gridBins],
    );

    const bubbleMaxValue = useMemo(
        () => bubbleMetric.binValues.reduce((max, value) => Math.max(max, value), 0),
        [bubbleMetric.binValues],
    );

    const rasterOption = rasterEnabled
        ? rasters?.find((raster) => raster.key === rasterLayer)
        : undefined;

    return {
        raster: {
            option: rasterOption,
            loadedAt: rasterOption?.loadedAt,
            colors: LAYER_COLOR_RAMPS[rasterColor],
            opacity: rasterOpacity,
        },
        shade: {
            selection: shadeMetric.selection,
            label: shadeMetric.label,
            format: shadeMetric.format,
            loadedAt: shadeMetric.loadedAt,
            pending: shadeMetric.pending,
            errored: shadeMetric.errored,
            bins: shadeBins,
            colorByPcode: shadeColorByPcode,
        },
        bubble: {
            selection: bubbleMetric.selection,
            label: bubbleMetric.label,
            format: bubbleMetric.format,
            loadedAt: bubbleMetric.loadedAt,
            pending: bubbleMetric.pending,
            errored: bubbleMetric.errored,
            color: LAYER_COLOR_RAMPS[bubbleColor][3],
            valueByPcode: bubbleMetric.valueByPcode,
            maxValue: bubbleMaxValue,
        },
        grid: {
            dataset: gridDataset,
            grid,
            label: gridDataset?.title,
            format: gridDataset?.format ?? 'number',
            loadedAt: gridDataset?.dataUpdatedAt,
            pending: gridCellsPending,
            errored: gridEnabled && (datasetsErrored || gridCellsErrored || gridMissing),
            bins: gridBins,
            features: gridFeatures,
        },
        showLocalUnits,
    };
}

export default useThematicLayers;
