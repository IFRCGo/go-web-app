import { Workbook } from 'exceljs';
import Papa from 'papaparse';
import {
    describe,
    expect,
    test,
} from 'vitest';

import { getAppealExportBlob } from './export';

const rows = [
    ['name', 'aid', 'amount_requested', 'amount_funded', 'code'],
    ['Example, A', '91234567890123456701', '1250.50', '-25', '0012'],
    ['=1+1', '91234567890123456702', '0', '', 'EXAMPLE-B'],
    ['Two lines\nsecond line', '00000123456789012345', '12345678901234567890', 'not reported', '四'],
];

describe('All Appeals export', () => {
    test('the legacy CSV keeps the same bytes, headers, quoting and MIME type', async () => {
        const csv = await getAppealExportBlob(rows, 'csv');
        expect(csv.type).toBe('text/csv');
        expect(await csv.text()).toBe(Papa.unparse(rows));
        expect(Papa.parse(await csv.text()).data).toEqual(rows);
    });

    test('the workbook stores the exact identifiers as text, without using formulas', async () => {
        const file = await getAppealExportBlob(rows, 'xlsx');
        expect(file.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        const saved = new Workbook();
        await saved.xlsx.load(await file.arrayBuffer());
        const sheet = saved.worksheets[0];
        expect(rows[0].map((_, i) => sheet.getCell(1, i + 1).value)).toEqual(rows[0]);
        const ids = [2, 3, 4].map((n) => sheet.getCell(n, 2).value);
        expect(ids).toEqual(rows.slice(1).map((row) => row[1]));
        expect(sheet.getCell('B2').numFmt).toBe('@');
        expect(sheet.getCell('A3').value).toBe('=1+1');
        expect(sheet.getCell('A3').formula).toBeUndefined();
        expect(sheet.getCell('A4').value).toBe('Two lines\nsecond line');
        expect(sheet.getCell('E2').value).toBe('0012');
        expect(sheet.getCell('E4').value).toBe('四');
        expect(sheet.getCell('C2').value).toBe(1250.5);
        expect(sheet.getCell('D2').value).toBe(-25);
        expect(sheet.getCell('C3').value).toBe(0);
        expect(sheet.getCell('C4').value).toBe('12345678901234567890');
        expect(sheet.getCell('D4').value).toBe('not reported');
    });

    test('incomplete headers do not misidentify another column as an ID or amount', async () => {
        const file = await getAppealExportBlob([['code'], ['00012']], 'xlsx');
        const saved = new Workbook();
        await saved.xlsx.load(await file.arrayBuffer());
        expect(saved.worksheets[0].getCell('A2').value).toBe('00012');
    });
});
