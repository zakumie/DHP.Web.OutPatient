import CommonApi from "./CommonApi";
import { EDataLookupStepKey } from "modules/dataLookup/types/steps";
import { GetErrorsInfoFromException } from 'helpers/ErrorsHelper';
import { IdentityResult } from './AdministrationService'
import endpoints from './endpoints.json';
import { parseDataLookupResponse, parseDataLookupResponseForEncounter } from 'modules/dataLookup/helpers/normalization';

export type CommonDataLookupModel = {
    id: string,
    patientId: string,
    documentId: string,
    category: string,
    subCategory: string,
    content: string,
    icD10Code: string | null,
    icD10Desc: string | null,
    medicalDate: string,
    documentDate: string,
    isDeleted: boolean,
    isImported: boolean,
    chatExchangeId: string
}

export type DataLookupProblemListModel = {
    acute: CommonDataLookupModel[];
    chronic: CommonDataLookupModel[];
}
export type DataLookupPatientHistoryModel = {
    family_history: CommonDataLookupModel[];
    social_history: {
        [subCategory: string]: CommonDataLookupModel[];
    };
    surgical_history: CommonDataLookupModel[];
}

export type DataLookupModel = {
    [EDataLookupStepKey.ProblemList]: DataLookupProblemListModel;
    [EDataLookupStepKey.PatientHistory]: DataLookupPatientHistoryModel;
    [EDataLookupStepKey.Allergies]: CommonDataLookupModel[];
    [EDataLookupStepKey.Immunizations]: CommonDataLookupModel[];
    [EDataLookupStepKey.MedicalDevices]: CommonDataLookupModel[];
    [EDataLookupStepKey.HealthMaintenance]: CommonDataLookupModel[];
}

export type TDataLookupFeedbackRecord = {
    id: string;
    chatExchangeId: string;
    feedbackText: string;
    feedbackScore: number | null;
    timestamp: Date;
}

export type TDataLookupFeedbackRequest = {
    id?: string;
    chatExchangeId: string;
    feedbackText: string;
    feedbackScore: number | null;
}

export type TDataLookupBulkUpdateRequest = {
    dataLookupIds: string[]
    isDeleted?: boolean,
    isImported?: boolean
}

export type DataLookupHistorySections =
    'family_history' |
    'surgical_history' |
    'social_history';

export type DataLookupHistory = {
    dataLookupIds: string[],
    content: string,
    isDeleted: boolean
}

export type DataLookupState = Record<DataLookupHistorySections, DataLookupHistory>;

export default class DataLookupService extends CommonApi {
    GetDataLookup = async (patientId: string): Promise< DataLookupModel | null> => {
        return await this.get(`${endpoints.GET_DATA_LOOKUP_BY_PERSON}/${patientId}`).then((response) => {
            return parseDataLookupResponse(response.data);
        })
        .catch(_ => {
            return null;
        })
    }

    GetDataLookupForEncounter = async (patientId: string): Promise<DataLookupState | null> => {
        return await this.get(`${endpoints.GET_DATA_LOOKUP_ENCOUNTER_BY_PERSON}/${patientId}`).then((response) => {
            return parseDataLookupResponseForEncounter(response.data);
        })
        .catch(_ => {
            return null;
        })
    }

    // modify data lookup multiple records - to update isImported or isDeleted fields
    UpdateDataLookup = async (patientId: string, request:TDataLookupBulkUpdateRequest): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_DATA_LOOKUP_BULK}/${patientId}`, request)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                console.log(error);
                return GetErrorsInfoFromException(error);
            });
    }

    // feedback
    SendDataLookupFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number | null) => {
        const request:TDataLookupFeedbackRequest = { chatExchangeId, feedbackText, feedbackScore };
            return await this.post(endpoints.POST_AI_FEEDBACK, request)
        .then(response => {
            return response.data;
        }).catch((error: any) => {
            return GetErrorsInfoFromException(error);
        });
    }
}