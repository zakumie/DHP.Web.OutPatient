import { Encounter } from "services/EncounterService";
import { Admission } from "services/AdmissionService";
export interface PatientChartBodyProps {
    patientId:  string | undefined,
    orgId: string | undefined,
    patient?: any,
    admission?: Admission,
    setEncounterData?: (encounters: Encounter[] | undefined) => void,
    dataLookupEnabledByOrg?: boolean | null
    aiLabsEnabledByOrg?: boolean | null
}