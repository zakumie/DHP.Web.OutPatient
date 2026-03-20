import { GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import CommonApi from './CommonApi';
import configData from './endpoints.json'

export interface GetProvidersFilter {
  userId?: string | null;
  facilityIds?: string[] | null;
  roleBillableTypeIds?: number[] | null;
}

export type ProviderResponse = {
  userid : string,
  email : string,
  firstname : string,
  lastname : string,
  phonenumber : string,
  fullname : string,
  orgid : string,
  orgname : string,
  npinumber?: string | null,
  suffix?: string | null,
  roleids : string[],
  imageUrl?: string
}

export default class ProviderService extends CommonApi {
  
  GetProviders =  async (filter: GetProvidersFilter): Promise<ProviderResponse[]> => {
    const { data } = await this.postWithCache(configData.POST_PROVIDERS, filter);
    return data;
  }

  GetProvidersByOrgId =  async (id: string, facilityId?: string): Promise<ProviderResponse[]> => {
    const url = facilityId ? `${configData.GET_PROVIDERS_BY_ORGID}/${id}?facilityId=${facilityId}` : `${configData.GET_PROVIDERS_BY_ORGID}/${id}`;
    return await this.get(url)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  
  GetProvidersByUserId =  async (
    id: string,
    facilityId?: string,
    throwOnError = false
  ): Promise<ProviderResponse[]> => {
    const url = facilityId ? `${configData.GET_PROVIDERS_BY_USERID}/${id}?facilityId=${facilityId}` : `${configData.GET_PROVIDERS_BY_USERID}/${id}`;
    return await this.get(url)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        if (throwOnError) {
          throw error;
        }

        return GetErrorsInfoFromException(error);
      });
  }
  
  GetProviderByUserId =  async (id: string): Promise<ProviderResponse> => {
    const url = `${configData.GET_PROVIDER_BY_USERID}/${id}`;
    return await this.get(url)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetUsersByOrgId = async (id: string): Promise<ProviderResponse[]> => {
    const url = `${configData.GET_ORGANIZATIONS_USERS_BY_ORG}/${id}`;
    return await this.get(url)
      .then(response => { return response.data; })
      .catch((error: any) => { return GetErrorsInfoFromException(error); })
  }
}
