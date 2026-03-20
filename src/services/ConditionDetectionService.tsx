import { AxiosError } from "axios";
import CommonApi from "./CommonApi";
import endpoints from "./endpoints.json"

export type Condition = {
    category: string;
    chatExchangeId: string;
    condition: string;
    detectedDate: Date;
    evidence: string[];
    id: string;
    isActive: boolean;
    isSeen: boolean;
    patientNoteId: string;
    priority: number;
    reasons: string;
    source: string;
    subType: string | null;
    patientNoteText: string;
    feedback: ConditionDetectionFeedbackRecord[] | null;
}

export type ConditionDetectionFeedbackRecord = {
    id: string;
    chatExchangeId: string;
    feedbackText: string;
    feedbackScore: number;
    timestamp: Date;
    entityId: string | null;
}

export type ConditionDetectionResult = {
    conditions: Condition[];
}

export default class ConditionDetectionService extends CommonApi {
    
    GetConditions = async (patientId: string): Promise<Condition[] | null> => {
        return await this.get(`${endpoints.GET_CONDITIONS}/${patientId}`)
            .then(response => {
                return response.data.conditions;
            }).catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    GetNewConditionsCount = async (patientId: string): Promise<number> => {
        return await this.get(`${endpoints.GET_CONDITIONS}/${patientId}`)
            .then(response => {
                const data = response.data.conditions as Condition[];
                return data.filter(el => !el.isSeen).length
            }).catch((error: AxiosError<{ additionalInfo: string }>) => {
                return 0;
            });
    }

    PatchMarkActiveSeen = async (conditionIds: string[], active: boolean | null, seen: boolean | null) => {
        return await this.patch(`${endpoints.PATCH_MARK_CONDITIONS_ACTIVE_SEEN}`, {
            items: conditionIds,
            active,
            seen
        })
    }

}