import useFileContent from './useFileContent';

// NOTE: each cell carries the dataset's metric columns and the count of points it averages
export type GridCell = GeoJSON.Feature<GeoJSON.Polygon, Record<string, number | undefined>>;
type GridCells = GeoJSON.FeatureCollection<GridCell['geometry'], GridCell['properties']>;

// FIXME: useExternalRequest keeps no cache across hooks, and the map and legend both read this file
async function fetchGridCells(url: string) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Could not fetch ${url}: ${response.status}`);
    }
    return response.json() as Promise<GridCells>;
}

function useGridCells(url: string | undefined) {
    const {
        content,
        pending,
        errored,
    } = useFileContent(url, fetchGridCells);

    return {
        cells: content,
        pending,
        errored,
    };
}

export default useGridCells;
