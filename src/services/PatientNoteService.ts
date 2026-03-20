import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'

export type PatientNoteSectionResponse = {
    name: string,
    value: string
}

export type PatientNote = {
    patientId: string,
    dataSource: string,
    dataSourceId: number,
    dataSourceOrgId: string,
    noteType: string,
    effectiveDate: string,
    focus: string,
    recordedDate: string,
    recordedBy: string,
    recordedByNpi: string,
    patientNoteSectionResponses: PatientNoteSectionResponse[]
}

export default class PatientNoteService extends CommonApi {

    GetPatientNotesById = async (patientId: string): Promise<PatientNote[]> => {
        return await this.post(`${endpoints.POST_PATIENTNOTE_NOTES_BY_PATIENT_ID}/${patientId}`, {
            "dataSource": null,
        }).then((response) => {
            return response.data
        }).catch((_) => {
            return null
        })
    }

}