import { AxiosError } from 'axios';
import { GetErrorsInfoFromException } from '../helpers/ErrorsHelper';
import { IdentityResult, KeyValuePair } from './AdministrationService';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json'
import { Address, Communication } from './Models';
import { Reference } from './ReferenceService';
import { OrganizationReference, } from './ReferenceService';
import configData from "../config.json";
import { SVN_SELECTED_FACILITY, SVN_USER_ORG_LOGO, SVN_USER_ORGANIZATION } from 'constants/globalConstants';
import {
    OnCallSettings,
    OnCallConfigResponse,
    RequestPhoneNumberResponse,
} from '../types/onCall.types';
import { convertResponseToSettings, convertSettingsToRequest } from '../views/facility/facilities/onCallHelpers';

export type Organization = {
    id: string,
    name: string,
    parentname: string,
    parentid?: string | null,
    type: string,
    typeid: number,
    code: string,
    oid: string | null,
    ein: string | null,
    npi: string | null,
    dea: string | null,
    taxonomycodes: number[] | undefined;
    taxonomyCodeValues: string[] | undefined;
    ccn?: string | null,
    timeregionrefid?: number | null,
    poscode?: string | null,
    datasource?: string,
    datasourcevmid?: number,
    billingcorefid?: number | null,
    billingcorefname?: string | null,
    datasourceorguuid?: string,
    datasourcefacid?: number,
    dataSourceOrgCode?: string,
    threeLeggedEnabled?: boolean,
    datasourceenabled?: boolean,
    faxnotes: boolean | null,
    updoxaccountid: string | null,
    rcopiaexternalidtype?: string,
    address?: Address,
    regionrefid?: number | null,
    isHealthGorilla: number | null,
    regions?: string[],
    regionIds?: string[],
    regionName?: string
    practicetypes?: number[],
    conditionDetectionEnabled: boolean | null,
    coverageDetectionEnabled: boolean | null,
    isDataLookup: boolean | null,
    isAILabResult: boolean | null,
    onCallPhoneNumber?: string,
    enableOnCall?: boolean,
    enableCustomHours?: boolean
}

export type OrganizationRequest = {
    name: string,
    parentid?: string | null,
    typeid?: number,
    code: string,
    taxonomycodes?: (number| string)[],
    oid: string | null,
    ein: string | null,
    npi: string | null,
    dea: string | null,
    ccn?: string | null,
    timeregionrefid?: number | null,
    poscode?: string | null,
    contracts: string[],
    contractedacos?: string[],
    addressmodel?: Address | null,
    communicationmodels?: Communication[] | null,
    dataSource?: string,
    datasourcevmid?: number | null,
    billingcorefid?: number | null,
    dataSourceOrgUuid?: string | null,
    dataSourceFacId?: number | null,
    dataSourceOrgCode?: string | null,
    threeLeggedEnabled?: boolean | null,
    dataSourceEnabled?: boolean,
    faxnotes: boolean | null,
    isHealthGorilla?: number | null,
    updoxaccountid: string | null,
    rcopiaexternalidtype?: string,
    features?: string[],
    regionids?: string[],
    conditionDetectionEnabled: boolean | null,
    coverageDetectionEnabled: boolean | null,
    isDataLookup: boolean | null,
    isAILabResult: boolean | null,
    practicetypes?: string[]
}

export type FaxRequest = {
    faxnotes: boolean | null,
    faxobject: Communication | null
}

export type FacilityRequest = {
    ein: string | null,
    npi: string | null
}

export interface ContractOrganization {
    orgid: string,
    contractedorgid: string
}

export interface ContractACO {
    orgId: string,
    acoId: string
}

export interface UserAssignmentRequest {
    userId: string,
}

export interface ContractOrganizationWithDetails extends ContractOrganization {
    organizationaddress: Address,
    accessibleorgregions: AccessibleOrgRegion[],
    id: string,
    name:string
}

export interface EmployedByOrgRegion {
    id: string;
    employedByOrgId: string;
    regionName: string;
    orgName: string;
    typeid: number;
    type: string;
    description?: string;
    linkedFacilities: string[] | null;
}

export interface AccessibleOrgRegion {
    id: string;
    accessibleOrgId: string;
    employedByOrgRegionId: string;
}

