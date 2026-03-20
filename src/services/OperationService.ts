import PageResponse from "common/PageResponse";
import { IdAndName, KeyValuePair } from "./AdministrationService";
import CommonApi from "./CommonApi";
import { Reference } from "./ReferenceService";
import endpoints from './endpoints.json'
import axios, { CancelTokenSource } from "axios";

export enum DashboardViewType {
    Organization = 0,
    State = 1,
    Region = 2,
    Building = 3,
    Provider = 4
}

export enum DashboardDateType
{
    CurrentDate = 0,
    CurrentMonth = 1,
    LastMonth = 2,
    CurrentWeek = 3,
    DateRange = 4,
}

export enum DashboardCensusType
{
    Discharged = -1,
    TotalCensus = 0,
    LTC = 1568,
    SNF = 1569,
    ALF = 2891,
    Outpatient = 2931,
    ILF = 2965,
    LTAC = 3361,
    GROUPHOME = 3893,
    ICF = 3894,
    LastSeen30Days = -2,
    BuildingPercentage = -3
}


export enum DashboardEncounterCategory
{
    Unset = -1,
    Admissions = 0,
    FollowUps = 1,
    Discharges = 2,
    AWV = 3,
    CCM = 4,
    LCSW = 5
}

export  enum DashboardEncounterValueType
{
    TotalEncounters = 0,
    Completed = 1,
    MissingNotes = 2,
    Unsigned = 3,
    TimeToClose = 4
}

export enum CPTComplianceColumnSort
{
    DOS = 0,
    EncounterNumber = 1,
    PatientName = 2,
    FacilityName = 3,
    EncounterType = 4,
    ProviderName = 5,
    Default = 6
}

export enum CPTComplianceStateSort
{
    ACS = 0,
    DESC = 1,
    DEFAULT = 2
}

export interface CPTComplianceSort
{
    column: CPTComplianceColumnSort;
    state: CPTComplianceStateSort;
}

export type EnumStats<T> =
{
    key: T;
    name: string;
    value: number;
}

export interface BaseFilter {
    dateType: DashboardDateType;
    viewType: DashboardViewType;
    referenceIds: number[];
    identifiers: string[];
    excludeNotContractedPatients: boolean,
    viewLabel: string;
    startDate: Date | null;
};

export interface CensusFilter {
    stateRefIds: number[];
    organizationIds: string[];
    employedByOrgRegionIds: string[];
    startDate: Date;
    endDate: Date;
    dashboardViewType: DashboardViewType;
}

export interface EncounterFilter extends BaseFilter {
    cencusType: DashboardCensusType
}

export interface EncounterTypeFilter extends EncounterFilter {
    encounterType: DashboardEncounterValueType
}

export interface EncounterCategoryFilter extends EncounterTypeFilter {
    category: DashboardEncounterCategory
}

export type PatientCPTInfo = {
    patientid: string;
    notificationid: string;
    encounterid: string;
    dos: Date;
    signaturedate: Date | null;
    patientmrn: string;
    patientfirstname: string;
    patientlastname: string;
    encounternum: number,
    encountertyperefid: number,
    facilityid: string;
    notcontracted: boolean;
    facilityname: string;
    encountertype: string;
    providerfirstname: string;
    providerlastname: string;
    cptcodebilled: string;
}

export type ReferenceCountPair = {
    referenceId: string;
    count: number;
}

export type MonthCountPair = {
    month: number,
    count: number
}

export interface UniquePatients {
    totalCount: number;
    totalMonthCount: number;
    monthlyUniquePatientCounts: MonthCountPair[];
}

export interface Ltc {
    totalCount: number;
    totalMonthCount: number;  
    ltcByMonth: MonthCountPair[];
    totalReferenceCount: number;
    ltcByReferenceType: ReferenceCountPair[];
}

export interface Snf {
    totalCount: number;
    totalMonthCount: number;
    snfByMonth: MonthCountPair[];
    totalReferenceCount: number;
    snfByReferenceType: ReferenceCountPair[];
}

export interface Alf {
    totalCount: number;
    totalReferenceCount: number;
    alfByReferenceType: ReferenceCountPair[];
}

export interface OutPatient {
    totalCount: number;
    totalReferenceCount: number;
    outPatientByReferenceType: ReferenceCountPair[];
}

export interface ComprehensiveCensusData {
    uniquePatients: UniquePatients;
    ltc: Ltc;
    snf: Snf; 
    alf: Alf;
    outPatient: OutPatient;
}

export type EncounterHistoryBreakdown = {
    key: Date;
    value: EnumStats<DashboardEncounterValueType>[]
}

export type EncounterCategoryHistoryBreakdown = {
    key: Date;
    value: EnumStats<DashboardEncounterCategory>[]
}

// RTH Dashboard

export type ReadmissionRequest = {
    stateRefIds: number[];
    startDate: Date;
    endDate: Date;
    employedByOrgRegionIds: string[];
    organizationIds: string[];
}

export type ReadmissionResponse = {
    thirtyDayRehospitalizationData: LabelDetail[];
    thirtyDayRehospitalizationPercentageData: LabelDetail[];
    transfersFromFacilityByDayOfWeekData: LabelDetail[];
    transfersFromFacilityByTimeOfDayData: LabelDetail[];
    thirtyDayRehospitablizationDayBucketData: LabelDetail[];
    rehospitalizationByReasonHeatMapData: LabelDetail[];
    transfersFromFacilityByProviderData: LabelDetail[];
    transferFromFacilityByReasonData: LabelDetail[];
    topLineData: {
        averagePostAcuteRehospitalization3Month: string;
        averagePostAcuteRehospitalization6Month: string;
        averagePostAcuteRehospitalization9Month: string;
        averagePostAcuteRehospitalization12Month: string;
        countOfTotalTransfers: number;
    }
}

