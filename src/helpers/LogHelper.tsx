import { AUDIT_LOG } from "constants/globalConstants";
import AuditLogService from "services/AuditLogService";

export const writeAuditLog = async (params: {
    userId: string;
    userEmail: string;
    facilityId: string;
    patientId?: string;
    screen: string;
}) => {
    const logsJson = sessionStorage.getItem(AUDIT_LOG);
    const logs = logsJson ? JSON.parse(logsJson) : {};

    const logKey = params.patientId ? `${params.screen}_${params.patientId}` : `${params.screen}_${params.facilityId}`;

    if (logs[logKey]) {
        return;
    }

    const auditLogService = new AuditLogService();
    await auditLogService.WriteLog({
        userId: params.userId,
        userEmail: params.userEmail,
        facilityId: params.facilityId,
        patientId: params.patientId,
        screen: params.screen
    });

    logs[logKey] = true;
    sessionStorage.setItem(AUDIT_LOG, JSON.stringify(logs));
}
