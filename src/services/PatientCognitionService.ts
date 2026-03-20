import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'


// Comment: PCC data for now:
// export type BIMSScore = {
//   id: string,
//   title: string
// }

// Comment: PCC data for now:
// export interface CognitionResponse {
//   BIMSScoresRes: BIMSScore[]
// }

// Comment: PCC data for now:
// const dummyResponse: CognitionResponse = {
//   BIMSScoresRes:[
//    {
//     "id": "1",
//     "title": "13"
//    }
//   ]
// }

// Comment: PCC data for now:
// export default class PatientCognitionService extends CommonApi {
//     GetPatientCognitionById = async (patientId: string): Promise<CognitionResponse> => {
//         return Promise.resolve(dummyResponse)
//         // ToDo: add endpoint and uncomment after endpoint will be provided o BE side
//         return await this.post(`${endpoints.POST_COGNITION_BY_PATIENT_ID}/${patientId}`, {
//             "dataSource": null,
//         }).then(response => response).catch((_) => {
//             return null
//         })
//     }   
// }