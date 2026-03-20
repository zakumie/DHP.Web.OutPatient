import { AxiosError } from "axios";
import CommonApi from "./CommonApi";
import endpoints from "./endpoints.json"

export default class AIFeedbackService extends CommonApi {

    SendAIFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number|null, entityId: string | null, additionalInfo: string | null) => {
        return await this.post(endpoints.POST_AI_FEEDBACK, {
            chatExchangeId,
            feedbackText,
            feedbackScore,
            entityId,
            additionalInfo,
        })
        .then(response => {
            return response.data;
        }).catch((e: AxiosError<{ additionalInfo: string }>) => {
            throw e;
        });
    }

}