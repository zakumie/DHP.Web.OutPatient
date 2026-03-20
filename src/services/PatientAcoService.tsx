import { AxiosError } from 'axios';
import { GetErrorsInfoFromException, IdentityError } from '../helpers/ErrorsHelper';
import { IdentityResult, KeyValuePair } from './AdministrationService';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json'
import { PatientRequest } from './PersonService';
import { SelectOption } from 'components/form/SelectControl';
import { toUTCMidnight } from 'helpers/GlobalHelper';

export type AcoPatientModel = {
    csvfirstname?: string,
    csvlastname?: string,
    csvpatientName?: string,
    csvdob?: Date,
    csvsex?: string,
    csvssn?: string,
    csvzip?: string,
    csvtin?: string,
    csvmbi?: string,

    id: string,
    patientId?: string,
    patientmrn?: number,
    firstname?: string,
    lastname?: string,
    patientName?: string,
    dob?: Date,
    sex?: string,
    facility?: string,
    acoStatus?: number,
    score: number,
    isAccept: boolean,
    ssn?: string,
    admissiondate?: Date,
    dischargedate?: Date,
    zip?: string,
    mbi?: string,
    organizationpair: KeyValuePair,
    displayOrder: number,
    facilityId?: string,
    prevStatus?: number,
    newStatus?: number,
    highCost?: boolean,
    //current
    csvLastAWV?: Date,
    csvRafHistory?: number,
    csvRafCurrent?: number,
    csvCostYTD?: number,
    csvPBPM?: number,
    csvOPTLow?: number,
    csvOPTHigh?: number,
    csvDMEOver3000?: number,
    csvHighCost?: string,
    csvAssignmentRiskOpportunity?: string,
    //prev
    prevLastAWV?: Date,
    prevRafHistory?: number,
    prevRafCurrent?: number,
    prevCostYTD?: number,
    prevPBPM?: number,
    prevOPTLow?: number,
    prevOPTHigh?: number,
    prevDMEOver3000?: number,
    prevHighCost?: boolean,
    prevAssignmentRiskOpportunity?: string,
    prevtin?: string,
    csvPhoneNumber?: string,
    phoneNumber?: string,
    csvEmail?: string,
    email?: string
}

export type AcoRequest = {
    fromDate: string,
    toDate?: string,
    physicianGroupId: string,
    acoId: string,
    file?: File,
    fromDateDayOnly?: string
}
export type AcoResponse = {
    date: string,
    physicianGroupId: string,
    acoId: string,
    typeId: number,
    blobUrl: string,
    fileName?: string,
    totalCsvRecords?: number,
    patients: AcoPatientModel[],
    succeeded?: boolean,
    errors?: IdentityError[]
}

export type AcoPeriodModel = {
    id?: string,
    fromDate?: string,
    toDate?: string | null,
    isSaved?: boolean,
    isClicked?: boolean,
}

export type AcoPatientRequest = {
    requestDate?: string,
    patientId?: string,
    physicianGroupId?: string,
    acoId?: string,
    typeId?: number,
    status?: number,
    highCost?: boolean
}

export type PatientValidAcoModel = {
    id?: string,
    patientId?: string,
    physicianGroupId?: string,
    orgName?: string,
    acoId?: string,
    acoName?: string,
    acoType?: string,
    effectiveDate?: Date,
    endDate?: Date,
    isManual?: boolean,
    status?: number,
    highCost?: boolean,
    tin?: number,
    lastAWV?: Date,
    rafHistory?: number,
    rafCurrent?: number,
    costYTD?: number,
    pbpm?: number,
    optLow?: number,
    optHigh?: number,
    dmeOver3000?: number,
    assignmentRiskOpportunity?: string,
}

export type ImportAcoPatientsStatusResponse = {
    status: number;
    jobId: string;
    acoId: string;
};
export enum AcoStatusEnums {
    ASSIGNED = 0,
    ASSIGNABLE = 1,
    DROPPED = 2
}
export enum HighCostEnums {
    No = 0,
    Yes = 1
}

export const AcoStatusMap: Record<number, string> = {
    [AcoStatusEnums.ASSIGNED]: "Assigned",
    [AcoStatusEnums.ASSIGNABLE]: "Assignable",
    [AcoStatusEnums.DROPPED]: "Dropped",
};
export const HighCostColorMap: Record<number, string> = {
    [HighCostEnums.No]: "success",
    [HighCostEnums.Yes]: "danger",
};

