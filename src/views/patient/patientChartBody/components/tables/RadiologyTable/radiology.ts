export interface Radiology {
    id?: string,
    encounterId: string,
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    reportId: string,
    reportName: string,
    reportingLaboratory: string,
    performingLaboratory: string,
    reportFile: boolean,
    reportStatus: string,
    effectiveDateTime: Date,
    issuedDateTime: Date
    orderingPractitionerId: number,
    orderingPractitionerFristName: string,
    orderingPractitionerLastName: string,
    orderingPractitionerMiddleName: string,
    orderingPractitionerNPI: string,
    resultStatus: string,
    procedureName: string,
    code: string,
    codeSystem: string,
    codeDescription: string,
    comment: string,
    patientId?: string
}

export const getRadiologyKey = (item: Radiology) => {
    return `${item.dataSource}${item.dataSourceId}${item.dataSourceOrgId}${item.reportId}${item.reportName}${item.reportStatus}${item.reportingLaboratory}${item.performingLaboratory}
            ${item.reportFile}${item.effectiveDateTime}${item.issuedDateTime}${item.orderingPractitionerId}${item.orderingPractitionerFristName}${item.orderingPractitionerMiddleName}
            ${item.orderingPractitionerLastName}${item.orderingPractitionerNPI}${item.resultStatus}${item.procedureName}${item.code}${item.codeSystem}${item.codeDescription}
            ${item.comment}`
}