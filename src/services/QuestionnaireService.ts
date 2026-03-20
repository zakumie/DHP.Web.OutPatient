import CommonApi from "./CommonApi";
import endpoints from './endpoints.json';
import { STATUS_OK } from "../constants/httpStatusCodes";

export interface Questionnaire {
    id: string;
    encounterId: string;
    category: string;
    question: string;
    answer: string | null;
}

export interface ProgressNoteQuestionnaireRequest {
    category: string;
    question: string;
    answer?: string;
}

export interface QuestionniareRequest {
    encounterId: string;
    replaceAll: boolean,
    progressNoteQuestionnaireRequests: ProgressNoteQuestionnaireRequest[]
}

export default class QuestionnaireService extends CommonApi {

    GetQuestionnaireByEncounter = async (encounterId: string): Promise<Questionnaire[]> => {
        return await this.get(`${endpoints.GET_NOTES_QUESTIONNIARE_BY_ENCOUNTER}/${encounterId}`)
          .then((response) => {
            return response.data;
        }).catch((_) => {
            return null
        })
    }

    PutQuestionnaire = async (data: QuestionniareRequest) => {
        try {
            const result = await this.post(`${endpoints.PUT_NOTES_QUESTIONNIARE}`, data);
            return result.status === STATUS_OK ? true : false;
        }
        catch {
            return false;
        }
    }

    PostNotesPriorCognition = async (providerId: string, personId: string, encounterTypeId: number, dos: Date) => {
        return await this.post(`${endpoints.POST_NOTES_PRIOR_COGNITION}`, {
            providerId: providerId,
            personId: personId,
            progressNoteType: encounterTypeId,
            encounterDos: dos
        }).then((response) => {
            return response.data;
        }).catch((_) => {
            return null
        })
    }

    PostNotesPriorMoodBehavior = async (providerId: string, personId: string, encounterTypeId: number, dos: Date) => {
        return await this.post(`${endpoints.POST_NOTES_PRIOR_MOOD_BEHAVIOR}`, {
            providerId: providerId,
            personId: personId,
            progressNoteType: encounterTypeId,
            encounterDos: dos
        }).then((response) => {
            return response.data;
        }).catch((_) => {
            return null
        })
    }

    PostNotesPriorQuestionnaires = async (orgId: string, personId: string, dos: Date, category: string, fields: string[]) => {
        return await this.post(`${endpoints.POST_NOTES_PRIOR_QUESTIONNAIRES}`, {
            orgId: orgId,
            personId: personId,
            encounterDos: dos,
            category: category,
            fields: fields,
        }).then((response) => {
            return response.data;
        }).catch((_) => {
            return null
        })
    }
}