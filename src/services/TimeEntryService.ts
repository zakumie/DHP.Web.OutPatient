import CommonApi from "./CommonApi";
import { Result, runAsResult } from "./CommonApi.util";
import configData from './endpoints.json'

export type TimeEntryModel = {
    id?: string;
    patientId: string;
    userId: string;
    contributorFirstName: string;
    contributorLastName: string;
    dateOccured: Date;
    activityRefId: number;
    activityName: string;
    comment: string;
    timeSpent: number;
}

export type TimeEntryHistoryRequest = {
    patientId: string;
    from: Date;
    to: Date;
}

export type TimeEntryUpdateRequest = {
    id?: string;
    patientId: string;
    userId: string;
    dateOccured: Date;
    activityRefId: number;
    comment?: string;
    timeSpent: number;
}

export interface TimeEntryServiceInterface {
    addEntry: (entry: TimeEntryUpdateRequest) => Promise<Result<string>>;
    getEntries: (req: TimeEntryHistoryRequest) => Promise<Result<TimeEntryModel[]>>;
    updateEntry: (req: TimeEntryUpdateRequest) => Promise<Result<boolean>>;
    deleteEntry: (id: string) => Promise<Result<boolean>>;
}

export default class TimeEntryService
    extends CommonApi
    implements TimeEntryServiceInterface {
    addEntry = async (entry: TimeEntryUpdateRequest): Promise<Result<string>> => await runAsResult(this.post(configData.POST_TIMEENTRY, entry));
    getEntries = async (req: TimeEntryHistoryRequest): Promise<Result<TimeEntryModel[]>> => await runAsResult(this.post(configData.RETRIEVE_TIMEENTRY_HISTORY, req));
    updateEntry = async (req: TimeEntryUpdateRequest): Promise<Result<boolean>> => await runAsResult(this.put(configData.PUT_TIMEENTRY, req));
    deleteEntry = async (id: string): Promise<Result<boolean>> => await runAsResult(this.delete(`${configData.DELETE_TIMEENTRY}/${id}`));
}
