import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { IdentityResult } from "./AdministrationService";
import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'

export type AddToListModel = {
    patientIds: string[];
    code: number;
    consultationOrgId: string;
}

export default class PatientListService extends CommonApi {

    ClearPatientsFromList = async (patientIds: string[], functionid: string): Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_CLEAR_PATIENTS_FROM_LIST}/${functionid}`,patientIds)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        } 

    RemovePatientsFromList = async (modifyListModel: AddToListModel): Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_REMOVE_FROM_CONSULT_LIST}`, modifyListModel)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        }


    AddToConsultList = async (addToListModel: AddToListModel): Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_ADD_TO_CONSULT_LIST}`,addToListModel)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        } 
}