export const AcoStatusOptions: SelectOption[] = [
    { label: AcoStatusMap[AcoStatusEnums.ASSIGNED], value: AcoStatusEnums.ASSIGNED.toString() },
    { label: AcoStatusMap[AcoStatusEnums.ASSIGNABLE], value: AcoStatusEnums.ASSIGNABLE.toString() },
];
export const HighCostOptions: SelectOption[] = [
    { label: "No", value: HighCostEnums.No.toString() },
    { label: "Yes", value: HighCostEnums.Yes.toString() },
];

export type PatientAcoFilterModel = {
    patient?: AcoPatientModel,
    acoId?: string,
    physicianGroupId?: string,
} & PatientRequest
export default class PatientAcoService extends CommonApi {

    getAcoPeriods = async (physicianGroupId: string, acoId: string): Promise<AcoPeriodModel[]> => {
        return await this.get(`${endpoints.ACO_PERIOD}/${physicianGroupId}/${acoId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    getAcoByPeriod = async (request: AcoRequest): Promise<AcoResponse> => {
        return await this.post(endpoints.POST_ACO_BY_PERIOD, request)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    ProcessAcoFile = async (request: AcoRequest): Promise<AcoResponse> => {
        const formData = new FormData();
        formData.append("fromDate", request.fromDate);
        formData.append("physicianGroupId", request.physicianGroupId);
        formData.append("acoId", request.acoId);
        formData.append("file", request.file as File);
        return await this.post(endpoints.POST_ACO_FILE, formData)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    SearchAcoPatients = async (patientReq: PatientRequest): Promise<AcoPatientModel[]> => {
        return await this.post(`${endpoints.POST_ACO_PATIENTS_LIST}`, patientReq)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    saveAcoPatients = async (request: AcoResponse): Promise<IdentityResult> => {
        const blob = new Blob([JSON.stringify(request)], { type: "application/json" });
        const formData = new FormData();
        formData.append("file", blob, "aco-patients.json");
        return await this.post(`${endpoints.POST_SAVE_ACO_PATIENTS}`, formData)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }
    saveAcoPatientDetail = async (request: AcoPatientModel): Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_SAVE_ACO_PATIENT_DETAIL}`, request)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }
    changeAcoPatient = async (request: AcoPatientRequest): Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_CHANGE_ACO_PATIENT}`, request)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }
    getPatientCurrentAco = async (patientId: string, physicianGroupId: string): Promise<PatientValidAcoModel> => {
        return await this.get(`${endpoints.GET_CURRENT_ACO_PATIENT}/${patientId}/${physicianGroupId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    getPatientAcoHistory = async (patientId: string, physicianGroupId: string): Promise<PatientValidAcoModel[]> => {
        return await this.get(`${endpoints.GET_PATIENT_ACO_HISTORY}/${patientId}/${physicianGroupId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
    deleteAcoHistory = async (id: string): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.DELETE_ACO_HISTORY}/${id}`)
            .then((response) => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    };
    deleteAcoPeriod = async (id: string): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.ACO_PERIOD}/${id}`)
            .then((response) => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    };

    importAcoPatientJob = async (request: AcoRequest): Promise<AcoResponse> => {
        const formData = new FormData();
        formData.append("fromDate", request.fromDate);
        formData.append("physicianGroupId", request.physicianGroupId);
        formData.append("acoId", request.acoId);
        formData.append("file", request.file as File);
        formData.append("fromDateDayOnly", request.fromDateDayOnly as string);
        return await this.post(endpoints.POST_IMPORT_ACO_PATIENTS, formData)
            .then((response) => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    };

    getImportAcoPatientJobStatus = async (): Promise<ImportAcoPatientsStatusResponse> => {
        return await this.get(`${endpoints.GET_IMPORT_ACO_PATIENTS_STATUS}`)
            .then((response) => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    };
    closeAcoHistory = async (id: string, endDate?: Date): Promise<IdentityResult> => {
        let url = `${endpoints.PATCH_CLOSE_ACO_HISTORY}/${id}`;
        if (endDate) {
            url += `?endDate=${toUTCMidnight(endDate).toISOString()}`;
        }
        return await this.patch(url)
            .then((response) => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    };
}
