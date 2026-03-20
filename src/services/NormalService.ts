import { AxiosError } from 'axios';
import { GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import { IdentityResult } from './AdministrationService';
import CommonApi from './CommonApi';
import configData from './endpoints.json'

export type Normal = {
  id: string,
  visitTypeRefId: number,
  visitType: string,
  functionId: string,
  defaultValue: string,
  entityTypeRefId: number,
  entityType: string,
  userId?: string,
  orgId?: string,
}

export type NormalRequest = {
  id: string | null,
  visittypeid: string | null,
  functionid: string | null,
  defaultvalue: string | null,
  entitytypeid: string | null,
  userid: string | null
  orgid: string | null
}

export default class NormalService extends CommonApi {
  GetNormalById = async (id: string): Promise<Normal> => {
    return await this.get(`${configData.GET_NORMAL}/${id}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  CreateNormal = async (normal: NormalRequest): Promise<IdentityResult> => {
    return await this.post(configData.CREATE_NORMAL, normal)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetNormalsByFunctionId = async (id: string): Promise<Normal[]> => {
    return await this.get(`${configData.GET_NORMALS_BY_FUNCTION}/${id}`)
      .then(response => {
      return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  UpdateNormal =  async (id: string, normal: NormalRequest): Promise<IdentityResult> => {
    return await this.put(`${configData.UPDATE_NORMAL}/${id}`, normal)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
}