export interface EmployedByOrgRole {
    id: string;
    employedByOrgId: string;
    roleId: string;
    roleName: string;
}

export interface OrganizationVBCResponse {
    orgIds: string[];
    vbcIds: number[];
    contractedVBCOrgIds: string[];
}

export interface UserAssignment {
     id: string;
     userId: string;
     stateRefId?: string;
     stateName?: string;
     regionId?: string;
     regionName?: string;
     assignmentType: number;
}

export interface OrganizationRegionStateResponse {
  orgId: string; 
  name: string;
  stateIds: string[];
  regionIds: string[]; 
}

export interface WaystarNPIModel {
    id?: string | null;
    waystarProviderGroup: string;
    orgId: string;
    stateRefId: number;
    tax: string;
    npi?: string;
    waystarNPINumber: string;
    userName?: string;
    isNew?: boolean;
}
export default class OrganizationService extends CommonApi {

    GetOrganizations = async (): Promise<Organization[]> => {
        return await this.get(endpoints.GET_ORGANIZATIONS)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
        }

    GetFacilities = async (throwOnError = false): Promise<Organization[]> => {
        return await this.get(endpoints.GET_FACILITIES)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                if (throwOnError) {
                    throw new Error('Failed to get facilities', { cause: error });
                }

                return null;
            });
        }
    UpdateFacility =  async (orgid: string, request: FacilityRequest): Promise<IdentityResult> => {
        return await this.put(`${endpoints.UPDATE_FACILITY}/${orgid}`, request)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        }
    CreateOrganization = async (organization: OrganizationRequest): Promise<IdentityResult> => {
        return await this.post(endpoints.CRUD_ORGANIZATION_OP_SUFFIX, organization)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        }

    DeleteOrganization = async (organizationid: string): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.CRUD_ORGANIZATION_OP_SUFFIX}/${organizationid}`)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        } 

    GetOrganizationCoreById = async (orgid: string): Promise<Organization> => {
        return await this.get(`${endpoints.CRUD_ORGANIZATION_OP_SUFFIX}/${orgid}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
        }

    GetPhysicianGroupById = async (orgid: string): Promise<Organization> => {
        const organizationString = sessionStorage.getItem(SVN_USER_ORGANIZATION)
        const organization: Organization = organizationString ? JSON.parse(organizationString) : {}
        if (orgid === organization.id) {
            return organization;
        }
        const organizationCore = await this.GetOrganizationCoreById(orgid);
        sessionStorage.setItem(SVN_USER_ORGANIZATION, JSON.stringify(organizationCore))
        return organizationCore;
    }

    GetOrganizationById = async (orgid: string): Promise<Organization> => {
        const organizationString = sessionStorage.getItem(SVN_SELECTED_FACILITY)
        const organization: Organization = organizationString ? JSON.parse(organizationString) : {}
        if (orgid === organization.id) {
            return organization;
        }
        const organizationCore = await this.GetOrganizationCoreById(orgid);
        sessionStorage.setItem(SVN_SELECTED_FACILITY, JSON.stringify(organizationCore))
        return organizationCore;
    }

    GetOrganizationLogoBase64ById = async (orgid: string): Promise<string> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_LOGO_BASE64}/${orgid}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
        }

    GetOrganizationLogoBase64ByUserId = async (userid: string): Promise<string> => {
        const logoBase64 : { key: string, value: string } = JSON.parse(sessionStorage.getItem(SVN_USER_ORG_LOGO) ?? "{}")
        if (logoBase64 && logoBase64.key === userid) {
            return logoBase64.value;
        }
        return await this.get(`${endpoints.GET_ORGANIZATIONS_LOGO_BASE64_BY_USER}/${userid}`)
            .then(response => {
                sessionStorage.setItem(SVN_USER_ORG_LOGO, JSON.stringify({ key: userid, value: response.data }));
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
        }

    UpdateOrganization =  async (orgid: string,userRequest: OrganizationRequest): Promise<IdentityResult> => {
        return await this.put(`${endpoints.CRUD_ORGANIZATION_OP_SUFFIX}/${orgid}`, userRequest)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
        }

    GetContractsByOrganizationId = async (id: string): Promise<ContractOrganization[]> => {
        return await this.get(`${endpoints.GET_CONTRACTS_BY_ORG_ID}/${id}`)
            .then((response) => {
                return response.data
            }) 
            .catch((_) => {
                return null
            })
        }

    GetContractsACOByOrganizationId = async (id: string, year: number): Promise<OrganizationVBCResponse> => {
        const endpoint = `${endpoints.GET_CONTRACTS_ACO_BY_ORG_ID}/${id}?year=${year}`
        return await this.get(endpoint)
            .then((response) => {
                return response.data
            })
            .catch((_) => {
                return []
            })
    }
    GetAcoByOrganizationId = async (id: string): Promise<Organization[]> => {
        return await this.get(`${endpoints.GET_ACO_BY_ORG_ID}/${id}`)
            .then((response) => {
                return response.data
            })
            .catch((_) => {
                return []
            })
    }   

    GetContractsByContractedOrganizationId = async (id: string): Promise<ContractOrganization[]> => {
        return await this.get(`${endpoints.GET_CONTRACTS_BY_CONTRACTEDORG_ID}/${id}`)
            .then((response) => {
                return response.data
            }) 
            .catch((_) => {
                return null
            })
        }
    
    GetContracts = async (): Promise<ContractOrganization[]> => {
        return await this.get(endpoints.GET_CONTRACTS)
            .then((response) => {
                return response.data
            })
            .catch((_) => {
                return null
            })
        }

    GetFacilityOrganizations = async (id: string): Promise<ContractOrganizationWithDetails[]> => {
        return await this.get(`${endpoints.GET_FACILITY_ORGANIZATIONS}/${id}`)
        .then((response) => {
            return response.data
        })
        .catch((_) => {
            return null
        })
    }

    GetAddressByOrganizationId = async (id: string): Promise<Address> => {
        return await this.get(`${endpoints.GET_ORGANIZATION_ADDRESS}/${id}`)
            .then((response) => {
                return response.data
            })
            .catch((_) => {
                return null
            })
        }

    GetCommunicationModelsByOrganizationId = async (id: string): Promise<Communication[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATION_COMMUNICATION}/${id}`)
            .then((response) => {
                return response.data
            })
            .catch((_) => {
                return null
            })
        }
    
    GetOrganizationsByOrgType = async (facilityId: string, orgType: number) => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_ORGANIZATIONS_BY_ORG_TYPE}/${facilityId}/${orgType}`)
            .then((response) => {
                return response.data;
            })
            .catch((_) => {
                return null
            })
    }
    
    GetOrganizationsPracticeTypesByFacility = async (facilityId: string): Promise<OrganizationReference[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_PRACTICETYPES_BY_FACILITY}/${facilityId}`)
            .then((response) => {
                return response.data;
            })
            .catch((_) => {
                return null
            })
    }
    
    GetOrganizationsPracticeTypesByOrganization = async (orgId: string, includePrimaryCare: boolean): Promise<OrganizationReference[]|null> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_PRACTICETYPES_BY_ORG}/${orgId}`)
            .then((response) => {
                return (response.data as OrganizationReference[]).filter(x => includePrimaryCare || x.refid !== configData.PrimaryCare_PHYSICIANSERVICESTYPE);
            })
            .catch((_) => {
                return null
            })
    }
    
    GetOrganizationDetailByOrgId = async (id: string): Promise<Organization> => {
        let org = await this.GetPhysicianGroupById(id);
        org.address = await this.GetAddressByOrganizationId(id);
        return org;
    }

    GetEmployedByOrgRegions = async (id: string, throwOnError = false): Promise<EmployedByOrgRegion[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_EMPLOYED_BY_ORG_REGIONS}/${id}`)
            .then((response) => {
                return response.data;
            })
            .catch((e: any) => {
                if (throwOnError) {
                    throw new Error('Failed to get employed by org regions', { cause: e });
                }

                return null;
            })
    }

    GetAccessibleOrgRegionStates = async (): Promise<OrganizationRegionStateResponse[]> => {
        return await this.get(`${endpoints.GET_ACCESSIBLE_ORG_REGION_STATE}`)
            .then((response) => {
                return response.data;
            })
            .catch((e: any) => {
                return null;
            })
    }

    GetAccessibleOrgs = async (userId: string): Promise<KeyValuePair[]> => {
        return await this.get(`${endpoints.GET_ACCESSIBLE_ORGS_BY_USER_ID}/${userId}`)
            .then((response) => {
                return response.data;
            })
            .catch((e: any) => {
                return null;
            })
    }

    GetStates = async (throwOnError = false): Promise<Reference[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_STATES_BY_LOGIN_USER}`)
            .then((response) => {
                return response.data;
            })
            .catch((_) => {
                return null;
            })
    }

    GetRegions = async (throwOnError = false): Promise<KeyValuePair[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_REGIONS_BY_LOGIN_USER}`)
            .then((response) => {
                return response.data;
            })
            .catch((e: any) => {
                if (throwOnError) {
                    throw new Error('Failed to get employed by org regions', { cause: e });
                }

                return null;
            })
    }

    GetUserAssignments = async (request: UserAssignmentRequest): Promise<UserAssignment[]> => {
        const params = new URLSearchParams({...request});
        const qs = params.toString();
        return await this.get(`${endpoints.GET_USER_ASSIGNMENTS}?${qs}`)
            .then((response) => {
                return response.data;
            })
            .catch((err) => {
                //TODO: add proper error processing
                return null
            });
    }

    CreateEmployedByOrgRegion = async (id: string, name: string, description: string) => {
        return await this.post(`${endpoints.POST_ORGANIZATIONS_EMPLOYED_BY_ORG_REGION}`, {employedByOrgId: id, regionName: name, description, })
            .then((response) => {
                return response.data;
            })
            .catch((error) => {
                return GetErrorsInfoFromException(error);
            })
    }

    UpdateEmployedByOrgRegion = async (id: string, orgId: string, name: string, description: string) => {
        return await this.put(`${endpoints.POST_ORGANIZATIONS_EMPLOYED_BY_ORG_REGION}/${id}`, {employedByOrgId: orgId, regionName: name, description, })
            .then((response) => {
                return response.data;
            })
            .catch(error => {
                return GetErrorsInfoFromException(error);
            })
    }
    
    GetAccessibleOrgRegionByOrgId = async (id: string): Promise<AccessibleOrgRegion[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_ACCESSIBLE_ORG_REGIONS}/${id}`)
            .then((response) => {
                return response.data;
            })
            .catch((_) => {
                return null;
            });
    }

    CreateAccessibleOrgRegion = async (orgId: string, regionId: string): Promise<IdentityResult> => {
        return await this.post(`${endpoints.POST_ORGANIZATIONS_ACCESSIBLE_ORG_REGION}`, {accessibleOrgId: orgId, employedByOrgRegionId: regionId})
            .then((response) => {
                return response.data;
            })
            .catch((error) => {
                return error.response.data;
            })
    }

    UpdateAccessibleOrgRegion = async (id: string, orgId: string, regionId: string): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_ORGANIZATIONS_ACCESSIBLE_ORG_REGION}/${id}`, {accessibleOrgId: orgId, employedByOrgRegionId: regionId})
            .then((response) => {
                return response.data;
            })
            .catch((error) => {
                return error.response.data;
            });
    }

    UpdateAccessibleOrgRegions = async (orgId: string, regionIds: string[]): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_ORGANIZATIONS_ACCESSIBLE_ORG_REGIONS}`, {accessibleOrgId: orgId, employedByOrgRegionIds: regionIds})
            .then((response) => {
                return response.data;
            })
            .catch((error) => {
                return error.response.data;
            });
    }

    GetAllEmployedByOrgRegions = async (): Promise<EmployedByOrgRegion[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_EMPLOYED_BY_ORG_REGIONS}`)
            .then((response) => {
                return response.data;
            })
            .catch((_) => {
                return null;
            })
    }

    GetEmployedByOrgRolesByOrg = async (orgId: string, throwOnError = false): Promise<EmployedByOrgRole[]> => {
        return await this.get(`${endpoints.GET_ORGANIZATIONS_EMPLOYED_BY_ORG_ROLES_BY_ORG}/${orgId}`)
            .then((response) => {
                return response.data;
            })
            .catch((error: any) => {
                if (throwOnError) {
                    throw new Error('Failed to get employed by org roles', { cause: error });
                }

                return null;
            })
    }

    UploadOrdLogo = (item: any) => {
        return this.post(endpoints.POST_ORGANIZATIONS_LOGO, item)
    }

    GetACO = async (): Promise<Organization[]> => {
        return await this.get(`${endpoints.GET_ACO}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    AssignACOsToOrg = async (acoIds: string[], orgId: string, year: number): Promise<IdentityResult> => {
        return await this.post(`${endpoints.ASSIGN_ACO_TO_ORG}/${orgId}?year=${year}`, acoIds)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }

    RemoveSelectedUsersFromOrg = async (organizationid: string, userids: string[]) : Promise<IdentityResult> => {
        try {
            const response = await this.delete(`${endpoints.REMOVE_USERS_FROM_ORGANIZATIONS}/${organizationid}`, { data: userids });
            return response.data;
        } catch (error: any) {
            return GetErrorsInfoFromException(error);
        }
    }

    UpdateFaxInfo = async (orgId: string, userRequest: FaxRequest): Promise<IdentityResult> => {
        return await this.put(`${endpoints.PUT_ORGANIZATIONS_FAX_INFO}/${orgId}`, userRequest)
            .then((response) => {
                return response.data;
            })
            .catch((error) => {
                return error.response.data;
            });
    }
    
    RemoveFaxNumber = async (orgId: string, faxId: number | null): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.DELETE_ORGANIZATIONS_FAX_NUMBER}/${orgId}/${faxId}`)
            .then((response) => {
                return response.data;
            })
            .catch((error) => {
                return error.response.data;
            });
    }

    
    GetOrganizationMetaDataById = async (orgid: string): Promise<Organization> => {
        return await this.get(`${endpoints.GET_ORGANIZATION_METADATA}/${orgid}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
        }

    GetProviderStates = async (throwOnError = false): Promise<Reference[]> => {
        return await this.get(`${endpoints.GET_PROVIDER_STATES_BY_LOGIN_USER}`)
            .then((response) => {
                return response.data;
            })
            .catch((_) => {
                return null;
            })
    }

    GetOnCallSettings = async (facilityId: string): Promise<OnCallSettings | null> => {
        try {
            const response = await this.get(`${endpoints.GET_ONCALL_SETTINGS}/${facilityId}`);
            const data: OnCallConfigResponse = response.data;
            return convertResponseToSettings(data);
        } catch (error) {
            console.error('Error fetching on-call settings:', error);
            return null;
        }
    }

    SaveOnCallSettings = async (facilityId: string, settings: OnCallSettings): Promise<IdentityResult> => {
        try {
            const request = convertSettingsToRequest(facilityId, settings);
            const response = await this.post(endpoints.SAVE_ONCALL_SETTINGS, request);
            return response.data;
        } catch (error: any) {
            console.error('Error saving on-call settings:', error);
            return {
                succeeded: false,
                errors: [{ code: 'SaveError', description: error.response?.data?.message || 'Failed to save on-call settings' }],
            };
        }
    }

    RequestOnCallPhoneNumber = async (facilityId: string): Promise<RequestPhoneNumberResponse> => {
        const response = await this.post(`${endpoints.REQUEST_ONCALL_PHONE_NUMBER}/${facilityId}`);
        return response.data;
    }

    ReleaseOnCallPhoneNumber = async (facilityId: string): Promise<RequestPhoneNumberResponse> => {
        const response = await this.post(`${endpoints.RELEASE_ONCALL_PHONE_NUMBER}/${facilityId}`);
        return response.data;
    }

    SaveWaystarProviderGroup = async (request: WaystarNPIModel): Promise<IdentityResult> => {
        return await this.post(endpoints.WAYSTAR_NPI_CONFIG, request)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }

    GetWaystarProviderGroup = async (orgId: string): Promise<WaystarNPIModel[]> => {
        return await this.get(`${endpoints.WAYSTAR_NPI_CONFIG}/${orgId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    DeleteWaystarProviderGroup = async (id: string): Promise<IdentityResult> => {
        return await this.delete(`${endpoints.WAYSTAR_NPI_CONFIG}/${id}`)
            .then(response => {
                return response.data;
            })
            .catch((error: any) => {
                return GetErrorsInfoFromException(error);
            });
    }
}
