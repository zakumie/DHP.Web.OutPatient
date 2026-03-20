import { toUTCMidnight } from "helpers/GlobalHelper";
import { GenericResult, GetErrorsInfoFromException } from "../helpers/ErrorsHelper";
import { IdentityResult } from "./AdministrationService";
import CommonApi from "./CommonApi";
import endpoints from './endpoints.json';

export type PatientProblem = {
    id: string;
    patientId: string;
    dataSource: string;
    dataSourceId?: number;
    dataSourceOrgId: string;
    icD10: string;
    icD10Status?: number | null;
    billable: boolean;
    icD10Description?: string;
    rankDescription?: string;
    rank?: number;
    clinicalStatus?: string;
    principalDiagnosis?: boolean;
    therapy?: boolean;
    classificationDescription?: string;
    onsetDate?: Date;
    resolvedDate?: Date;
    recordedBy?: string;
    recordedDate?: Date;
    revisedBy?: string;
    revisedDate?: Date;
    comments?: string;
    status: string;
    resolved: boolean;
    maxDosWithPlan?: Date;
    createdDate?: Date;
    updatedDate?: Date;
    hgResourceId?: string | null;
    invalidPrimary?: boolean;
    hccScore?: number;
}

export type PatientProblemRequest = {
    id?: string;
    patientId: string;
    dataSource: string;
    dataSourceId?: number;
    dataSourceOrgId: string;
    icd10: string;
    icd10Description?: string;
    rankDescription?: string;
    rank?: number;
    clinicalStatus?: string;
    principalDiagnosis?: boolean;
    therapy?: boolean;
    classificationDescription?: string;
    onsetDate: Date;
    resolvedDate?: Date;
    recordedBy?: string;
    recordedDate?: Date;
    revisedBy?: string;
    revisedDate?: Date;
    comments?: string;
    hgResourceId?: string | null;
    invalidPrimary?: boolean;
}

export default class PatientProblemService extends CommonApi {
    GetPatientProblemsById = async (patientId: string, includePlan: boolean): Promise<PatientProblem[]> => {
        return await this.get(`${endpoints.POST_PATIENT_PROMBLEMS_BY_ID}/${patientId}`, {
            "dataSource": null,
            "includePlan": includePlan
        }).then((response) => {
            return response.data.map((problem: PatientProblem) => {
                return {
                    ...problem,
                    resolved: problem.resolvedDate !== null,
                    status: problem.resolvedDate !== null ? 'Resolved' : 'Active'
                }
            });
        }).catch((_) => {
            return null
        })
    }

    PostPatientProblem = async (problem: PatientProblemRequest): Promise<GenericResult> => {
        return await this.post(endpoints.POST_PATIENT_PROBLEM, problem)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PostPatientProblems = async (problem: PatientProblemRequest[]): Promise<GenericResult> => {
        return await this.post(endpoints.POST_PATIENT_PROBLEMS, problem)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PatchPatientProblem = async (problemId: string): Promise<IdentityResult> => {
        return await this.patch(`${endpoints.PATCH_RESOLVE_PROBLEM}/${problemId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    UpdateOnsetDate = async (problemId: string, onsetDate: Date): Promise<IdentityResult> => {
        const onsetDateStr = toUTCMidnight(onsetDate)?.toISOString();
        return await this.patch(`${endpoints.UPDATE_ONSET}/${problemId}/${onsetDateStr}`)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PutPatientProblem = async (problemId: string, requests: PatientProblemRequest): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_PATIENT_PROBLEM}/${problemId}`, requests)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    PutPatientProblems = async (payload: PatientProblemRequest[]): Promise<IdentityResult> => {
        return await this.put(endpoints.PUT_PATIENT_PROBLEMS, payload)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    DeletePatientProblem = async (problemId: string, throwOnError = false) => {
        return this.delete(`${endpoints.DELETE_PATIENTPROBLEMLIST_PROBLEMLIST}/${problemId}`)
            .then(_ => {return true})
            .catch((e: any) => {
                if (throwOnError) {
                    throw e;
                }

                return false;
            })
    }
}