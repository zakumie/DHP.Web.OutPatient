import CommonApi from "./CommonApi";
import endpoints from './endpoints.json';

export type NumberOfFalls = {
  id: string,
  title: string
}

export type PatientsADLs = {
  id: string,
  title: string
}

// Comment: PCC data for now:
// export type FallRiskScore = {
//   id: string,
//   title: string
// }
// export interface FunctionalAssessmentResponse {
//   fallRiskScoresRes: FallRiskScore[],
// }
// const dummyResponse: FunctionalAssessmentResponse = {
//   fallRiskScoresRes:[
//    {
//     "id": "1",
//     "title": "34"
//    }
//   ]
// }
// export default class PatientCognitionService extends CommonApi {
//     GetPatientFunctionalAssessmentById = async (patientId: string): Promise<FunctionalAssessmentResponse> => {
//         return Promise.resolve(dummyResponse)
//         // ToDo: add endpoint and uncomment after endpoint will be provided o BE side
//         return await this.post(`${endpoints.POST_FUNCTIONAL_ASSESSMENT_BY_PATIENT_ID}/${patientId}`, {
//             "dataSource": null,
//         }).then(response => response).catch((_) => {
//             return null
//         })
//     }   
// }