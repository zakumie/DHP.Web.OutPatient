import CommonApi from "./CommonApi";
import endpoints from './endpoints.json';
import { STATUS_OK } from "../constants/httpStatusCodes";
import { IdentityResult } from "./AdministrationService";
import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { Medication } from "views/patient/patientChartBody/components/tables/MedicationTable/medication";

const getMedicationTypeByTab = (medication:Medication):number => {
    const curdate:Date = new Date();
    const enddate:Date = medication.endDate ? new Date(medication.endDate) : curdate;
    if(medication.dataSource === 'Dr First') return 3
    if(medication.status && medication.status.toLowerCase() === 'active' && enddate.getTime() >= curdate.getTime()) return 1
    return 2
}
export default class PatientMedicationService extends CommonApi {
    GetPatientMedicationsById = async (patientId: string): Promise<Medication[]> => {
        return await this.get(`${endpoints.POST_PATIENT_MEDICATIONS_BY_ID}/${patientId}`, {
            "status": null,
            "dataSource": null,
        }).then((response) => {
            return response.data.map((medication: Medication) => {
                const type = getMedicationTypeByTab(medication)
                return {
                    id: medication.id,
                    patientId: medication.patientId,
                    dataSource: medication.dataSource,
                    dataSourceId: medication.dataSourceId,
                    dataSourceOrgId: medication.dataSourceOrgId,
                    medicationName: medication.medicationName,
                    medicationClass: medication.medicationClass,
                    dose: medication.dose,
                    doseUom: medication.doseUom,
                    route: medication.route,
                    frequency: medication.frequency,
                    directions: medication.directions,
                    scheduleId: medication.scheduleId,
                    scheduleType: medication.scheduleType,
                    scheduleTemplate: medication.scheduleTemplate,
                    status: medication.status,
                    startDate: medication.startDate,
                    endDate: medication.endDate,
                    prescribedBy: medication.prescribedBy,
                    medicationClassRefId: medication.medicationClassRefId,
                    type: type,
                    revisedBy: medication.revisedBy,
                    pnId: medication.pnId,
                    ddId: medication.ddId,
                    rxNormId: medication.rxNormId,
                    hgResourceId: medication.hgResourceId
                }
            });
        }).catch((_) => {
            return null
        })
    }

    PostPatientMedication = async (data: any) => {
        try {
            const result = await this.post(`${endpoints.POST_PATIENTMEDICATION}`, data);
            return result.status === STATUS_OK ? true : false;
        }
        catch {
            return false;
        }
    }

    UpdatePatientMedication = async (id: string, data: Medication) => {
        return await this.put(`${endpoints.PUT_PATIENTMEDICATION}/${id}`, data)
            .then((response) => {
                return response.data
            })
            .catch(_ => {
                return null
            })
    }

    PutPatientMedications = async (payload: Medication[]): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_MEDICATIONS, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }
}