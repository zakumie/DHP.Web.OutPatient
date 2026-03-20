import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'
import { STATUS_OK } from "../constants/httpStatusCodes";
import { IdentityResult } from "./AdministrationService";
import { GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { Immunization } from "views/patient/patientChartBody/components/tables/ImmunizationsTable/immunization";

export type PatientImmunizationRequest = {
    patientId: string, 
    dataSource: string,
    dataSourceOrgId: string,
    immunization: string,
    administrationDateTime?: Date,
    cvxCode?: string,
    cvxDescription?: string,
    consentStatus?: string,
}

export default class PatientImmunizationService extends CommonApi {

    GetPatientImmunizationsById = async (patientId: string): Promise<Immunization[]> => {
        return await this.get(`${endpoints.POST_PATIENTIMMUNIZATION_IMMUNIZATION_BY_PATIENT_ID}/${patientId}`, {
            "dataSource": null,
        }).then((response) => {
            return response.data.map((element: Immunization) => {
                return {
                    dataSource: element.dataSource,
                    dataSourceId: element.dataSourceId,
                    dataSourceOrgId: element.dataSourceOrgId,
                    immunization: element.immunization,
                    cvxCode: element.cvxCode,
                    cvxDescription: element.cvxDescription,
                    administrationDateTime: element.administrationDateTime,
                    amountAdministered: element.amountAdministered,
                    unitAdministered: element.unitAdministered,
                    consentStatus: element.consentStatus,
                    id: element.id,
                    manufacturerName: element.manufacturerName,
                    notes: element.notes,
                    patientId: element.patientId,
                    administeredBy: element.administeredBy,
                    routeOfAdministration: element.routeOfAdministration,
                    given: element.given,
                    locationGiven: element.locationGiven,
                    substanceExpirationDate: element.substanceExpirationDate,
                    lotNumber: element.lotNumber,
                    consentConfirmedBy: element.consentConfirmedBy,
                    consentConfirmedDate: element.consentConfirmedDate,
                    educationProvided: element.educationProvided,
                    educationProvidedBy: element.educationProvidedBy,
                    educationProvidedDate: element.educationProvidedDate,
                    induration: element.induration,
                    trackResults: element.trackResults,
                    resultsPending: element.resultsPending,
                    results: element.results,
                    multiStep: element.multiStep,
                    step: element.step,
                    nextStepRequired: element.nextStepRequired,
                    recordedBy: element.recordedBy,
                    recordedDate: element.recordedDate,
                    revisedBy: element.revisedBy,
                    revisedDate: element.revisedDate,
                    hgResourceId: element.hgResourceId
                };
            });
        }).catch((_) => {
            return null;
        })
    }

    PostPatientImmunization = async (data: PatientImmunizationRequest) => {
        try {
            const result = await this.post(`${endpoints.POST_PATIENTIMMUNIZATION}`, data);
            return result.status === STATUS_OK ? true : false;
        }
        catch {
            return false;
        }
    }

    PostPatientImmunizations = async (data: PatientImmunizationRequest[]) => {
        return await this.post(`${endpoints.POST_PATIENT_IMMUNIZATIONS}`, data)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }
    
    PutPatientImmunization = async (id: string, payload: Immunization): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_PATIENT_IMMUNIZATION}/${id}`, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PutPatientImmunizations = async (payload: Immunization[]): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_IMMUNIZATIONS, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }
}