export type Immunization = {
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    immunization: string,
    cvxCode: string,
    cvxDescription: string,
    administrationDateTime: string,
    amountAdministered: number,
    unitAdministered: string,
    encounterId: string,
    consentStatus: string,
    id?: string,
    manufacturerName?: string,
    notes?: string
    patientId?: string,
    administeredBy?: string,
    routeOfAdministration?: string,
    given?: boolean,
    locationGiven?: string,
    substanceExpirationDate?: Date,
    lotNumber?: string,
    consentConfirmedBy?: string,
    consentConfirmedDate?: Date,
    educationProvided?: boolean,
    educationProvidedBy?: string,
    educationProvidedDate?: Date,
    induration?: number,
    trackResults?: boolean,
    resultsPending?: boolean,
    results?: string,
    multiStep?: boolean,
    step?: number,
    nextStepRequired?: boolean,
    recordedBy?: string,
    recordedDate?: Date,
    revisedBy?: string,
    revisedDate?: Date,
    hgResourceId?: string
}

export const getImmunizationKey = (immunization: Immunization): string => {
    return `${immunization.dataSource}${immunization.dataSourceId}${immunization.dataSourceOrgId}${immunization.immunization}
           ${immunization.cvxCode}${immunization.cvxDescription}${immunization.amountAdministered}${immunization.unitAdministered}`;
}
