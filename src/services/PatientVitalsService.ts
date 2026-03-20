import { GenericResult, GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { IdentityResult } from "./AdministrationService";
import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'

export type PatientVital = {
    createdBy: string
    createdDate: string
    dataSource: string
    dataSourceId: number
    deviceId: string
    deviceName: string
    diastolicValue: number | null
    id: string
    method: string
    patientId: string
    patientVitalWarnings: string[]
    recordedBy: string
    recordedDate: string
    systolicValue: number | null
    type: string
    typeRefId: number
    unit: string
    unitRefId: number
    updatedBy: string
    updatedDate: string
    value: number
}

export interface VitalRangeTemplate {
    id: string,
    name: string,
    isCustom: boolean,
    fromTemplateId: string | null,
    typeRefId: number,
    vitalRanges: VitalRange[]
}
export interface VitalRangeTemplateRequest extends VitalRangeTemplate {
    createNewTemplate: boolean,
    patientId: string,
    useTemplate: boolean,
    applyTemplate: boolean
}

export type VitalRange = {
    color: string
    highValue: number
    id: string | null
    lowValue: number
    refType: string | null
    refValue: string | null
    typeRefId: number,
    isCustom: boolean,
    fromTemplateId: string | null,
    notificationSeverity: number | null,
    vitalLabelRefId: number,
    vitalLabel: string,
    notificationAssessment: string,
    templateId: string | null
}

export type ApplyVitalTemplateRequest = {
    templateId: string | null,
    typeRefId: number,
    patientId: string
}

export enum VitalSignType
{
    BloodPressure = 2707,
    BloodSugar = 2708,
    HeartRate = 2710,
    Height = 2714,
    OxygenSaturation = 2712,
    PainLevel = 2715,
    Respiration = 2711,
    Temperature = 2709,
    Weight = 2713
}

export default class PatientVitalsService extends CommonApi {

    GetPatientVitalsById = async (id: string, startDate?: Date, endDate?: Date): Promise<PatientVital[]> => {

        return await this.get(`${endpoints.GET_PATIENT_VITALS}/${id}`, {
            "recordedStartDateTime": startDate,
            "recordedEndDateTime": endDate,
        }).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })

    }

    GetPatientVitalsByType = async (id: string, startDate: Date | null, endDate: Date | null, type: VitalSignType): Promise<PatientVital[]> => {

        return await this.get(`${endpoints.GET_PATIENT_VITALS}/${id}`, {
            "type": type,
            "recordedStartDateTime": startDate,
            "recordedEndDateTime": endDate,
        }).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })

    }

    GetVitalsByPatientId = async (id: string) => {

        return await this.get(`${endpoints.GET_VITALS_OF_PATIENT}/${id}`).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })

    }

    GetPatientVitalRangesByPatientId = async (id: string): Promise<VitalRange[]> => {
        return await this.get(`${endpoints.GET_PATIENT_VITAL_RANGES_BY_PATIENT_ID}/${id}`).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })      
    }

    GetPatientVitalRangeTemplatesByTypeId = async (id: number,patientId: string): Promise<VitalRangeTemplate[]> => {
        return await this.get(`${endpoints.GET_PATIENT_VITAL_RANGE_TEMPLATES_BY_TYPE_ID}/${id}/${patientId}`).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })      
    }

    CreatePatientVitalRangeTemplate = async (vitalRangeTemplateRequest: VitalRangeTemplateRequest) : Promise<GenericResult> => {
        return await this.post(`${endpoints.POST_VITAL_RANGE_TEMPLATE}`, vitalRangeTemplateRequest)
          .then(response => {
            return response.data;
          })
          .catch((error: any) => {
            return GetErrorsInfoFromException(error);
          });
      }

    ApplyVitalRangeTemplate = async (vitalRangeApplyTemplateRequest: ApplyVitalTemplateRequest) : Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_APPLY_VITAL_RANGE_TEMPLATE}`, vitalRangeApplyTemplateRequest)
          .then(response => {
            return response.data;
          })
          .catch((error: any) => {
            return GetErrorsInfoFromException(error);
          });
    }

    PostPatientVital = async (vitalData: any, throwOnError = false) => {
        return await this.post(`${endpoints.POST_PATIENTVITALS}`, vitalData)
            .then(response => {return true;})
            .catch((error) => {
                if(throwOnError) {
                    throw error;
                }

                return false;
            });
    }

    DeletePatientVital = async (patientVitalId: string): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.DELETE_PATIENT_VITAL}/${patientVitalId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        } 
}