import CommonApi from "./CommonApi";
import { IdentityResult } from "./AdministrationService";
import endpoints from './endpoints.json'
import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { Radiology } from "views/patient/patientChartBody/components/tables/RadiologyTable/radiology";

export default class RadiologyService extends CommonApi {
    GetPatientRadiologyByPatient = async (patientId: string): Promise<Radiology[]> => {
        return await this.get(`${endpoints.POST_PATIENTRADIOLOGY_RADIOLOGY_BY_PATIENT_ID}/${patientId}`, { dataSource: null })
                         .then((response) => {
                            return response.data.map((radiology: Radiology) => {
                                return {
                                    id: radiology.id,
                                    dataSource: radiology.dataSource,
                                    dataSourceId: radiology.dataSourceId,
                                    dataSourceOrgId: radiology.dataSourceOrgId,
                                    reportId: radiology.reportId,
                                    reportName: radiology.reportName,
                                    reportingLaboratory: radiology.reportingLaboratory,
                                    performingLaboratory: radiology.performingLaboratory,
                                    reportFile: radiology.reportFile,
                                    reportStatus: radiology.reportStatus,
                                    effectiveDateTime: radiology.effectiveDateTime,
                                    issuedDateTime: radiology.issuedDateTime,
                                    orderingPractitionerId: radiology.orderingPractitionerId,
                                    orderingPractitionerFristName: radiology.orderingPractitionerFristName,
                                    orderingPractitionerLastName: radiology.orderingPractitionerLastName,
                                    orderingPractitionerMiddleName: radiology.orderingPractitionerMiddleName,
                                    orderingPractitionerNPI: radiology.orderingPractitionerNPI,
                                    resultStatus: radiology.resultStatus,
                                    procedureName: radiology.procedureName,
                                    code: radiology.code,
                                    codeSystem: radiology.codeSystem,
                                    codeDescription: radiology.codeDescription,
                                    comment: radiology.comment,
                                    patientId: radiology.patientId
                                }
                            });
                        })
                         .catch((_) => {return null;})
    }
    PutPatientRadiologies = async (payload: Radiology[]): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_RADIOLOGIES, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }
}