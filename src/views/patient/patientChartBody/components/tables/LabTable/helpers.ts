import { PatientLabResult, PatientLabResultDetail } from "services/PatientLabResultService";
import { LabTableData } from "./LabTable.type";

export const buildLabsTypesAndTable = (patientLabResults:PatientLabResult[]):{
    patientLabTypes: string[], 
    patientLabTable: Record<string, LabTableData>
} => {
    let patientLabTypes: string[] = [];
    patientLabResults.forEach((element) => {
        element.patientLabResultDetailResponses.forEach((detail:PatientLabResultDetail) => {
            if (!patientLabTypes.includes(detail.panelName) && detail.panelName && detail.panelName.trim().length > 0) {
                patientLabTypes.push(detail.panelName);
            }
        })
    });

    patientLabTypes = patientLabTypes.sort((a, b) => a < b ? -1  : 1)
    
    let patientLabTable = {} as Record<string, LabTableData>;
    
    patientLabTypes.forEach((labType) => {
        patientLabTable[labType] = {
            panelName: labType,
            flag: {} as Record<string, number>,
            dataSource: "",
            dataSourceId: 0,
            dataSourceOrgId: "",
            resultStatus: {} as Record<string, string>,
            observationId: {} as Record<string, string>,
            codeDescription: {} as Record<string, string>,
            comment: {} as Record<string, string>,
            code: {} as Record<string, string>,
            codeSystem: {} as Record<string, string>,
            columns: [] as string[],
            rows: [] as string[],
            units: {} as Record<string, string>,
            range: {} as Record<string, string>,
            values: {} as Record<string, string>,
            report_name: {} as Record<string, string>,
            reporting_laboratory: {} as Record<string, string>,
            performing_laboratory: {} as Record<string, string>,
            report_status: {} as Record<string, string>,
            category: {} as Record<string, string>,
            effective_date: {} as Record<string, string>,
            issued_date: {} as Record<string, string>,
            ordering_protictioner: {} as Record<string, string>,
            units_value: {} as Record<string, string>,
            range_value: {} as Record<string, string>,
            abnormalFlag: {} as Record<string, null | 0 | 1>
        }
    });

    patientLabResults.forEach((element) => {                
        element.patientLabResultDetailResponses
            .filter((detail:PatientLabResultDetail) => detail?.panelName?.trim()?.length > 0)
            .forEach((detail:PatientLabResultDetail) => {
                if(!patientLabTable[detail.panelName].columns.includes(detail.issuedDateTime)) {
                    patientLabTable[detail.panelName].columns.push(detail.issuedDateTime);
                    patientLabTable[detail.panelName].flag[detail.issuedDateTime] = element.flag;
                    patientLabTable[detail.panelName].report_name[detail.issuedDateTime] = element.reportName;
                    patientLabTable[detail.panelName].reporting_laboratory[detail.issuedDateTime] = element.reportingLaboratory;
                    patientLabTable[detail.panelName].performing_laboratory[detail.issuedDateTime] = element.performingLaboratory;
                    patientLabTable[detail.panelName].report_status[detail.issuedDateTime] = element.reportStatus;
                    patientLabTable[detail.panelName].category[detail.issuedDateTime] = element.category;
                    patientLabTable[detail.panelName].effective_date[detail.issuedDateTime] = detail.effectiveDateTime;
                    patientLabTable[detail.panelName].issued_date[detail.issuedDateTime] = detail.issuedDateTime;
                    patientLabTable[detail.panelName].ordering_protictioner[detail.issuedDateTime] = `${element.orderingPractitionerLastName}, ${element.orderingPractitionerFristName}`;
                }
                // observationName is used for key of row
                if(!patientLabTable[detail.panelName].rows.includes(detail.observationName)) {
                    patientLabTable[detail.panelName].rows.push(detail.observationName)
                    patientLabTable[detail.panelName].units[detail.observationName] = detail.resultUnit;
                    patientLabTable[detail.panelName].range[detail.observationName] = detail.referenceRange;
                }
                patientLabTable[detail.panelName].dataSource = element.dataSource;
                patientLabTable[detail.panelName].dataSourceId = element.dataSourceId;
                patientLabTable[detail.panelName].dataSourceOrgId = element.dataSourceOrgId;
                // combine key of rows and coumns for key of each value
                patientLabTable[detail.panelName].resultStatus[`${detail.observationName}${detail.issuedDateTime}`] = detail.resultStatus;
                patientLabTable[detail.panelName].observationId[`${detail.observationName}${detail.issuedDateTime}`] = detail.observationId;
                patientLabTable[detail.panelName].codeDescription[`${detail.observationName}${detail.issuedDateTime}`] = detail.codeDescription;
                patientLabTable[detail.panelName].comment[`${detail.observationName}${detail.issuedDateTime}`] = detail.comment;
                patientLabTable[detail.panelName].code[`${detail.observationName}${detail.issuedDateTime}`] = detail.code;
                patientLabTable[detail.panelName].codeSystem[`${detail.observationName}${detail.issuedDateTime}`] = detail.codeSystem;
                patientLabTable[detail.panelName].values[`${detail.observationName}${detail.issuedDateTime}`] = detail.resultValue;
                patientLabTable[detail.panelName].abnormalFlag[`${detail.observationName}${detail.issuedDateTime}`] = detail.abnormalFlag;
                patientLabTable[detail.panelName].units_value[`${detail.observationName}${detail.issuedDateTime}`] = detail.resultUnit;
                patientLabTable[detail.panelName].range_value[`${detail.observationName}${detail.issuedDateTime}`] = detail.referenceRange;
            }
        )
    });

    patientLabTypes.forEach((labType) => {
        patientLabTable[labType].rows = patientLabTable[labType].rows.sort((a, b) => a < b ? -1 : 1);
        patientLabTable[labType].columns = patientLabTable[labType].columns.sort((a, b) => a < b ? 1 : -1);
    });

    patientLabTypes.sort((a, b) => patientLabTable[a].columns[0] < patientLabTable[b].columns[0] ? 1 : -1);

    return {patientLabTypes, patientLabTable}
}