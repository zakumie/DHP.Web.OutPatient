import { GetErrorsInfoFromException } from "helpers/ErrorsHelper";
import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'
import { IdentityResult } from "./AdministrationService";


export interface TagModel {
  id: string;
  tagName: string;
  startDate?: Date,
  endDate?: Date,
  comment?: string
  physicianGroupId: string;
  backgroundColor: string;
  textColor: string;
  checked?: boolean;
  isDisable: boolean;
}
export interface PatientTagModel {
  id?: string;
  patientId: string;
  tagId: string;
  tagName?: string;
  backgroundColor?: string;
  textColor?: string;
  startDate?: Date,
  endDate?: Date,
  comment?: string
}

export default class TagService extends CommonApi {
  createTag = async (data: any): Promise<IdentityResult> => {
    return await this.post(endpoints.CREATE_TAG, data)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors) {
          return error.response?.data;
        } else {
          return GetErrorsInfoFromException(error);
        }
      });
  }
  editTag = async (data: any): Promise<IdentityResult> => {
    return await this.put(endpoints.EDIT_TAG, data)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors) {
          return error.response?.data;
        } else {
          return GetErrorsInfoFromException(error);
        }
      });
  }
  getListTag = async (physicianGroupId : string|null): Promise<TagModel[]> => {
    return await this.get(endpoints.GET_LIST_TAG, {physicianGroupId})
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors) {
          return error.response?.data;
        } else {
          return GetErrorsInfoFromException(error);
        }
      });
  }
  getPatientTag = async (patientId: string): Promise<PatientTagModel[]> => {
    return await this.get(endpoints.GET_LIST_PATIENT_TAG, { patientId })
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors) {
          return error.response?.data;
        } else {
          return GetErrorsInfoFromException(error);
        }
      });
  }
  setPatientTags = async (formData: any): Promise<IdentityResult> => {
    return await this.post(endpoints.SET_PATIENT_TAG, formData)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors) {
          return error.response?.data;
        } else {
          return GetErrorsInfoFromException(error);
        }
      });
  }
  deleteTag = async (id: string): Promise<IdentityResult> => {
    return await this.delete(`${endpoints.DELETE_TAG}/${id}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors) {
          return error.response?.data;
        } else {
          return GetErrorsInfoFromException(error);
        }
      });
  }
  getListTagFullForProvider = async () : Promise<TagModel[]> => {
    return await this.get(endpoints.GET_LIST_TAG_FOR_PROVIDER)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (error.response?.data.errors){
          return error.response?.data;
        }else{
          return GetErrorsInfoFromException(error);
        }      
      });
}
}
export const tagService = new TagService();