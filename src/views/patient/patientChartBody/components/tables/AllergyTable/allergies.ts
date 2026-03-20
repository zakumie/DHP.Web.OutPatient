export type Allergy = {
    id?: string;
    encounterId: string;
    dataSource: string;
    dataSourceId: string;
    dataSourceOrgId: string;
    allergen: string;
    allergyType: string;
    category: string;
    severity: string;
    status: string;
    onsetDate: Date;
    resolvedDate: Date | null;
    reactionType: string;
    patientId?: string;
    reactionSubType?: string;
    reactionNote?: string;
    recordedBy?: string;
    recordedDate?: Date;
    revisedBy?: string;
    revisedDate?: Date;
    hgResourceId?: string;
}

export const getAllergyKey = (allergy: Allergy): string => {
    return `${allergy.dataSource}${allergy.dataSourceId}${allergy.dataSourceOrgId}${allergy.allergen}${allergy.allergyType} 
           ${allergy.category}${allergy.severity}${allergy.status}${allergy.onsetDate}${allergy.resolvedDate}${allergy.reactionType}`;
}