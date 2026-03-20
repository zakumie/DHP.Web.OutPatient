import { AxiosError } from 'axios';
import { GenericResult, GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import CommonApi from './CommonApi';
import configData from './endpoints.json';

export interface IPatientDocument {
  id: string,
  documentType: string,
  dataSourceId: string,
  note: string,
  recordedDate: Date,
  aiSyncDocStatus?: number
}

export interface IExportHGPatientDocumentRequest {
  hgdocumentReferenceId: string,
  documentId?: string
}

export interface IRetrieveHGPatientDataRequest {
  hgPatientId: string,
  patientId: string,
  hgDiagnosticReportType?: 'LAB' | 'RAD'
}

export interface ICreateHGPatientRequest {
  patientId: string,
  isShareBack?: boolean
}

export interface IHGPatientCreateBundleRequest {
  patientId: string,
  encounterId: string
}

export type TP360PatientResponseParameter = {
  name: string,
  valueBoolean: boolean | null,
  valueInteger: number | null
}

export type TP360PatientResponseResource = {
  resourceType: string,
  parameter: TP360PatientResponseParameter[] | null,
  meta?: any | null,
  type?: string | null,
  entry?: any[] | null
}

export type TP360PatientResponseEntry = {
  resource: TP360PatientResponseResource
} 

export interface IP360PatientResponse {
  resourceType: string,
  type: string,
  entry: TP360PatientResponseEntry[]
}

export const isP360Completed = (result:IP360PatientResponse):boolean => {
  if (!result?.entry?.length) return false;

  const parametersResource = result.entry.find((entry: TP360PatientResponseEntry) => {
    return entry.resource.resourceType === 'Parameters'
  });

  if (!parametersResource?.resource.parameter?.length) return false;

  const inProgressParameter = parametersResource.resource.parameter.find((parameter: TP360PatientResponseParameter) => {
    return parameter.name === 'inProgress'
  });

  return inProgressParameter?.valueBoolean === false;
}

export default class HealthGorillaService extends CommonApi {

  createHealthGorillaPatient = async (filter: ICreateHGPatientRequest): Promise<any> => {
    return await this.get(configData.CREATE_HEALTH_GORILLA_PATIENT, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  queueHealthGorillaP360Patient = async (filter: IRetrieveHGPatientDataRequest): Promise<boolean> => {
    return await this.get(configData.GET_QUEUE_HEALTH_GORILLA_P360_PATIENT, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  // ======================================= //
  // Health Gorilla Documents
  // ======================================= //
  exportHealthGorillaPatientPDF = async (filter: IExportHGPatientDocumentRequest): Promise<ArrayBuffer> => {
    return await this.getWithBlob(configData.GET_HEALTH_GORILLA_DOCUMENT_PDF, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }
  getPatientDocuments = async (patientId: string, dataSource?:string): Promise<IPatientDocument[]> => {
    return await this.get(`${configData.POST_PATIENT_DOCUMENT_BY_DATASOURCE}/${patientId}`, { "dataSource": dataSource ?? "" })
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  // ======================================= //
  // Health Gorilla Add Data to Aarista
  // ======================================= //
  addHealthGorillaDiagnosticData = async (filter: IRetrieveHGPatientDataRequest): Promise<GenericResult> => {
    return await this.get(configData.GET_HEALTH_GORILLA_ADD_DIAGNOSTIC, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  addHealthGorillaProblemsData = async (filter: IRetrieveHGPatientDataRequest): Promise<GenericResult> => {
    return await this.get(configData.GET_HEALTH_GORILLA_ADD_CONDITIONS, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  addHealthGorillaAllergiesData = async (filter: IRetrieveHGPatientDataRequest): Promise<GenericResult> => {
    return await this.get(configData.GET_HEALTH_GORILLA_ADD_ALLERGIES, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  addHealthGorillaMedicationsData = async (filter: IRetrieveHGPatientDataRequest): Promise<GenericResult> => {
    return await this.get(configData.GET_HEALTH_GORILLA_ADD_MEDICATIONS, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  addHealthGorillaImmunizationData = async (filter: IRetrieveHGPatientDataRequest): Promise<GenericResult> => {
    return await this.get(configData.GET_HEALTH_GORILLA_ADD_IMMUNIZATION, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  addHealthGorillaAllDocumentReference = async (filter: IRetrieveHGPatientDataRequest): Promise<GenericResult> => {
    return await this.get(configData.GET_HEALTH_GORILLA_ADD_DOCUMENT_REFERENCE, filter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  // ======================================= //
  // Health Gorilla PATIENT BUNDLE CREATE
  // ======================================= //
  createHealthGorillaPatientBundle = async (parameters: IHGPatientCreateBundleRequest): Promise<GenericResult> => {
    return await this.post(`${configData.POST_HEALTH_GORILLA_PATIENT_CREATE_BUNDLE}?patientId=${parameters.patientId}&encounterId=${parameters.encounterId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
}