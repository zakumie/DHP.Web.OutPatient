import CommonApi from "./CommonApi";
import { IdentityResult } from "./AdministrationService";
import endpoints from './endpoints.json'
import { STATUS_OK } from "constants/httpStatusCodes";
import { GenericResult, GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { Allergy } from "views/patient/patientChartBody/components/tables/AllergyTable/allergies";

export type PatientAllergyRequest = {
    patientId: string, 
    dataSource: string,
    dataSourceOrgId: string,
    allergen: string,
    allergyType?: string,
    category?: string,
    severity?: string,
    status?: string,
    onsetDate?: Date | string,
    resolvedDate?: Date | string
}

export default class PatientAllergyService extends CommonApi {

    GetPatientAllergiesById = async (patientId: string): Promise<Allergy[]> => {
        return await this.get(`${endpoints.POST_ALLERGIES_BY_PATIENT_ID}/${patientId}`, {
            "allergyType": null,
            "dataSource": null,
        }).then((response) => {
            return response.data.map((element: Allergy) => {
                return {
                    id: element.id,
                    dataSource: element.dataSource,
                    dataSourceId: element.dataSourceId,
                    dataSourceOrgId: element.dataSourceOrgId,
                    allergen: element.allergen,
                    allergyType: element.allergyType,
                    category: element.category,
                    severity: element.severity,
                    status: element.status,
                    onsetDate: element.onsetDate,
                    resolvedDate: element.resolvedDate,
                    reactionType: element.reactionType,
                    patientId: element.patientId,
                    reactionSubType: element.reactionSubType,
                    reactionNote: element.reactionNote,
                    recordedBy: element.recordedBy,
                    recordedDate: element.recordedDate,
                    revisedBy: element.revisedBy,
                    revisedDate: element.revisedDate,
                    hgResourceId: element.hgResourceId
                }
            })
        }).catch((_) => {
            return null
        })
    }

    PostPatientAllergy = async (data: any) => {
        try {
            const result = await this.post(`${endpoints.POST_PATIENTALLERGY}`, data);
            return result.status === STATUS_OK ? true : false;
        }
        catch {
            return false;
        }
    }

    PostPatientAllergies = async (allergies: PatientAllergyRequest[]): Promise<GenericResult> => {
        return await this.post(endpoints.POST_PATIENT_ALLERGIES, allergies)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PutPatientAllergy = async (id: string, payload: Allergy): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_PATIENT_ALLERGY}/${id}`, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PutPatientAllergies = async (payload: Allergy[]): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_ALLERGIES, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

}