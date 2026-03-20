import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'

// Comment: PCC data for now:
// export type PHQ9Score = {
//   id: string,
//   title: string
// }
// export interface MoodBehaviorResponse {
//   PHQ9ScoresRes: PHQ9Score[]
// }
// const dummyResponse: MoodBehaviorResponse = {
//   PHQ9ScoresRes:[
//    {
//     "id": "1",
//     "title": "12"
//    }
//   ]
// }
// export default class PatientCognitionService extends CommonApi {
//     GetPatientMoodBehaviorById = async (patientId: string): Promise<MoodBehaviorResponse> => {
//         return Promise.resolve(dummyResponse)
//         // ToDo: add endpoint and uncomment after endpoint will be provided o BE side
//         return await this.post(`${endpoints.POST_MOOD_BEHAVIOR_BY_PATIENT_ID}/${patientId}`, {
//             "dataSource": null,
//         }).then(response => response).catch((_) => {
//             return null
//         })
//     }   
// }