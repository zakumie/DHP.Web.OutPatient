import { GetErrorsInfoFromException } from "helpers/ErrorsHelper";
import CommonApi from "./CommonApi";
import endpoints from "./endpoints.json"
import { IdentityResult } from "./AdministrationService";

export type MobileReleaseRequest = {
    appTypeRefId: number;
    version: string;
    platformRefId: number;
    releaseDate: Date;
    notes: string;
}

export type MobileRelease = {
    id: string;
    appTypeRefId: number;
    version: string;
    platformRefId: number;
    platform: string;
    releaseDate: Date;
    notes: string;
}

export class MobileReleaseService extends CommonApi {

    CreateMobileRelease = async (request: MobileReleaseRequest): Promise<boolean> => {
        return await this.post(endpoints.POST_MOBILE_RELEASE, request)
            .then((response) => response.data)
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });    
        }

    GetMobileReleases = async (): Promise<MobileRelease[]> => {
        return await this.get(endpoints.GET_MOBILE_RELEASES)
            .then((response) => response.data)
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });  
    }

    GetMobileRelease = async (id: string): Promise<MobileRelease> => {
        return await this.get(`${endpoints.GET_MOBILE_RELEASE}/${id}`)
            .then((response) => response.data)
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            }); 

    }

    UpdateMobileRelease = async (request: MobileReleaseRequest, id: string): Promise<boolean> => {
        return await this.put(`${endpoints.PUT_MOBILE_RELEASE}/${id}`, request)
            .then((response) => response.data)
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    DeleteMobileRelease = async (id: string): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.DELETE_MOBILE_RELEASE}/${id}`)
            .then((response) => response.data)
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            }); 
    }

}