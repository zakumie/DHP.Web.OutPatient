export type Medication = {
    encounterId: string;
    dataSource: string;
    patientId: string;
    dataSourceId: string;
    dataSourceOrgId: string;
    medicationName: string;
    medicationClass: string;
    dose: string;
    doseUom: string;
    route: string;
    frequency: string;
    directions: string;
    scheduleId: string;
    scheduleType: string;
    id: string;
    scheduleTemplate: string;
    status: string;
    startDate: Date;
    endDate: Date;
    prescribedBy: string;
    medicationClassRefId: number;
    type?: number;
    revisedBy?: string,
    pnId?: number,
    ddId?: number,
    rxNormId?: number,
    hgResourceId?: string
}

export const getMedicationKey = (medication: Medication): string => {
    return `${medication.dataSource}${medication.dataSourceId}${medication.dataSourceOrgId}${medication.medicationName} 
           ${medication.medicationClass}${medication.medicationClassRefId}${medication.dose}${medication.doseUom}
           ${medication.frequency}${medication.directions}${medication.startDate}${medication.prescribedBy}`;
}