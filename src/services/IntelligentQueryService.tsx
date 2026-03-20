import { AxiosError } from "axios";
import CommonApi from "./CommonApi";
import endpoints from "./endpoints.json"

export type QueryTableProps<T> = Pick<SmartQueryResponse<T>, "columns" | "data" | "expandedQuery"> & { patientClickable: boolean }

export type SmartQueryPagedResponse<T> = {
    count: number;
    data: T[];
    exchangeId: string;
    index: number;
    total: number;
    flag: string;
}

export type SmartQueryResponse<T> = SmartQueryPagedResponse<T> & {
    expandedQuery: string[];
    columns: (keyof T)[] | string[];
}

class IntelligentQueryService extends CommonApi {

    async SendQuery<T>(prompt: string, providerId: string, orgId: string): Promise<SmartQueryResponse<T>> {
        return await this.post(endpoints.POST_START_INTELLIGENT_QUERY, {
            prompt,
            providerId,
            orgId
        })
        .then(response => {
            return response.data;
        }).catch((_: AxiosError<{ additionalInfo: string }>) => {
            return null;
        });
    }

    SendQueryFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number|null) => {
        return await this.post(endpoints.POST_INTELLIGENT_QUERY_FEEDBACK, {
            chatExchangeId,
            feedbackText,
            feedbackScore,
            entityId: null
        })
        .then(response => {
            return response.data;
        }).catch((e: AxiosError<{ additionalInfo: string }>) => {
            throw e;
        });
    }

    GetQueryResults = async <T,>(chatExchangeId: string, pageIndex: number, count = 50): Promise<SmartQueryPagedResponse<T>> => {
        return await this.post(`${endpoints.POST_INTELLIGENT_QUERY}/${chatExchangeId}`, {
            index: pageIndex,
            count
        })
        .then(response => {
            return response.data;
        }).catch((e: AxiosError<{ additionalInfo: string }>) => {
            throw e;
        });
    }

}

export default IntelligentQueryService