export type LabelDetail = {
    label: string;
    detail: KeyValue[]; 
}

export type KeyValue = {
    key: string;
    value: number;
}

export type ReadmittedPatient = {
    patientName: string;
    daysBeforeRehospitalization: number;
    transferByReason: string;
    transferByProvider: string;
    transferByDayOfWeek: string;
    transferByTimeOfDay: string;
    patientId: string;
    organizationName: string;
    organizationId: string;
    firstName: string;
    lastName: string;
    careType: string | null;
    dischargeDate: Date;
}

export interface CQMsDashboardFilter extends BaseFilter {
    year: number
}

export interface FilterRequest {
    filterBy : string,
    filterValue: string
}
export interface PaginationRequestFilter{
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortDescending: string,
    filters: FilterRequest[]
}
export interface CQMsDashboardPatientFilter extends PaginationRequestFilter {
    cqmId : string,
    associationOrgId? : string,
    isEncounterBreakdown : boolean,
    baseFilter: CQMsDashboardFilter,
    userTimeZone: string,
    totalRecords?: number|null
}

export default class OperationService extends CommonApi {
    GetStates = async (): Promise<Reference[]> => {
        return await this.get(endpoints.GET_OPERATION_STATES)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }


    GetRegions = async (): Promise<IdAndName[]> => {
        return await this.get(endpoints.GET_OPERATION_REGIONS)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }

    GetCencus = async (filter: BaseFilter): Promise<EnumStats<DashboardCensusType>[]> => {
        return await this.get(endpoints.POST_OPERATION_CENCUS,filter)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }

    GetComprehensiveCensus = async (filter: CensusFilter) => {
        return await this.postWithCache(endpoints.POST_OPERATION_COMPREHENSIVE_CENSUS, filter)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }

    GetEncountersSummary = async (filter: EncounterCategoryFilter): Promise<EnumStats<DashboardEncounterValueType>[]> => {
        return await this.get(endpoints.POST_OPERATION_ENCOUNTERS_SUMMARY,filter)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
    }

    GetEncountersCategories = async (filter: EncounterCategoryFilter): Promise<EnumStats<DashboardEncounterCategory>[]> => {
        return await this.get(endpoints.POST_OPERATION_ENCOUNTERS_CATEGORY,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    }
    axiosGetCPTComplianceCancelTokens: CancelTokenSource[] = [];
    GetCPTCompliance = async (filter: EncounterCategoryFilter): Promise<PageResponse<PatientCPTInfo>> => {
        try {
            if (this.axiosGetCPTComplianceCancelTokens.length > 0) {
              this.axiosGetCPTComplianceCancelTokens.forEach(item => item.cancel('Cancel by user'));
              this.axiosGetCPTComplianceCancelTokens = [];        
            }
            const axiosCancelToken = axios.CancelToken.source();
            this.axiosGetCPTComplianceCancelTokens.push(axiosCancelToken);
                        return await this.getWithCancellationToken(endpoints.POST_OPERATION_CPT_COMPLIANCE, axiosCancelToken.token, filter)
            .then((response) => {
                return response.data;
            })
            .catch(_ => {
                return null;
            })
          } catch (error) {
              throw new Error(
                `GetCPTCompliance: HttpError. 
                Response status: ${error}`
              );
          }
    }

    ExportCPTComplianceCsv = async (filter: EncounterCategoryFilter): Promise<any> => {
        return await this.post(endpoints.POST_OPERATION_EXPORT_CPT_COMPLIANCE_CSV,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    }

    GetEncounterCountsOverYear = async (filter: EncounterCategoryFilter, year: number): Promise<KeyValuePair[]> => {
        return await this.post(`${endpoints.POST_OPERATION_YEAR_OVERVIEW}/${year}`,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    } 

    GetRvuCountsOverYear = async (filter: EncounterCategoryFilter): Promise<KeyValuePair[]> => {
        return await this.get(`${endpoints.POST_OPERATION_RVU_YEAR_OVERVIEW}`,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    } 

    GetCptCodeBilled = async (filter: BaseFilter): Promise<KeyValuePair[]> => {
        return await this.get(`${endpoints.POST_OPERATION_TOTAL_CPT_BILLED}`,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    } 
    
    GetRVUBreakdown = async (filter: EncounterCategoryFilter): Promise<KeyValuePair[]> => {
        return await this.get(`${endpoints.POST_RVU_BREAKDOWN}`,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    }

    GetEncounterHistoryBreakdown = async (filter: EncounterCategoryFilter): Promise<EncounterHistoryBreakdown[]> => {
        return await this.get(`${endpoints.POST_ENNCOUNTER_HISTORY_BREAKDOWN}`,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    }

    GetEncounterCategoryHistoryBreakdown = async (filter: EncounterCategoryFilter): Promise<EncounterCategoryHistoryBreakdown[]> => {
        return await this.get(`${endpoints.POST_ENCOUNTER_CATEGORY_HISTORY_BREAKDOWN}`,filter)
        .then((response) => {
            return response.data;
        })
        .catch(_ => {
            return null;
        })
    }

    GetReadmissionBreakdown = async (filter: ReadmissionRequest): Promise<ReadmissionResponse> => {
        return await this.post(`${endpoints.POST_READMISSION}`, filter)
            .then((response) => { 
                return response.data 
            })
            .catch(_ => { 
                return null 
            })
      }

      GetReadmissionPatientsBreakdown = async (filter: ReadmissionRequest): Promise<ReadmittedPatient[]> => {
        return await this.post(`${endpoints.POST_READMISSION_PATIENTS}`, filter)
            .then((response) => { 
                return response.data 
            })
            .catch(_ => { 
                return null 
            })
      }
}
export const operationService = new OperationService();