import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import CommonApi from "./CommonApi";
import { Communication } from "./Models";
import endpoints from './endpoints.json'

export type LocationInfo = {
    location: string;
    count: number;
}

export type UpdoxNotificationResponse = {
    Count: number;
    locations: LocationInfo[];
    successful: boolean;
    responseMessage: string;
    responseCode: number;
}

export type SendUpdoxFaxRequest = {
  toName: string;
  toFaxNumber: string;
  faxContent: string;
  accountId: string;
}

export const UpdoxLocationHash: Record<string, string> = {
  "I": "Inbox",
  "S": "Sent",
  "A": "Archive",
  "T": "Trash"
}

export default class UpdoxService extends CommonApi {

    GetSsoUrl = async (userId: string, accountId: string): Promise<string> => {
        return await this.get(`${endpoints.GET_UPDOX_SSO_URL}/${userId}/${accountId}`)
          .then(response => {
            return response.data;
          })
          .catch(_ => {
            return null;
          });
    }

    GetUserExists = async (userId: string, accountId: string): Promise<boolean | null> => {
        return await this.get(`${endpoints.GET_UPDOX_USER_EXISTS}/${userId}/${accountId}`)
          .then(response => {
            return response.data;
          })
          .catch((e: any) => {
            return null;
          })
    }

    UpdateUpdoxId = async (userId: string, id: string): Promise<boolean> => {
      return await this.put(`${endpoints.PUT_UPDOX_USER_ID}/${userId}`, { updoxId: id })
        .then(response => {
          return response.data
        })
        .catch((e: any) => {
          return null
        })
    }

    SendUpdoxFax = async (sendUpdoxFaxRequest: SendUpdoxFaxRequest): Promise<boolean> => {
      return await this.post(`${endpoints.POST_SEND_FAX}`, sendUpdoxFaxRequest)
        .then(response => {
          return response.data
        })
        .catch((e: any) => {
          return null
        })
    }

    GetUpdoxFaxNumber = async (id: string): Promise<Communication[]> => {
      return await this.get(`${endpoints.GET_UPDOX_FAX_NUMBER}/${id}`)
          .then((response) => {
              return response.data
          })
          .catch((_) => {
              return null
          })
      }
}