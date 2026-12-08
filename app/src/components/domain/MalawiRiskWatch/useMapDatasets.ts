import { useMemo } from 'react';
import {
    isDefined,
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import { useQuery } from 'urql';

import { type DocumentType } from '#generated/gql';
import { MAX_PAGE_LIMIT } from '#utils/constants';

import { type MetricFormat } from './constants';
import MAP_DATASETS_QUERY from './queries';

type MapDatasetsResult = DocumentType<typeof MAP_DATASETS_QUERY>;
export type MapDataset = MapDatasetsResult['datasets']['results'][number];
type DatasetMetric = MapDataset['metrics'][number];
export type DatasetGrid = MapDataset['grids'][number];

const METRIC_FORMATS: Record<DatasetMetric['valueType'], MetricFormat> = {
    COUNT: 'number',
    PERCENT: 'percent',
    INDEX: 'index',
};

// One column of a district table, shown as district shading or bubbles
interface DistrictMetric {
    key: string;
    label: string;
    format: MetricFormat;
    column: string;
    joinColumn: string;
    fileUrl: string;
    datasetTitle: string;
    dataUpdatedAt: string;
}

// A dataset of point data averaged into one or more grids of cells
export interface GridDataset {
    key: string;
    title: string;
    valueLabel: string;
    valueColumn: string;
    format: MetricFormat;
    countLabel: string;
    dataUpdatedAt: string;
    grids: DatasetGrid[];
}

const EMPTY_DATASETS: MapDataset[] = [];

// Keeps the cell shape and size when switching datasets, if the new one has them
export function getMatchingGrid(dataset: GridDataset, previous: DatasetGrid | undefined) {
    return dataset.grids.find(
        (grid) => grid.shape === previous?.shape && grid.sizeKm === previous.sizeKm,
    ) ?? dataset.grids[0];
}

function getDistrictMetrics(dataset: MapDataset): DistrictMetric[] {
    const fileUrl = dataset.file?.url;
    if (dataset.kind !== 'DISTRICT_TABLE' || isNotDefined(fileUrl)) {
        return [];
    }
    return dataset.metrics.map((metric) => ({
        key: `${dataset.key}__${metric.column}`,
        label: metric.label,
        format: METRIC_FORMATS[metric.valueType],
        column: metric.column,
        joinColumn: dataset.joinColumn,
        fileUrl,
        datasetTitle: dataset.title,
        dataUpdatedAt: dataset.dataUpdatedAt,
    }));
}

function getGridDataset(dataset: MapDataset): GridDataset | undefined {
    // NOTE: a cell holds one averaged value, so a grid dataset has exactly one metric
    const metric = dataset.metrics[0];
    if (dataset.kind !== 'GRID_CELLS' || isNotDefined(metric) || dataset.grids.length === 0) {
        return undefined;
    }
    return {
        key: dataset.key,
        title: dataset.title,
        valueLabel: metric.label,
        valueColumn: metric.column,
        format: METRIC_FORMATS[metric.valueType],
        countLabel: dataset.countLabel,
        dataUpdatedAt: dataset.dataUpdatedAt,
        grids: dataset.grids,
    };
}

// Buckets the datasets by how the map can show them; files are fetched only once shown
function useMapDatasets() {
    const [result] = useQuery({
        query: MAP_DATASETS_QUERY,
        variables: { limit: MAX_PAGE_LIMIT },
    });
    const datasets = result.data?.datasets.results ?? EMPTY_DATASETS;

    const buckets = useMemo(
        () => {
            const districtMetrics = datasets.flatMap(getDistrictMetrics);
            return {
                datasetByKey: listToMap(datasets, (dataset) => dataset.key),
                districtMetrics,
                districtMetricByKey: listToMap(districtMetrics, (metric) => metric.key),
                gridDatasets: datasets.map(getGridDataset).filter(isDefined),
            };
        },
        [datasets],
    );

    return {
        ...buckets,
        pending: result.fetching,
        errored: isDefined(result.error),
    };
}

export default useMapDatasets;
