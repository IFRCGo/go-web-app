import Papa from 'papaparse';

import useFileContent from './useFileContent';

type CsvRow = Record<string, string>;

function fetchCsv(url: string) {
    return new Promise<CsvRow[]>((resolve, reject) => {
        Papa.parse<CsvRow>(url, {
            download: true,
            header: true,
            skipEmptyLines: true,
            complete: (results) => resolve(results.data),
            error: reject,
        });
    });
}

function useCsvRows(url: string | undefined) {
    const {
        content,
        pending,
        errored,
    } = useFileContent(url, fetchCsv);

    return {
        rows: content,
        pending,
        errored,
    };
}

export default useCsvRows;
