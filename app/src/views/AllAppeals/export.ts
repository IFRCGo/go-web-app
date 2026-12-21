import Papa from 'papaparse';

export type AppealExportFormat = 'csv' | 'xlsx';

const amountColumns = ['amount_requested', 'amount_funded'];

export async function getAppealExportBlob(
    data: string[][],
    format: AppealExportFormat,
): Promise<Blob> {
    if (format === 'csv') {
        return new Blob([Papa.unparse(data)], { type: 'text/csv' });
    }

    const { default: ExcelJS } = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Appeals');
    const [headers = [], ...rows] = data;
    sheet.addRow(headers);
    rows.forEach((row) => {
        sheet.addRow(row.map((value, index) => {
            // NOTE: Excel rounds numbers past 15 digits. Identifiers must stay text.
            if (
                amountColumns.includes(headers[index])
                && /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)
                && value.replace(/\D/g, '').length <= 15
            ) {
                return Number(value);
            }
            return value;
        }));
    });

    const aidIndex = headers.indexOf('aid');
    if (aidIndex !== -1) {
        const column = sheet.getColumn(aidIndex + 1);
        column.numFmt = '@';
        column.width = 24;
    }
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: 'frozen', ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();
    return new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
}
