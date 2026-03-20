import configData from './endpoints.json'
import CommonApi from './CommonApi'
import { GenericResult, GetErrorsInfoFromException, IdentityError } from '../helpers/ErrorsHelper';
import { PersonDedupResult } from "services/PersonService";
import axios, { AxiosResponse, CancelTokenSource } from 'axios';

export type ImportPatientsRequest = {
    file?: File,
}

export interface ImportPatientsFileModel {
    userTimeZone: string,
    blobUrl: string,
    fileName: string,
    period: Date,
    totalCsvRecords: number,
    facilityId: string,
    importPatients: ImportPatientsModel[],
    importedUser?: {
        id: string,
        firstName: string,
        lastName: string,
        middleName: string,
    }
    succeeded?: boolean,
    error?: IdentityError[]
}

export interface ImportPatientsModel {
    id: string,
    patientId: string,
    firstName: string,
    middleInitial: string,
    lastName: string,
    dob: Date,
    gender: string,
    addressType: string,
    address: string,
    city: string,
    state: string,
    zip: string,
    phoneType: string,
    phoneNumber: string,
    preferredCommunication: string,
    // Primary contact
    primaryContactFirstName: string,
    primaryContactLastName: string,
    relationship: string,
    primaryContactPhoneType: string,
    primaryContactPhoneNumber: string,
    ssn: string,
    // Care type
    careType: string,
    admittedDate: Date,
    referringLocation: string,
    // Show after upload
    score: number,
    skipped: boolean,
    // Show after save/select period to view
    action: string,
    importedBy: string,

    period: Date,
    createdDate: Date,
    matchedPatients: PersonDedupResult[],
    payerInfos?: PayerInfoModel[],
    isSubRow?: boolean
}

export type ImportPatientsPeriodModel = {
    id: string,
    period: Date,
    physicianGroupId: string,
    facilityId: string,
    importedUser: string,
    createdDate: Date,
    isClicked?: boolean,
}

export type MatchedPatientModel = {
    patient: {
        id: string,
        patientmrn: number,
        firstName: string,
        lastName: string,
        middlename: string,
        dob: Date,
        admingetder: string,
        organizationpair: {
            key: string,
            value: string
        }
    }
    admissionDate: Date,
    phone: string,
    zipcode: string,
    email: string,
    score: DoubleRange
}

export type PayerInfoModel = {
    insuranceTypeRefId: number,
    insuranceType: string,
    payerType: string,
    insuranceName: string,
    groupNumber: string,
    policyNumber: string,
    effectiveDate: Date,
    claimsProcessingAddress: string,
    payerCity: string,
    payerState: string,
    payerZip: string,
}

export type ContactInfoModel = {
    primaryContactFirstName: string,
    primaryContactLastName: string,
    relationship: string,
    primaryContactPhoneType: string,
    primaryContactPhoneNumber: string,
}

export enum ImportPatientsGridMode {
    View,
    Uploaded
}
export default class ImportPatientsService extends CommonApi {
    axiosSetImportPatientCancelTokens: CancelTokenSource[] = [];

    getPeriod = () => {
        return this.get(`${configData.GET_IMPORT_PATIENT_PERIOD}/${sessionStorage.getItem("sorgid")}`)
    }

    getPeriodDetail = (periodId: any) => {
        return this.post(`${configData.GET_IMPORT_PATIENT_PERIOD_DETAIL}?periodId=${periodId}`)
    }

    processImportPatientsFile = async (request: ImportPatientsRequest): Promise<any> => {
        const formData = new FormData();
        if (this.axiosSetImportPatientCancelTokens.length > 0) {
            this.axiosSetImportPatientCancelTokens.forEach(item => item.cancel('Cancel by user'));
            this.axiosSetImportPatientCancelTokens = [];
        }
        const axiosCancelToken = axios.CancelToken.source();
        this.axiosSetImportPatientCancelTokens.push(axiosCancelToken);

        formData.append("file", request.file as File);
        const response: AxiosResponse<ImportPatientsModel[]> = await this.postWithCancellationToken(configData.POST_IMPORT_PATIENTS_FILE, axiosCancelToken.token, formData);

        if (response.status >= 200 && response.status < 300) {
            return response.data;
        } else {
            return GetErrorsInfoFromException(response);
        }
    }

    cancelProcessImportPatientsFile = () => {
        if (this.axiosSetImportPatientCancelTokens.length > 0) {
            this.axiosSetImportPatientCancelTokens.forEach(item => item.cancel('Cancel by user'));
            this.axiosSetImportPatientCancelTokens = [];
        }
    }

    saveImportPatients = async (model: any): Promise<GenericResult> => {
        return await this.post(configData.POST_SAVE_IMPORT_PATIENT, model)
        .then(response => {
            return response.data;
        })
        .catch((error: any) => {
            return GetErrorsInfoFromException(error);
        });
    }
}

export const importPatientsService = new ImportPatientsService();