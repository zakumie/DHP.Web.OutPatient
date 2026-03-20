import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { useService } from "contexts/ServicesContext";

import HealthGorillaService, {
  IRetrieveHGPatientDataRequest,
  ICreateHGPatientRequest,
  IP360PatientResponse,
  isP360Completed
} from "services/HealthGorillaService";

import { Severity } from '../../components/notifications/GeneralSnackBar';

export function useHealthGorilla() {
  const { t } = useTranslation();
  const globalInfo = useGlobalContext();

  const [isLoading, setLoading] = useState<boolean>(false);

  // service
  const healthGorillaService = useService(HealthGorillaService);

  const createHGPatient = async (patientId:string):Promise<any> => {    
    setLoading(true);

    const healthGorillaRequest: ICreateHGPatientRequest = {
      patientId: patientId as string
    }
    const result = await healthGorillaService.createHealthGorillaPatient(healthGorillaRequest);

    setLoading(false);

    if(result.length) {
      // show succes
      globalInfo?.setSeverityType(Severity.Success);
      globalInfo?.setNotificationMessage(t('healthgorilla.messages.patientcreatesuccess'));
      // return the response
      return result;
    } else {
      globalInfo?.setSeverityType(Severity.Error);
      globalInfo?.setNotificationMessage(t('healthgorilla.messages.patientcreatefail'));
    }
  }

  const queueP360PatientData = async (patientId:string, healthGorillaId:string):Promise<boolean> => {
    setLoading(true);

    const requestFilter:IRetrieveHGPatientDataRequest = {
      patientId: patientId,
      hgPatientId: healthGorillaId
    }
    const didQueueSuccess = await healthGorillaService.queueHealthGorillaP360Patient(requestFilter);

    if (didQueueSuccess) {
      globalInfo?.setSeverityType(Severity.Success);
      globalInfo?.setNotificationMessage(t('healthgorilla.messages.queuedpatientretrieve'));
    } else {
      globalInfo?.setSeverityType(Severity.Error);
      globalInfo?.setNotificationMessage(t('healthgorilla.messages.queuedpatientretrievefail'));
    }

    setLoading(false);
    return didQueueSuccess;
  }

  const importP360PatientBunchData = async (patientId:string, healthGorillaId:string):Promise<void> => {
    setLoading(true);

    // show wait info
    globalInfo?.setSeverityType(Severity.Info);
    globalInfo?.setNotificationMessage(t('healthgorilla.messages.patientimportprocess'));

    const requestFilter:IRetrieveHGPatientDataRequest = {
      patientId: patientId,
      hgPatientId: healthGorillaId
    }
    const labsAddFilter:IRetrieveHGPatientDataRequest = {
      patientId: patientId,
      hgPatientId: healthGorillaId,
      hgDiagnosticReportType: 'LAB'
    }
    const radiologiesAddFilter:IRetrieveHGPatientDataRequest = {
      patientId: patientId,
      hgPatientId: healthGorillaId,
      hgDiagnosticReportType: 'RAD'
    }

    const [labsResponse,
      diagnosticsResponse,
      radiologiesReposnse,
      allergiesResponse,
      medicationsResponse,
      immunizationResponse,
      documentsResponse] = await Promise.all([
      healthGorillaService.addHealthGorillaDiagnosticData(labsAddFilter),
      healthGorillaService.addHealthGorillaProblemsData(requestFilter),
      healthGorillaService.addHealthGorillaDiagnosticData(radiologiesAddFilter),
      healthGorillaService.addHealthGorillaAllergiesData(requestFilter),
      healthGorillaService.addHealthGorillaMedicationsData(requestFilter),
      healthGorillaService.addHealthGorillaImmunizationData(requestFilter),
      healthGorillaService.addHealthGorillaAllDocumentReference(requestFilter)
    ]);

    if(
      // labsResponse &&
      diagnosticsResponse &&
      // radiologiesReposnse &&
      allergiesResponse &&
      medicationsResponse &&
      immunizationResponse &&
      documentsResponse
    ) {
      // show succes
      globalInfo?.setSeverityType(Severity.Success);
      globalInfo?.setNotificationMessage(t('healthgorilla.messages.patientretrievesuccess'));
    }

    setLoading(false);
  }

  useEffect(() => {
    if (isLoading) {
        if (!document.getElementById("overlay")) {
            var div = document.createElement("div");
            div.className += "overlay";
            div.id = "overlay"
            document.body.appendChild(div);
        }            
    } else {
        var overlayDiv = document.getElementById("overlay");
        if (overlayDiv)
            document.body.removeChild(overlayDiv);
    }
  }, [isLoading]);

  return {
    createHGPatient,
    queueP360PatientData,
    importP360PatientBunchData,
    isLoading
  }
}