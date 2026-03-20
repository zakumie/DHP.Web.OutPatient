import CommonApi from "./CommonApi";
import appsettings from "appsettings";
import endpoints from "./endpoints.json"
import SignalRService from "./SignalRService";
import { AxiosError, AxiosResponse } from "axios";

export enum JobStatus {
    Created = 'created',
    Pending = 'pending',
    Completed = 'completed',
    Failed = 'failed'
}

export interface JobStatusInfo {
    id: string;
    key: string;
    jobType: string;
    status: JobStatus;
    progress?: number;
    updatedDate: string;
}

export interface JobCreateRequest {
    jobType: string;
    key?: string;
    payload?: any;
}

export default class BackgroundJobService extends CommonApi {

    BuildConnection = () => {
        const signalRService = new SignalRService();
        return signalRService.BuildConnection(`${appsettings.API_URL}/aiexchangehub`);
    };

    GetJobStatusByJobId = async <T,>(id: string): Promise<T> => {
        return await this.get(`${endpoints.GET_JOB_STATUS_BY_JOB_ID}/${id}`, {}, true)
            .then((response: AxiosResponse<T>) => {
                return response.data;
            }).catch((e: AxiosError) => {
                throw e;
            });
    }

    GetJob = async (id: string): Promise<JobStatusInfo> => {
        return await this.get(`${endpoints.GET_JOB_STATUS}/${id}`, {}, true)
            .then((response: AxiosResponse<JobStatusInfo>) => {
                return response.data;
            }).catch((e: AxiosError) => {
                throw e;
            });
    }

    GetLatestJob = async (key: string): Promise<JobStatusInfo|null> => {
        return await this.get(`${endpoints.GET_LATEST_JOB_STATUS}/${key}`, {}, true)
            .then((response: AxiosResponse<JobStatusInfo>) => {
                return response.data;
            }).catch((e: AxiosError) => {
                return null;
            });
    }

    CreateJob = async (request: JobCreateRequest): Promise<JobStatusInfo> => {
        return await this.post(endpoints.GET_JOB_STATUS, request)
            .then((response: AxiosResponse<JobStatusInfo>) => {
                return response.data;
            }).catch((e: AxiosError) => {
                throw e;
            });
    }

    CancelJob = async (id: string): Promise<JobStatusInfo> => {
        return await this.put(`${endpoints.CANCEL_JOB}/${id}`)
            .then((response: AxiosResponse<JobStatusInfo>) => {
                return response.data;
            }).catch((e: AxiosError) => {
                throw e;
            });
    }
}
