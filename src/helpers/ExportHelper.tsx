import saveAs from 'file-saver';
import moment from 'moment';
export interface ExportOptions {
    dateFormat?: string;
    dateColumns?: string[];
}

export function exportCsvFile(fileName: string, data: any[], columns: string[], header: string[], options?: ExportOptions) {
    const csvRows: string[] = [];
    const csvHeader = header.join(',') + '\n';
    // Add data rows
    data.forEach((item) => {
        const row = columns.map((col) => {
            const value = item[col];
            if ((options?.dateColumns ?? []).includes(col) && value) {
                return moment.utc(item[col]).local().format(options?.dateFormat || 'YYYY-MM-DD');
            } else {
                return item[col];
            }
        }).join(',');
        csvRows.push(row);
    });
    
    const csvContent = csvHeader + csvRows.join("\n");
    
    // Convert the CSV string to a Blob
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, fileName);
}