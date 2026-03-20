import { AxiosError } from 'axios';
import moment from 'moment';
import { GenericResult, GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import { IdentityResult } from './AdministrationService';
import CommonApi from './CommonApi';
import configData from './endpoints.json'
import { Order } from './OrderService';
import { PatientTagModel } from './TagService';
import { PatientValidAcoModel } from './PatientAcoService';
import { ChatItem, StickyNoteItem } from './ProviderChatService';

export type AdmissionFilter = {
  patientId?: string,
  orgId?: string,
  dos?: Date,
  maxReturnedRecords?: number
}

export type Admission = {
  id: string,
  personOrgId: string,
  personId: string,
  orgId: string,
  orgName: string,
  admissionDate: Date,
  dischargeDate: Date | null,
  estDischargeDate: Date,
  isReadmission: boolean,
  isRespiteCareAdmission: boolean,
  respiteCareApproxDaysRefId: number | null,
  respiteCareApproxDays: string | null,
  referringLocationTypeRefId: number,
  referringLocationType: string | null,
  referringLocation: string | null,
  roomNumber: string | null,
  careTypeRefId: number,
  careType: string | null,
  careTypeHistories: CareTypeHistoryItem[],
  codeStatuses: (AdmissionCodeStatus)[],
  admissionReasons: (AdmissionReason)[],
  admissionCodeStatusReasons: (AdmissionCodeStatusReason)[],
  dischargeDispositionRefId: number,
  dischargeDisposition?: string,
  dod?: Date | null,
  dodrefId?: number | null,
  dodType?: string,
  dischargeProviderId: string | null,
  dischargeProviderLicNum?: string | null,
  dischargeProviderSigUrl?: string | null,
  dischargeProviderSigDate?: Date | null,
  wasCoronerContacted?: boolean | null,
  wasAutopsyPerformed?: boolean | null,
  wasCauseOfDeathDetermined?: boolean | null,
  dischargeTobaccoUseRefId?: number | null,
  dischargeTobaccoUse?: string,
  dischargePregnancyStatusRefId?: number | null,
  dischargePregnancyStatus?: string,
  mannerOfDeathRefId?: number | null,
  mannerOfDeath?: string,
  transferReason?: string | null,
  significantConditions?: string | null,
  immediateCod?: string | null,
  immediateCodDesc?: string,
  immediateCodOnset?: number | null,
  immediateCodOnsetUnitRefId?: number | null,
  immediateCodOnsetUnit?: string,
  underlyingCod1?: string | null,
  underlyingCod1Desc?: string,
  underlyingCod1Onset?: number | null,
  underlyingCod1OnsetUnitRefId?: number | null,
  underlyingCod1OnsetUnit?: string,
  underlyingCod2?: string | null,
  underlyingCod2Desc?: string,
  underlyingCod2Onset?: number | null,
  underlyingCod2OnsetUnitRefId?: number | null,
  underlyingCod2OnsetUnit?: string,
  underlyingCod3?: string | null,
  underlyingCod3Desc?: string,
  underlyingCod3Onset?: number | null,
  underlyingCod3OnsetUnitRefId?: number | null,
  underlyingCod3OnsetUnit?: string,
  providerName?: string,
  location?: string | undefined,
  dataSource?: string | undefined,
  dataSourceId?: number | null,
  unit: string | undefined,
  floor: string | undefined,
  bed: string | undefined,
  dischargeActionCode: string | undefined,
  dischargeToLocationType: string | undefined,
  dischargeToLocationName?: string | null,
  leaveEffectiveDate?: Date | null,
  returnFromLeaveDate?: Date | null
}

export type AdmissionCodeStatus = {
  id?: string | null,
  admissionId?: string | null,
  admissionCodeStatusRefId: number,
  admissionCodeStatusDesp: string | null,
  additionalNote: string | null,
  createdDate: Date | null,
  createdBy: string | null
}

export type AdmissionReason = {
  id?: string | null,
  admissionId?: string | null,
  admissionReasonRefId: number,
  admissionReasonDesp: string | null,
  otherValue: string | null,
  createdDate: Date | null,
  createdBy: string | null
}

export type AdmissionCodeStatusReason = {
  admissionId?: string | null,
  admissionCodeStatusDesp: string | null,
  additionalNote: string | null,
  admissionReasonDesp: string | null,
  otherValue: string | null
}

export type AdmissionRequest = {
  admissiondate: Date | null,
  patientid: string,
  userorgid: string | null,
  estdischargedate: Date | null,
  isreadmission: boolean,
  isrespitecareadmission: boolean,
  respitecareapproxdaysid?: number | null,
  referringlocationtypeid?: number,
  referringlocation: string | null,
  roomnumber: string | null,
  caretypeid?: number,
  admissioncodestatuses: (AdmissionCodeStatus)[],
  admissionreasons: (AdmissionReason)[],
  dataSource: string | null,
  dataSourceId?: number | null,
  unit: string | null,
  floor: string | null,
  bed: string | null,
  leaveEffectiveDate?: Date | null,
  returnFromLeaveDate?: Date | null
}

export type TotalAdmissionResponse = {
  totalAdmissions: number
}

export type DischargeRequest = {
  dischargeActionCodeRefId: number,
  dischargeDate: Date,
  dod?: Date | null,
  dodrefId?: number | null,
  dischargeProviderLicNum?: string | null,
  dischargeProviderSigUrl?: string | null,
  dischargeProviderSigDate?: Date | null,
  wasCoronerContacted?: boolean | null,
  wasAutopsyPerformed?: boolean | null,
  wasCauseOfDeathDetermined?: boolean | null,
  dischargeTobaccoUseRefId?: number | null,
  dischargePregnancyStatusRefId?: number | null,
  mannerOfDeathRefId?: number | null,
  transferReason?: string | null,
  significantConditions?: string | null,
  immediateCod?: string | null,
  immediateCodOnset?: number | null,
  immediateCodOnsetUnitRefId?: number | null,
  underlyingCod1?: string | null,
  underlyingCod1Onset?: number | null,
  underlyingCod1OnsetUnitRefId?: number | null,
  underlyingCod2?: string | null,
  underlyingCod2Onset?: number | null,
  underlyingCod2OnsetUnitRefId?: number | null,
  underlyingCod3?: string | null,
  underlyingCod3Onset?: number | null,
  underlyingCod3OnsetUnitRefId?: number | null,
  dischargeToLocationTypeRefId?: number | null,
  dischargeToLocationName?: string | null
  dataSource?: string | null,
}

export type CoDReason = {
  conceptCode: string,
  preferredConceptName: string
}

export type DischargeDispositionDetails = {
  requiresDeathInfo: boolean,
  requiresTransferInfo: boolean,
  description: string
}

export type EncounterDetails = {
  providerfirstname: string,
  providerlastname: string,
  encountertype: string,
  encountertyperefid: number,
  encounterstatusrefid: number,
  dos: Date,
  signed: boolean,
  encounterid: string,
  provideruserid?: string,
  daystodos: number
}

export interface PatientBaseInfo {
  patientid: string,
  patientname: string,
  addmissionid: string,
  encounterTypeRefId?: number | null,
  providerId?: string,
}

export type OrdersInfo = {
  ordersTotal: number,
  systemGeneratedOrdersTotal: number
}

export type PatientInfo = {
  patientid: string,
  opennotifications: number,
  roomnumber: number,
  patientname: string,
  patientfirstname: string,
  patientlastname: string,
  patientdob: string;
  stratification?: PatientStratificationModel,
  caretype: string,
  addmissionid: string,
  admitdate: Date,
  admitreason: string,
  lastseenbyme: EncounterDetails | null,
  lastseenbyphysician: EncounterDetails | null,
  lastseenbyapp: EncounterDetails | null,
  lastseenbyphysiciandaystodos: number | null,
  lastseenbyappdaystodos: number | null,
  lastseenbymedaystodos: number | null,
  newpatient: boolean,
  lastdischarged: Date | null,
  pcpname: string,
  notcontractedpatient: boolean | null,
  ccmconsented: boolean | null,
  ccmConsentStatusRefId: number | null,
  ccmconsentstatuses: Record<string, number>,
  severity: number,
  schedulednotifications: ScheduledNotification[],
  schedulednotificationstatus: ScheduledNotificationStatus,
  healthGorillaId?: string | null,
  insurancehospice: boolean,
  acoOrgs?: PatientValidAcoModel[],
  patientTags: PatientTagModel[],
  leaveeffectivedate: Date | null,
  returnfromleavedate: Date | null,
  stickyNotes: StickyNoteItem
}

export type PatientStratificationModel = {
  id: string;
  orgId: string;
  createdDate: Date;
  triggeringEntityId: string | null;
  encounterId: string | null;
  personId: string;
  comments?: string | null;
  severity: number;
  statusRefId: number;
  status?: string | null;
  appointmentDate?: Date | null;
  firstName?: string | null;
  lastName?: string | null;
  providerOrgId?: string | null;
  isEncounterEligableToClearNotification: boolean
}

export type SeverityModel = {
  id: string;
  severity: number;
  isEncounterEligableToClearNotification: boolean
}

export type ScheduledNotification = {
  notificationid: string;
  patientid: string;
  name: string | null;
  visittyperefid: number | null;
  scheduledfor: Date;
  providerfirstname: string;
  providerlastname: string;
}

export type PatientListFilterModel = {
  orgid: string,
  filteroption: string,
  userTimeZone: string,
}

export type QualityIndicatorInfo = {
  functionId: string,
  total: number,
  variation: number
}

export type AdmissionCensusSummary = {
  entirefacilitycensuspatientstotal: number,
  ltcpatientstotal: number,
  snfpatientstotal: number,
  alfpatientstotal: number,
  outpatientstotal: number,
  consultcardiologytotal: number,
  consultnephrologytotal: number,
  consultwoundcaretotal: number,
  consultpsychtotal: number,
  critialtotal: number,
  stabletotal: number,
  urgenttotal: number,
  entirefacilitycensuspatientsvariation: number,
  outpatientsvariation: number,
  ltcpatientsvariation: number,
  snfpatientsvariation: number,
  alfpatientsvariation: number,
  consultcardiologyvariation: number,
  consultnephrologyvariation: number,
  consultwoundcarevariation: number,
  consultpsychvariation: number,
  critialvariation: number,
  stablevariation: number,
  urgentvariation: number,
  qualityindicators: QualityIndicatorInfo[] | null,
  ccminsuranceverifiedpatientstotal: number,
  ccminsuranceverifiedpatientsvariation: number,
  ilfpatientstotal: number,
  ilfpatientsvariation: number,
  ltacpatientstotal: number,
  ltacpatientsvariation: number,
  icfpatientstotal: number,
  icfpatientsvariation: number,
  grouphomepatientstotal: number,
  grouphomepatientsvariation: number,
  prtcpatientstotal: number,
  prtcpatientsvariation: number,
  consultpracticetypetotal: Record<any, number>,
}

export enum ScheduledNotificationStatus {
  TODAY_EXISTS,
  FUTURE_ONLY,
  PAST_EXISTS,
  NONE
}

// Care Type History

export type CareTypeHistoryItem = {
  id: number;
  admissionId: string;
  organizationId: string;
  careTypeRefId: number;
  effectiveFromDate: Date;
  effectiveToDate: Date | null;
  createdDate: Date;
  createdBy: string;
  updatedDate: Date | null;
  updatedBy: string | null;
}

export type CareTypeHistoryItemRequest = {
  admissionId: string;
  organizationId: string;
  careTypeRefId: number;
  effectiveFromDate: Date;
  effectiveToDate: Date | null;
  createdBy: string;
}

export type CareTypeBulkUpdateRequest = {
  admissionId: string;
  existingCareTypeHistoryItems: CareTypeHistoryItem[];
  newCareTypeHistoryItems: CareTypeHistoryItemRequest[];
  careTypeHistoryItemsToDelete: number[];
}

export default class AdmissionService extends CommonApi {

  IsUserAdmitted = async (userId: string, filter?: AdmissionFilter): Promise<boolean> => {
    return await this.get(`${configData.GET_ISADMITTED_BY_USERID}/${userId}`, filter)
      .then(_ => {
        return true;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return false;
      });
  }
  GetAdmissionById = async (id: string): Promise<Admission> => {
    return await this.get(`${configData.GET_ADMISSION}/${id}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetAdmissionsByPatientId = async (id: string): Promise<Admission[]> => {
    return await this.get(`${configData.GET_ADMISSIONS_BY_PATIENT}/${id}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }
  GetValidAdmission = async (patientId: string, orgId?: string|null, dos?: Date) => {
        const listAdmissByPatient = await this.GetAdmissionsByPatientId(patientId!);
        const admission = listAdmissByPatient.find(p => p.orgId === orgId
                                                          && moment(dos).toDate() >= moment.utc(p.admissionDate).local().startOf('day').toDate()
                                                          && (!p.dischargeDate || moment(dos).toDate() < moment.utc(p.dischargeDate).local().endOf('day').toDate())
                                                      );
        return admission;
  }
  GetAdmittedPatients = async (filter: PatientListFilterModel, ignoreCache: boolean): Promise<PatientInfo[]> => {
    const getScheduledAppointmentStatusEnum = (scheduledNotifications: ScheduledNotification[]) => {
      if (scheduledNotifications.length === 0) {
        return ScheduledNotificationStatus.NONE
      }
      let color = ScheduledNotificationStatus.PAST_EXISTS
      for (const notification of scheduledNotifications) {
        if (moment(notification.scheduledfor).isSame(new Date(), 'day')) {
          return ScheduledNotificationStatus.TODAY_EXISTS
        }
        if (moment(notification.scheduledfor).isAfter(new Date(), 'day')) {
          color = ScheduledNotificationStatus.FUTURE_ONLY
        }
      }
      return color
    }
    return await this.get(`${configData.GET_ADMITTED_PATIENTS}`, filter, ignoreCache)
      .then(response => {
        return response.data.map((patientInfo: PatientInfo) => {
          return {
            ...patientInfo,
            severity: patientInfo.stratification?.severity ?? 0,
            newpatient: patientInfo.lastseenbyme === null && patientInfo.lastseenbyapp === null && patientInfo.lastseenbyphysician === null,
            schedulednotificationstatus: getScheduledAppointmentStatusEnum(patientInfo.schedulednotifications)
          }
        });
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  CreateAdmission = async (admission: AdmissionRequest): Promise<IdentityResult> => {
    return await this.post(configData.CREATE_ADMISSION, admission)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  UpdateAdmission = async (id: string, admission: AdmissionRequest): Promise<IdentityResult> => {
    return await this.put(`${configData.UPDATE_ADMISSION}/${id}`, admission)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetAdmissions = async (filter?: AdmissionFilter): Promise<Admission[]> => {
    return await this.get(configData.GET_ADMISSIONS, filter)
      .then((response) => {
        return response.data
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      })
  }

  GetAdmissionCount = async (filter: AdmissionFilter): Promise<TotalAdmissionResponse> => {
    return await this.get(configData.GET_ADMISSION_COUNT, filter).then(response => {
      return response.data;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  UpdateDischarge = async (id: string, discharge: DischargeRequest): Promise<IdentityResult> => {
    discharge.dischargeDate = moment.utc(discharge.dischargeDate).toDate();
    discharge.dod = discharge.dod ? moment.utc(discharge.dod).toDate() : null;
    discharge.dischargeProviderSigDate = discharge.dischargeProviderSigDate ? moment.utc(discharge.dischargeProviderSigDate).toDate() : null;

    return await this.patch(`${configData.UPDATE_DISCHARGE}/${id}`, discharge)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetFacilityCensus = async (facilityId: string): Promise<AdmissionCensusSummary> => {
    return await this.get(`${configData.GET_FACILITY_CENSUS}/${facilityId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetCodReasons = async (searchPhrase: string): Promise<CoDReason[]> => {
    return await this.get(`${configData.GET_COD_REASONS}?searchPhrase=${searchPhrase}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  PostPersonCareType = async (admissionId: string, careType: number) => {
    return this.post(`${configData.POST_PERSON_CARE_TYPE}/${admissionId}?type=${careType}`)
      .then((response) => { return response.data })
      .catch(error => { return false });
  }

  GetCareTypeHistoryByAdmissionId = async (admissionId: string): Promise<CareTypeHistoryItem[]> => {
    return await this.get(`${configData.GET_OPERATION_CARE_TYPE_HISTORY}/${admissionId}`)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
}

EditBulkCareTypeHistoryItems = async (careTypeBulkUpdateRequest: CareTypeBulkUpdateRequest): Promise<GenericResult> => {
    return await this.post(configData.POST_OPERATION_BULK_CARE_TYPE_HISTORY, careTypeBulkUpdateRequest)
        .then((response) => {
            return response.data
        })
        .catch(_ => {
            return null;
        })
}

}

const getDispositionDescription = (dispostion?: string) => {
  if (!dispostion)
    return '';

  const details: DischargeDispositionDetails = JSON.parse(dispostion);

  return details.description ?? '';
}

export { getDispositionDescription };