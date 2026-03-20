import CommonApi from './CommonApi';
import endpoints from './endpoints.json';

export type Order = {
    patientId: string,
    orderingProviderId: string,
    dateOfOrder: Date,
    orderTypeRefId: number,
    consultationOrganizationId: string,
    consultationOrganization: string,
    reasonForConsultation: string,
    taxonomyRefId: number,
    status: string,
    taxonomy: string,
    comments: string,
    statusRefId: number
}

export default class OrderService extends CommonApi {

    CreateOrder = async (order: any) => {
        return await this.post(endpoints.POST_ORDERS_ORDER, order)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return error.response.data;
            });
    }

    GetOrdersByPatientId = async (patientId: string): Promise<Order[]> => {
        return await this.get(`${endpoints.POST_ORDERS_ORDERS_BY_PATIENT_ID}/${patientId}`, {patientId: patientId})
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return error.response.data;
            });
    }
}
