import CommonApi from "./CommonApi";
import configData from './endpoints.json'
import { PatientBaseInfo } from "./AdmissionService";
import { PersonDocument } from "./PersonDocumentService";
import { Result, runAsResult, getSuccess, GetErrorsFromException } from "./CommonApi.util";
import config from 'config.json';

export type ConsentStatuses = keyof typeof config.CONSENT_STATUSES;

export type CcmFilterType = "organization"
|"state"
|"region"
|"facility"
;

export type CcmTileType = "Total" | "Complete" | "Unsigned" | "NotScheduled";

export type CcmDashboardFilter = {
    viewType: CcmFilterType;
    viewTypeValue: string;
    filterDate?: Date;
    category: string;
    dischargedDeceasedEnabled: boolean;
}

export type VerificationFilterType = "organization"|"state"|"region"|"facility";

export type VerificationDashboardFilter = {
    filterType: VerificationFilterType,
    userOrgId: string,
    filterValue?: string,
}

export type CCMDashboard = {
    categories: Record<string, number>;
    patients: PatientCCMInfo[];
}

export type ConsentDashboard = {
    verificationCategories: Record<string, number>;
    patientData: PatientConsentInfo[];
}

export interface PersonAdmissionInfo {
        admissionId: string;
    personId: string;
    personFirstName: string;
    personLastName: string;
    organizationId: string;
    organizationName: string;
}

export type PatientConsentRequest = {
    patientId: string;
    organizationId: string;
    providerId: string;
    methodRefId: number;
    consentCategoryRefId: number;
    encounterId?: string;
    status: string;
    documentIds: string[];
    consentDate: Date;
}

export type ConsentStatusRequest = {
    consentIds: string[],
    status: number,
}

type LinkedEncounter = {
    linkedEncounter: string,
    encounterId: string,
    encounterTypeRefId: number
}

export type ConsentHistory = {
    id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    providerId: string;
    providerFirstName: string;
    providerLastName: string;
    organizationId: string;
    organizationName: string;
    consentStatusRefId: number;
    consentStatusName: string;
    consentTypeRefId: number;
    consentTypeName: string;
    consentMethodRefId: number;
    consentMethodName: string;
    consentDate: Date;
    status: string;
    createdBy: string;
    linkedEncounter: LinkedEncounter | null;
}

export type PatientConsentInfo = {
    patientid: string;
    patientFirstName: string;
    patientLastName: string;
    patientDob: Date;

    notContractedPatient: boolean;

    insuranceName?: string;
    insurancePolicyNumber?: string;
    insuranceFacilityName?: string;

    organizationId: string;
    organizationName: string;

    consentId: string;
    consentStatusRefId: number;
    consentStatusName: string;
    consentCategoryRefId: number;
    consentCategoryName: string;
    consentMethodRefId: number;
    consentMethodName: string;

    createdDate: Date;

    patientNum: number;
    insuranceNum: number;

    providerId: string;
    providerFirstName: string;
    providerLastName: string;

    encounterId?: string;
    encounterTypeRefId?: string;
    encounterType?: string;
    encounterStatusRefId?: string;
    encounterStatus?: string;
    encounterSigned?: boolean;
    encounterDos?: string;
    lastVerified?: Date;
}

export type PatientCCMInfo = PatientBaseInfo & {
    patientFirstName: string;
    patientLastName: string;

    consentStatus: string;
    consentStatusRefId: number;

    facilityId: string;
    facilityName: string;

    visits: Record<number, any>;
    consents: Record<number, boolean>;
    timeSpent: number;

    providerId: string;
    providerFirstName: string;
    providerLastName: string;

    encounterId: string;
    encounterTypeRefId: string;
    encounterType: string;
    encounterStatusRefId?: string;
    encounterSigned: boolean;
    encounterDos: Date;

    notContractedPatient: boolean;
}

export type ConsentDocument = {
    id: string;
    consentId: string;
    documentId: string;
    documentName: string;
}

export default class ConsentService extends CommonApi {
    CCMPatientData = async (filter: CcmDashboardFilter): Promise<Result<CCMDashboard>> => await runAsResult(this.get(configData.CCM_DASHBOARD, filter));
    ConsentPatientData = async (filter: VerificationDashboardFilter): Promise<Result<ConsentDashboard>> => await runAsResult(this.get(configData.CONSENT_DASHBOARD, filter));
    CreatePatientConsent = async (patientConsent: PatientConsentRequest): Promise<Result<string>> => await runAsResult(this.post(configData.POST_PATIENT_CONSENT, patientConsent));
    LoadConsentHistory = async (patientId: string): Promise<Result<ConsentHistory[]>> => await runAsResult(this.get(`${configData.GET_CONSENT_HISTORY}/${patientId}`));
    DeleteConsent = async (id: string): Promise<Result<void>> => await runAsResult(this.delete(`${configData.DELETE_CONSENT}/${id}`));
    GetConsentDocuments = async (consentId: string): Promise<Result<PersonDocument[]>> => await runAsResult(this.get(`${configData.GET_CONSENT_DOCUMENTS}/${consentId}/documents`));    
    SetConsentStatus = async (consentIds: string[], status: ConsentStatuses): Promise<void> => {
        const request = {
            consentIds,
            status: config.CONSENT_STATUSES[status],
        } as ConsentStatusRequest;

        return await this.post(`${configData.POST_CONSENT_STATUS}`, request)
            .then(response => {
                return getSuccess(response.data);
            })
            .catch((error: any) => {
                return GetErrorsFromException(error);
            });
    }
}
