import PageFilter from 'common/PageFilter';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json';
import { AxiosError } from 'axios';
import PageResponse from 'common/PageResponse';

export type AuditLog = {
    userId: string,
    userName: string,
    userEmail: string,
    facilityId: string,
    facilityName: string,
    patientId: string,
    patientName: string,
    datetime: string,
    screen: string,
    ipAddress: string,
}

export type AuditLogFilterModel = {
    userEmail?: string,
    facility?: string,
    fromDate?: string,
    toDate?: string,
    patient?: string,
    facilityIds?: string[],
} & PageFilter;

export const enum LogScreen {
    PatientList = "Patient List",
    PatientChart = "Patient Chart",
    ProgressNote = "Progress Note",
    PatientDetails = "Patient Details",
    Rounding = "Rounding",
    RvuDashboard = "Rvu Dashboard",
    ComplianceDashboard = "Compliance Dashboard",
    Dashboard = "Dashboard",
};

export default class AuditLogService extends CommonApi {

    WriteLog = async (request: any) => {
        return await this.post(endpoints.WRITE_LOG, request)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return error.response.data;
            });
    }
    GetAuditLogPaging = async (filter: AuditLogFilterModel): Promise<PageResponse<AuditLog>> => {
        return await this.post(endpoints.GET_AUDIT_LOGS, filter)
            .then(response => {
                return response.data;
            }).catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }
}
