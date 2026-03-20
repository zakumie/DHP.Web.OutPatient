import { AxiosError } from 'axios';
import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import CommonApi from './CommonApi';
import configData from './endpoints.json';
import { IdentityResult } from "./AdministrationService";

export type DCTConfigResponse = {
  id: string | null,
  orgId: string,
  sectionName: string
  percentage: number | null
}

export type DCTConfigRequest = DCTConfigResponse;

export type DCTConfigSections = "chiefComplaint" | "historyOfPresentIllness" | "physicalExams" | "assessmentPlans";

export const DCTSectionsMap: { [K in DCTConfigSections]: string } = {
    "chiefComplaint": "Chief Complaint",
    "historyOfPresentIllness": "HPI",
    "physicalExams": "Physical Exam",
    "assessmentPlans": "Assessment/Plan"    
}

export default class DocumentComplianceToolService extends CommonApi {

  createDocumentComplianceConfigurations = async (payload: DCTConfigRequest[]): Promise<IdentityResult> => {
    return await this.post(`${configData.POST_DCT_THRESHOLDS}`, payload)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return GetErrorsInfoFromException(error);
      });
  }

  getDocumentComplianceConfigurations = async (orgId: string): Promise<DCTConfigResponse[]> => {
    return await this.get(`${configData.GET_DCT_THRESHOLDS_BY_ORGID}/${orgId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return GetErrorsInfoFromException(error);
      });
  }

  updateDocumentComplianceConfigurations = async (payload: DCTConfigRequest[]): Promise<IdentityResult> => {
    return await this.put(configData.UPDATE_DCT_THRESHOLDS, payload)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return GetErrorsInfoFromException(error);
      });
  }
}