import { AxiosError } from "axios";
import endpoints from "./endpoints.json"
import BackgroundJobService from "./BackgroundJobService";

export type APToolSuggestion = {
    id: string;
    exchangeId: string;
    icd10: string;
    data: APToolSuggestionRecord[];
    feedback: APToolFeedbackRecord[];
    createdDate: Date;
}

export type APToolSuggestionRecord = {
    id: string;
    category: string;
    value: string;
    date: string;
}

export type APToolFeedbackRecord = {
    id: string;
    chatExchangeId: string;
    feedbackText: string;
    feedbackScore: number;
    timestamp: Date;
    additionalInfo?: string;
}

export type APGenSuggestion = {
    id: string;
    exchangeId: string;
    icd10: string;
    data: APGenRecord;
    createdDate: Date;
}

export type APGenSuggestionResponse = {
    exchangeId: string;
    exchangeDate: string;
    exchangeStatus: string;
    suggestions: APGenSuggestion[];
}

export type APGenRecord = {
    assessment: string[];
    assessmentFeedback?: APToolFeedbackRecord;
    plan: string[];
    planFeedback?: APToolFeedbackRecord;
    orders: string[];
    ordersFeedback?: APToolFeedbackRecord;
}

export type APGenCompleteMessage = {
    message: string;
    chatExchangeId: string;
}

export type APToolSuggestionRecordWithSubCategory = APToolSuggestionRecord & { subCategory: string }

class APToolService extends BackgroundJobService {

    StartAPToolQuery = async (assessmentCodeId: string, patientId: string, encounterId: string): Promise<string> => {
        return await this.post(endpoints.POST_START_APTOOL_QUERY, {
            Icd10: assessmentCodeId,
            patientId,
            encounterId
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        });
    }

    StartAPGenQuery = async (assessmentCodeIds: string[], patientId: string, encounterId: string, key: string): Promise<string> => {
        return await this.post(endpoints.POST_START_APGEN_QUERY, {
            icdCodes: assessmentCodeIds,
            patientId,
            encounterId,
            key,
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        });
    }
    
    SendAPToolQuery = async (assessmentCodeId: string, patientId: string, encounterId: string): Promise<APToolSuggestion | null> => {
        return await this.post(endpoints.POST_APTOOL_MESSAGE, {
            Icd10: assessmentCodeId,
            patientId,
            encounterId
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        });
    }

    SendAPToolQueryFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number|null, additionalInfo: string|null) => {
        return await this.post(endpoints.POST_APTOOL_FEEDBACK, {
            chatExchangeId,
            feedbackText,
            feedbackScore,
            entityId: null,
            additionalInfo
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        });
    }

    GetAPToolSuggestionsByEncounterId = async (encounterId: string): Promise<APToolSuggestion[]> => {
        return await this.get(`${endpoints.GET_APTOOL_SUGGESTIONS_BY_ENCOUNTER_ID}/${encounterId}`)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        })
    }

    GetAPGenSuggestionsByEncounterId = async (encounterId: string): Promise<APGenSuggestionResponse> => {
        return await this.get(`${endpoints.GET_APGEN_SUGGESTIONS_BY_ENCOUNTER_ID}/${encounterId}`, {}, true)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        })
    }

    DeleteAPToolSuggestionById = async (suggestionId: string): Promise<number> => {
        return await this.delete(`${endpoints.DELETE_APTOOL_SUGGESTION}/${suggestionId}`)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        })
    }
    
}

export default APToolService