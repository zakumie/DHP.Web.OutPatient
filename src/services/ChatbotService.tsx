import { AxiosError } from "axios";
import CommonApi from "./CommonApi";
import endpoints from "./endpoints.json"
import { GenericResult, GetErrorsInfoFromException } from "helpers/ErrorsHelper";
import * as signalR from "@microsoft/signalr";
import appsettings from "appsettings";

export type ChatMessage = {
    chatExchangeId: string | null;
    output: string;
}

export type BaseChatFavoritePrompt = {
    id: string;
    value: string;
}

export type ChatFavoritePrompt = BaseChatFavoritePrompt & {
    count: number;
    source: string;
    createdBy: string;
    createdDate: Date
}

export type StreamToken = {
    type: string;
    token: string | null;
    sequence: number;
    chat_exchange_id: string;
    userId?: string | null;
    patientId?: string | null;
}

export enum StreamTokenType {
    STREAM_COMPLETE = "stream_complete"
}

class ChatboxService extends CommonApi {

    buildConnection = () => {
        return new signalR.HubConnectionBuilder()
              .withUrl(`${appsettings.API_URL}/aiexchangehub`)
              .withAutomaticReconnect([0, 2000, 10000, 30000])
              .configureLogging(signalR.LogLevel.Information)
              .build();
      }

    SendAariChatMessage = async (prompt: string, patientId: string, encounterId: string | null, promptId: string | null, exchangeId: string): Promise<string> => {
        return await this.post(endpoints.POST_AARI_CHAT_MESSAGE, {
            prompt,
            patientId, 
            encounterId,
            promptId,
            exchangeId
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            console.warn(error);
          return;
        });
    }

    SendAariChatFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number|null) => {
        return await this.post(endpoints.POST_AARI_CHAT_FEEDBACK, {
            chatExchangeId,
            feedbackText,
            feedbackScore,
            entityId: null
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return GetErrorsInfoFromException(error);
        });
    }

    AddAariChatFavoritePrompt = async (prompt: string): Promise<GenericResult> => {
        return await this.post(endpoints.POST_AI_FAVORITE_PROMPT, {
            value: prompt,
            source: "aaribot"
        })
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return GetErrorsInfoFromException(error);
        });
    }

    GetAariChatFavoritePrompts = async (): Promise<ChatFavoritePrompt[] | null> => {
        return await this.get(`${endpoints.GET_AI_FAVORITE_PROMPTS}?source=aaribot`)
        .then(response => {
            return response.data;
        }).catch((error: AxiosError<{ additionalInfo: string }>) => {
            return null;
        });
    } 

    DeleteAariChatFavoritePrompt = async (id: string): Promise<boolean> => {
        return await this.delete(`${endpoints.DELETE_AI_FAVORITE_PROMPT}/${id}`)
            .then(response => {
                return response.data;
            }).catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }

}

export default ChatboxService