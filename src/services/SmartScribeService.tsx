import CommonApi from './CommonApi';
import endpoints from './endpoints.json';
import { IdentityResult } from './AdministrationService'
import { GetErrorsInfoFromException } from 'helpers/ErrorsHelper';
import { isValidJSONString }  from 'helpers/GlobalHelper';

export type TSmartScribeResult = {
  value: string;
  isDeleted: boolean;
}

export type TSmartScribeAssessmentPlan = {
  assessment: string,
  plan: string,
  isDeleted: boolean
}

export type TSmartScribeSections =
  'chief_complaint' |
  'medications' |
  'allergies' |
  'immunizations' |
  'vital_signs' |
  'labs' |
  'radiologies' |
  'history_of_present_illness' |
  'past_medical_history' |
  'past_surgical_history' |
  'family_history' |
  'social_history' |
  'physical_exam' |
  'review_of_systems' |
  'assessment_plan';

export type TSmartScribeSummary = Record<TSmartScribeSections, TSmartScribeResult | TSmartScribeAssessmentPlan[]>

type TSmartScribeSectionsInResponse = 
  'chiefComplaint' |
  'medications' |
  'allergies' |
  'immunizations' |
  'vitalSigns' |
  'labs' |
  'radiologies' |
  'historyOfPresentIllness' |
  'pastMedicalHistory' |
  'pastSurgicalHistory' |
  'familyHistory' |
  'socialHistory' |
  'physicalExam' |
  'reviewOfSystems' |
  'assessmentPlans';

export type TSmartScribeICD10Response = {
  code: string
  diagnosis: string,
  description: string,
  plan: string,
  hcc_score: string | null,
  isDeleted: boolean
}

export type TSmartScribeSummaryInResponse = Record<TSmartScribeSectionsInResponse, TSmartScribeResult | TSmartScribeAssessmentPlan[]>

export interface ISmartScribeResponse {
  id: string,
  chatExchangeId: string,
  aaristaResult: TSmartScribeSummaryInResponse,
  icd10: TSmartScribeICD10Response[]
}

export interface ISmartScribeRequest {
  transcription: string,
  scribeTimer: string
}

export type TAIProgressNotesSyncProcessResponse = {
  id: string,
  encounterId: string,
  timestamp: Date,
  type: "Request" | "Response",
  requestId: string,
  body: string,
  modifiedBody: string,
  statusCode: number
}

export type TProgressNoteSmartScribeResponse = {
  smartScribeTranscription: string | null,
  smartScribeTimer: string | null,
  smartScribeSummary: TSmartScribeSummary | null
}

export type TSmartScribeFeedbackRecord = {
  id: string;
  chatExchangeId: string;
  feedbackText: string;
  feedbackScore: number;
  timestamp: Date;
}

export type TSmartScribeFeedbackRequest = {
  id?: string;
  chatExchangeId: string;
  feedbackText: string;
  feedbackScore: number|null;
}

export default class SmartScribeService extends CommonApi {
  // get the previous AI Smart Scribe summary output and transcription
  GetProgressNoteSmartScribe = async (encounterId: string): Promise<TProgressNoteSmartScribeResponse | null> => {
    return await this.get(`${endpoints.GET_START_SMART_SCRIBE}/${encounterId}`)
      .then((response) => {
        const { data }:{data: TAIProgressNotesSyncProcessResponse[]} = response;
        const requestObj = data.find(item => item.type === 'Request');
        const responseObj = data.find(item => item.type === 'Response');
        const smartScribeTranscriptionJSON = requestObj?.body && isValidJSONString(requestObj?.body as string) ? JSON.parse(requestObj?.body as string) : null;
        const smartScribeTranscription = smartScribeTranscriptionJSON?.Transcription ?? null;
        const smartScribeTimer = smartScribeTranscriptionJSON?.ScribeTimer ?? null;
        const smartScribeSummaryJSON = responseObj?.body && isValidJSONString(responseObj?.body as string) ? JSON.parse(responseObj?.body as string) : null;
        const smartScribeSummary = smartScribeSummaryJSON?.aarista_result ?? null;
        return {
          smartScribeTranscription,
          smartScribeTimer,
          smartScribeSummary
        };
    }).catch((error) => {
        return null
    })
  }

  // send the transcription
  PostProgressNoteSmartScribe = async (encounterId: string, request: ISmartScribeRequest):Promise<TSmartScribeSummary | null> => {
      return await this.post(`${endpoints.POST_START_SMART_SCRIBE}/${encounterId}`, request)
        .then((response) => {
          const smartScribeSummaryJSON = response.data ? JSON.parse(response.data as string) : null;
          const smartScribeSummary = smartScribeSummaryJSON?.aarista_result ?? null;
          return smartScribeSummary;
      }).catch((error) => {
          return null
      })
  }

  // delete AI scribe records related to the encounter
  DeleteSmartScribeData = async (encounterId: string): Promise<IdentityResult> => {
    return await this.delete(`${endpoints.DELETE_START_SMART_SCRIBE}/${encounterId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  // modify the body of the SmartScribe response - to update isDeleted fields
  PutProgressNoteSmartScribeData = async (id: string, modifiedBody:string): Promise<IdentityResult> => {
    const request:{ modifiedBody: string} = { modifiedBody };
    return await this.put(`${endpoints.PUT_SMART_SCRIBE}/${id}`, request)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  // feedback
  SendSmartScribeFeedback = async (chatExchangeId: string, feedbackText: string, feedbackScore: number|null) => {
    const request:TSmartScribeFeedbackRequest = { chatExchangeId, feedbackText, feedbackScore };
    return await this.post(endpoints.POST_AI_FEEDBACK, request)
    .then(response => {
        return response.data;
    }).catch((error: any) => {
      return GetErrorsInfoFromException(error);
    });
}
}