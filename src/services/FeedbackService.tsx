import CommonApi from './CommonApi';
import endpoints from './endpoints.json'
import { GenericResult, GetErrorsInfoFromException } from '../helpers/ErrorsHelper';

export default class FeedbackService extends CommonApi {

    CreateFeedback = async (formData: FormData) : Promise<GenericResult> => {
        return await this.post(endpoints.POST_FEEDBACK, formData)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        }

    CreateFreshDeskTicket = async (formData: FormData): Promise<GenericResult> => {
        return await this.post(endpoints.POST_FRESHDESK_TICKET, formData)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            })
    }

}
