import useFileContent from './useFileContent';

// One file per grid; each cell carries the dataset's metric columns and the point count
export type GridCell = GeoJSON.Feature<GeoJSON.Polygon, Record<string, number | undefined>>;
type GridCells = GeoJSON.FeatureCollection<GridCell['geometry'], GridCell['properties']>;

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
