import CommonApi from "./CommonApi";
import endpoints from './endpoints.json';
import { IdentityResult } from "./AdministrationService";
import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";

export type PatientLabResultDetail = {
    id: string,
    patientLabResultId: string,
    effectiveDateTime: string,
    issuedDateTime: string,
    panelName: string,
    resultStatus: string,
    observationId: string,
    observationName: string,
    code: string,
    codeSystem: string,
    codeDescription: string,
    referenceRange: string,
    resultValue: string,
    resultUnit: string,
    comment: string,
    abnormalFlag: null | 0| 1,
    collectedDateTime?: Date,
    referenceRangeLow?: string,
    referenceRangeLowUnit?: string,
    referenceRangeHigh?: string,
    referenceRangeHighUnit?: string,
}

export type PatientLabResult = {
    id?: string,
    patientId: string,
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    reportId: string,
    reportName: string,
    reportingLaboratory: string,
    performingLaboratory: string,
    reportFile: boolean,
    reportStatus: string,
    category: string,
    effectiveDateTime: string,
    issuedDateTime: string,
    orderingPractitionerId: number,
    orderingPractitionerFristName: string,
    orderingPractitionerLastName: string,
    orderingPractitionerMiddleName: string,
    orderingPractitionerNPI: string,
    flag: number,
    collectedDateTime?: Date,
    patientLabResultDetailResponses: PatientLabResultDetail[],
    patientLabResultDetailRequests?: PatientLabResultDetail[] // ToDo: check the actual field name for update
}

export type PatientLabPanel = {
    dataSource: string,
    panelName: string,
    issuedDateTime: Date
}

export interface LabData {
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    reportName: string,
    reportStatus: string,
    reportingLaboratory: string,
    performingLaboratory: string,
    effectiveDateTime: string,
    issuedDateTime: string,
    panelName: string,
    resultStatus: string,
    observationId: string,
    observationName: string,
    code: string,
    codeSystem: string,
    codeDescription: string,
    referenceRange: string,
    resultValue: string,
    resultUnit: string,
    comment: string,
    category: string,
    abnormalFlag: null | 0 | 1
}

export type PatientLabByPanelRequest = {
    dataSource?: string,
    panelName: string,
}

export type PatientLabPanelsUpdateRequest = {
    patientId: string,
    dataSource: string,
    newDataSource: string,    
    panelName: string[]
}

// AI Labs
export type TPatientAILabResultDetail = {
    patientId: string,
    patientLabResultId: string,
    reportName: string,
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    patientLabResultDetailId: string,
    panelName: string,
    issuedDateTime: Date,
    observationId: string,
    observationName: string,
    category: string,
    code: string,
    codeSystem: string,
    codeDescription: string,
    comment: string,
    resultValue: string,
    resultUnit: string,
    referenceRange: string,
    collectedDateTime: Date,
    referenceRangeLow: string,
    referenceRangeLowUnit: string,
    referenceRangeHigh: string,
    referenceRangeHighUnit: string,
    abnormalFlag: null | 0 | 1,
    panelType: string,
    performingLaboratory: string,
    standardObservationName: string,
    aiObservationName: string,
    reportStatus: string,
    reportingLaboratory: string,
    resultStatus: string,
    range: string,
    aiResultUnit: string,
    aiAbnormalFlag: null | 0 | 1
}

export type TPatientAILabPanelType = {
    dataSource: string,
    panelType: string,
    issuedDateTime: Date
}

export type TPatientAILabPanelTypeRequest = {
    dataSource?: string | null,
    status: number,
    panelType?: string[]
}

export type TPatientAILabResultsByPanelRequest = {
    dataSource: string | null,
    status: number,
    panelType: string[]
}

export type TPatientAILabResultsChatExchanesRequest = {
    messageType: string,
    panelType: string[]
}

export interface TAILabChatExchange {
    chatExchangeId: string;
    endPoint: string | null;
    messageType: string;
    message: string;
    response: string;
    startTime: string;
    endTime: string;
    status: string | null;
}

export type TAILabsFeedbackRequest = {
    id?: string;
    chatExchangeId: string;
    feedbackText: string;
    feedbackScore: number | null;
}

