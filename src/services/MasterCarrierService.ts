import { IdentityResult } from "./AdministrationService";
import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'

export type MasterCarrierRequest = {
    carrierId: string;
    carrierName: string;
    insuranceName: string;
    payorId?: string;
    phoneNumber: string;
    address1: string;
    address2?: string;
    city: string;
    state: string;
    zip: string;
}

export type MasterCarrierResponse = {
    id: number;
    carrierId: string;
    carrierName: string;
    insuranceName: string;
    payorId?: string;
    phoneNumber: string;
    address1: string;
    city: string;
    state: string;
    zip: string;
    isActive?: boolean
}

export default class MasterCarrierService extends CommonApi {

    GetMasterCarriers = async (): Promise<MasterCarrierResponse[]> => {
        return await this.get(endpoints.GET_REFERENCES_MASTER_CARRIERS)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }

    CreateMasterCarrier = async (masterCarrier: MasterCarrierRequest): Promise<IdentityResult> => {
        return await this.post(endpoints.POST_MASTER_CARRIER, masterCarrier)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                console.log(_)
                return null;
            })
    }

    UpdateMasterCarrier = async (id: number, masterCarrier: MasterCarrierRequest): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_MASTER_CARRIER}/${id}`, masterCarrier)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                console.log(_)
                return null;
            })
    }

    ChangeMasterCarrierActiveStatus = async (id: number): Promise<boolean> => {
        return await this.put(`${endpoints.PUT_MASTER_CARRIER_ACTIVE_STATUS}/${id}`)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }

}