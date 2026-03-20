import { useGlobalContext } from 'hooks/useCustomContexts';
import { Severity } from 'components/notifications/GeneralSnackBar';
import { useCallback, useMemo } from 'react';

export const useSuccessAlert = (message: string = '') => {
    const globalInfo = useGlobalContext();
    return useCallback((internalMessage: string = '') => {
        globalInfo?.setSeverityType(Severity.Success);
        globalInfo?.setNotificationMessage(internalMessage || message);
    }, [globalInfo, message]);
}

export const useErrorAlert = (message: string = '') => {
    const globalInfo = useGlobalContext();
    return useCallback((internalMessage: string = '') => {
        globalInfo?.setSeverityType(Severity.Error);
        globalInfo?.setNotificationMessage(internalMessage || message);
    }, [globalInfo, message]);
}

export const useInfoAlert = (message: string = '') => {
    const globalInfo = useGlobalContext();
    return useCallback((internalMessage: string = '') => {
        globalInfo?.setSeverityType(Severity.Info);
        globalInfo?.setNotificationMessage(internalMessage || message);
    }, [globalInfo, message]);
}

export const useAlert = () => {
    const globalInfo = useGlobalContext();
    return useCallback((severity: Severity, message: string) => {
        globalInfo?.setSeverityType(severity);
        globalInfo?.setNotificationMessage(message);
    }, [globalInfo]);
}

export const useAlerts = () => {
    const globalInfo = useGlobalContext();

    const showAlert = useCallback((severity: Severity, message: string) => {
        globalInfo?.setSeverityType(severity);
        globalInfo?.setNotificationMessage(message);
    }, [globalInfo]);

    return useMemo(() => ({
        showError: (message: string) => showAlert(Severity.Error, message),
        showSuccess: (message: string) => showAlert(Severity.Success, message),
        showInfo: (message: string) => showAlert(Severity.Info, message),
        showWarning: (message: string) => showAlert(Severity.Warning, message),
    }), [useAlert]);
}