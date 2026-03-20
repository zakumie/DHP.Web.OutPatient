import { AxiosError } from 'axios';
import moment from 'moment';
import { GenericResult, GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import { toUTCMidnight } from '../helpers/GlobalHelper';
import { IdentityResult } from './AdministrationService';
import CommonApi from './CommonApi';
import configData from './endpoints.json'

export type Encounter = {
  encounterId: string,
  dos: Date,
  encounterTypeRefId: number,
  encounterType: string,
  encounterStatusRefId: number,
  encounterStatus: EncounterStatus,
  patientId: string,
  patientName: string,
  providerId: string,
  providerName: string,
  providerOrgName: string,
  providerSuffix?: string,
  providerPrefix?: string,
  orgId?: string,
  orgName?: string,
  admissionId?: string,
  admissionDate?: Date,
  dischargeDate?: Date,
  docTypeRefId?: number,
  docType?: string,
  visitTypeRefId?: number,
  visitType?: string,
  errorStatusReasonRefId?: number,
  errorStatusReason?: string,
  statusNote?: string,  
  signatureProviderId?: string,
  signatureUrl?: string,
  signedDate?: Date,
  signatureFirstName?: string,
  signatureLastName?: string,
  signatureNPINumber?: string,
  coSignatureProviderId?: string,
  coSignatureUrl?: string,
  coSignedDate?: Date,
  coSignatureFirstName?: string,
  coSignatureLastName?: string,
  coSignatureNPINumber?: string,
  coSignedTotalTimeSpent?: number,
  encounterNum: number,
  signedDocumentUrl: string,
  location?: string,
}

export enum EncounterStatus {
  Open = 'Open',
  Closed = 'Closed',
}

export interface EncounterOptions {
    requiredPermissions: {
        view: string
    },
    waitingPeriodDaysAfterNoteSign?: number,
}

export type EncounterRequest = {
  dos: Date | null,
  patientId: string | null,
  providerId: string | null,
  encounterStatusId: string | null,
  encounterTypeId: string | null,
  notificationid: string | null,
  orgid: string | null,
  visitTypeId?: string | null,
  errorStatusReasonId?: string | null,
  statusNote?: string | null,
  applyTemplateStrategy?: boolean | null,
}

export type UpdateEncounterRequest = {
  dos: Date | null,
  provideruserid: string | null,
  encounterStatusId: string | null,
  encounterTypeId: string | null,
  errorStatusReasonId: string | null,
  statusNote: string | null
}

export type EncounterFilter = {
  dos?: Date | null,
  encounterType?: string,
  admissionId?: string | null,
  encounterStatus?: EncounterStatus,
  patientId?: string,
  providerId?: string,
  orgId?: string,
  providerOrgId?: string,
  userId?: string,
  maxReturnedRecords?: number,
  fromDate?: Date,
  toDate?: Date,
  fromSignedDateTime?: Date | null,
  toSignedDateTime?: Date | null,
  isPhysicanGroupFiltering?: boolean;
}

export type TotalEncounterResponse = {
  totalEncounters: number
}
export type EncounterStatusUpdateRequest = {
  statusId: number
}

export type BillingEncounter = {
  encounterNum: number,
  patientMrn: number,
  patientFullName: string,
  patientDob: Date,
  patientType: string,
  patientId: string,
  encounterId: string,
  facilityId: string,
  facilityCode: string,
  facilityName: string,
  dos: Date,
  signedDateTime: Date,
  encounterType: string,
  procedureCodes: string,
  isAddendum: boolean,
  providerFullName: string,
  providerNPI: string,
  providerHospitalCode: string | null,
  patientSsn: string | null,
  resourceId: string | null
  providerId?: string,
  isLastSigned: boolean,
}

export type EncounterTypeModel = {
  id: number,
  value: string,
  isDisabled: boolean,
  availableDate?: Date,
  waitingPeriodDays?: number
}

export type EncounterTypesMapping = {
  id: number,
  typeId: number
}

export default class EncounterService extends CommonApi {
  GetEncounterById = async (id: string, throwOnError = false): Promise<Encounter> => {
    return await this.get(`${configData.GET_ENCOUNTER}/${id}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        if (throwOnError) {
          throw new Error('Error fetching encounter', { cause: error });
        }

        return null;
      });
  }

  CreateEncounter = async (encounter: EncounterRequest): Promise<GenericResult> => {
    encounter.dos = toUTCMidnight(encounter.dos!);
    return await this.post(configData.POST_ENCOUNTER, encounter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  CloneEncounterFromPatient = async (fromOrg: string, toOrg: string, fromPatientId: string, toPatientId: string): Promise<GenericResult> => {
    return await this.post(`${configData.POST_CLONE_ENCOUNTER_BY_PATIENT}/${fromOrg}/${toOrg}/${fromPatientId}/${toPatientId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetEncounters = async (filter: EncounterFilter, throwOnError = false): Promise<Encounter[]> => {
    if (filter.dos)
      filter.dos = toUTCMidnight(filter.dos);
      
    return await this.get(configData.GET_ENCOUNTERS, filter).then(response => {
      return response.data?.length > 0 ? response.data : null;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        if (throwOnError) {
          throw error;
        }

        return null;
      });
  }

  GetExistingEncounters = async (filter: EncounterFilter, throwOnError = false): Promise<Encounter[]> => {
    if (filter.dos)
      filter.dos = toUTCMidnight(filter.dos);
      
    return await this.get(configData.GET_EXISTING_ENCOUNTERS, filter).then(response => {
      return response.data?.length > 0 ? response.data : null;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        if (throwOnError) {
          throw error;
        }

        return null;
      });
  }

  GetMostRecentSignedEncounters = async (patientId: string): Promise<Encounter[]> => {
    try {
      const response = await this.get(`${configData.GET_MOST_RECENT_SIGNED_ENCOUNTERS}/${patientId}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Error fetching most recent signed encounters', { cause: error });
    }
  }

  GetMostRecentSignedEncounter = async (patientId: string): Promise<Encounter | null> => {
    try {
      const response = await this.get(`${configData.GET_MOST_RECENT_SIGNED_ENCOUNTER}/${patientId}`);
      return response.data ? response.data : null;
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return null;
      }

      throw new Error('Error fetching most recent signed encounter', { cause: error });
    }
  }

  GetEncounterByExistingEncounterId = async (id: string, dos: Date | null, isPhysicanGroupFiltering?:boolean): Promise<Encounter[]> => {
    const utcDosString = moment.utc(toUTCMidnight(dos!)).format('YYYY-MM-DD');
    return await this.get(`${configData.GET_ENCOUNTERS}/${id}?dos=${utcDosString}&isPhysicanGroupFiltering=${isPhysicanGroupFiltering}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  UpdateEncounter =  async (id: string, encounter: UpdateEncounterRequest): Promise<IdentityResult> => {
    encounter.dos = toUTCMidnight(encounter.dos!);
    return await this.put(`${configData.PATCH_ENCOUNTER}/${id}`, encounter)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetEncounterCount = async (filter: EncounterFilter): Promise<TotalEncounterResponse> => {
    if (filter.dos)
      filter.dos = toUTCMidnight(filter.dos);
      
    return await this.get(configData.GET_ENCOUNTERCOUNT, filter).then(response => {
      return response.data;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  UpdateEncounterStatus =  async (id: string, statusRequest: EncounterStatusUpdateRequest): Promise<IdentityResult> => {
    return await this.patch(`${configData.PATCH_ENCOUNTERSTATUS}/${id}`, statusRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetBillingEncounters = async (filter: EncounterFilter): Promise<BillingEncounter[]> => {
    if (filter.dos)
      filter.dos = toUTCMidnight(filter.dos);

    return this.get(configData.GET_ENCOUNTERS_BILLING_ENCOUNTERS, filter)
      .then(response => {
        return response.data;
      })
      .catch((_) => {
        return null;
      });
  }

  GetSignEncounters = async (filter: EncounterFilter): Promise<BillingEncounter[]> => {
    return this.get(configData.GET_ENCOUNTERS_SIGN_ENCOUNTERS, filter)
      .then(response => {
        return response.data;
      })
      .catch((_) => {
        return null;
      });
  }

  DeleteEncounter = async (encounterId: string, throwOnError = false) => {
    try {
      const { data } = await this.delete(`${configData.DELETE_ENCOUNTERS_ENCOUNTER}/${encounterId}`)
      return data;
    } catch (error: any) {
      if (throwOnError) {
        throw new Error('Error deleting encounter', { cause: error });
      }

      return GetErrorsInfoFromException(error);
    }
  }

  GetEncounterTypes = async (patientId: string): Promise<EncounterTypeModel[]> => {
    try {
      const response = await this.get(`${configData.GET_ENCOUNTERTYPES}/${patientId}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Error fetching encounter types', { cause: error });
    }
  }

  static getEncounterOptions(jsonString: string): EncounterOptions | undefined {
    try {
      const options = JSON.parse(jsonString) as EncounterOptions;
      
      // To avoid human error, ensure the property is a number if it exists
      if (Object.hasOwn(options, 'waitingPeriodDaysAfterNoteSign') && 
          typeof options.waitingPeriodDaysAfterNoteSign !== 'number') {
        options.waitingPeriodDaysAfterNoteSign = Number(options.waitingPeriodDaysAfterNoteSign);
      }
      
      return options;
    } catch (e) {
      console.error(`Error parsing encounter options: ${jsonString}`, e);
      return undefined;
    }
  }
}