export type TAILabsFeedbackRecord = {
    id: string;
    chatExchangeId: string;
    feedbackText: string;
    feedbackScore: number;
    timestamp: Date;
}

export default class PatientLabResultService extends CommonApi {
    GetPatientLabById = async (patientId: string): Promise<PatientLabResult[]> => {
        return await this.post(`${endpoints.POST_PATIENTLABRESULT_LAB_BY_PATIENTID}/${patientId}`, {
            "dataSource": null,
        }).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })
    }

    GetPatientLabPanelsById = async (patientId: string): Promise<PatientLabPanel[]> => {
        return await this.get(`${endpoints.POST_PATIENTLABPANELS_LAB_BY_PATIENTID}/${patientId}`, {
            "dataSource": null,
        }).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })
    }

    GetPatientLabResultsByPanelAndId = async (filter: PatientLabByPanelRequest, patientId: string): Promise<PatientLabResult[]> => {
        return await this.get(`${endpoints.GET_PATIENTLABRESULT_BY_PATIENTID_AND_PANEL}/${patientId}`, filter)
            .then((response) => {
                return response.data
            }).catch((_) => {
                return null
            })
    }

    PutPatientLabResults = async (payload: PatientLabResult[]): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_LAB_RESULTS, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PutPatientLabPanels = async (payload: PatientLabPanelsUpdateRequest): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_LAB_PANELS, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    // AI Labs
    GetPatientAILabPanelTypes = async (patientId: string): Promise<TPatientAILabPanelType[] | null> => {
        const filter:TPatientAILabPanelTypeRequest = {
            status: 2
        }
        return await this.post(`${endpoints.POST_PATIENT_AI_LAB_PANEL_TYPES}/${patientId}`, filter).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })
    }

    GetPatientLabResultsByPanelType = async (panelType: string[], patientId: string): Promise<TPatientAILabResultDetail[] | null> => {
        const filter:TPatientAILabResultsByPanelRequest = {
            panelType,
            status: 2,
            dataSource: null
        } 
        return await this.post(`${endpoints.POST_PATIENT_AI_LABS_BY_PANEL_TYPE}/${patientId}`, filter)
            .then((response) => {
                type TLabResultsGroup = {
                    labResults: TPatientAILabResultDetail[],
                    standardObservationName: string
                }
                // match standardObservationName and aiObservationName
                const aiLabResultsMapped:TLabResultsGroup[] = response.data.map((groupObj:TLabResultsGroup) => {
                    if(groupObj.standardObservationName === 'Other') return groupObj;
                    return {
                        ...groupObj,
                        labResults: groupObj.labResults.map((result:TPatientAILabResultDetail) => {
                            return {
                                ...result,
                                aiObservationName: groupObj.standardObservationName
                            }
                        })
                    }
                });
                // extract results from groups
                const aiLabResultDetails:TPatientAILabResultDetail[] = aiLabResultsMapped.reduce((acc:TPatientAILabResultDetail[], item:TLabResultsGroup) => {
                    return [...acc, ...item.labResults]
                },[]);
                // filter out empty results
                const aiLabResultFiltered = aiLabResultDetails.filter((result:TPatientAILabResultDetail) => {
                    return result.resultValue !== null && result.resultValue !== '';
                })
                return aiLabResultFiltered
            }).catch((_) => {
                return null
            })
    }

    // get chat exchanges for feedback
    GetPatientAILabChatExchanges = async (patientId: string, panelType: string[]): Promise<TAILabChatExchange[] | null> => {
        const filter:TPatientAILabResultsChatExchanesRequest = {
            messageType: 'AILabResults',
            panelType: panelType
        } 
        return await this.post(`${endpoints.POST_PATIENT_AI_LABS_CHAT_EXCHANGES}/${patientId}`, filter).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })
    }

    // feedback
    SendAILabsFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number | null) => {
        const request:TAILabsFeedbackRequest = { chatExchangeId, feedbackText, feedbackScore };
        return await this.post(endpoints.POST_AI_FEEDBACK, request)
        .then(response => {
            return response.data;
        }).catch((error: any) => {
        return GetErrorsInfoFromException(error);
        });
    }
}