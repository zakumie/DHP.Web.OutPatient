import { GenericResult, GetErrorsInfoFromException } from "helpers/ErrorsHelper";
import CommonApi from "./CommonApi";
import endpoints from "./endpoints.json"

type RecipientCommunicationModel = {
    communicationValue: string;
    communicationType: string;
    communicationTypeRefId: number;
}

export type EligibleAuthorizationCodeRecipient = {
    recipientId: string;
    name: string;
    relationship: string;
    communicationModels: RecipientCommunicationModel[];
}

export type SendAuthorizationCodeRequest = {
  communicationType: string;
  communicationTypeRefId: number;
  communicationValue: string;
  patientId: string;
  facilityId: string;
  isPatient: boolean;
  contactPersonId: string | null;
}

export class PatientMobileService extends CommonApi {

    GetShouldShowQRCode = async (patientId: string, contactId: string | null): Promise<GenericResult> => {
        return await this.get(`${endpoints.GET_SHOULD_SHOW_QR_CODE}/${patientId}${contactId ? `/${contactId}` : ""}`)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            })
    }

    GetEligibleCodeRecipients = async (patientId: string): Promise<EligibleAuthorizationCodeRecipient[]> => {
        return this.get(`${endpoints.GET_ELIGIBLE_CODE_RECIPIENTS}/${patientId}`)
            .then(response => response.data)
            .catch(error => console.log(error))
    }

    PostSendAuthorizedCode = async (request: SendAuthorizationCodeRequest): Promise<boolean> => {
        return await this.post(`${endpoints.POST_SEND_MOBILE_AUTHORIZATION_CODE}`, request)
            .then(response => response.data)
            .catch(error => console.log(error))
    }

}