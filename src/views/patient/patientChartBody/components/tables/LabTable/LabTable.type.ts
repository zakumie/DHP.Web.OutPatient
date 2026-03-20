export interface LabTableData {
    panelName: string;
    flag: Record<string, number>;
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    resultStatus: Record<string, string>,
    observationId: Record<string, string>,
    codeDescription: Record<string, string>,
    comment: Record<string, string>,
    code: Record<string, string>,
    codeSystem: Record<string, string>,
    columns: string[];
    rows: string[];
    units: Record<string, string>;
    range: Record<string, string>;
    values: Record<string, string>;
    report_name: Record<string, string>;
    reporting_laboratory: Record<string, string>;
    performing_laboratory: Record<string, string>;
    report_status: Record<string, string>;
    category: Record<string, string>;
    effective_date: Record<string, string>;
    issued_date: Record<string, string>;
    ordering_protictioner: Record<string, string>;
    units_value: Record<string, string>;
    range_value: Record<string, string>;
    abnormalFlag: Record<string, null | 0 | 1>;
}

export interface LabTableDataProps {
    tableData: LabTableData;
    dateFormat: string;
    handleRowSelect: (panelName: string, row: string) => void;
    handleColumnSelect: (panelName: string, column: string) => void;
    handleCellSelect: (panelName: string, row: string, column: string) => void;
    isCellSelected: (panelName: string, row: string, column: string) => boolean;
    handleTestNameSelect: (panelName: string, row: string) => void;
}