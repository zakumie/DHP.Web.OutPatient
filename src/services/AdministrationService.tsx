
import { AxiosError } from 'axios';
import { GetErrorsInfoFromException, IdentityError } from '../helpers/ErrorsHelper';
import { IMenuItem, IMenuItemElement } from '../helpers/MenuHelper';
import CommonApi from './CommonApi';
import endpoints from './endpoints.json'

export type AssignedFacility = {
  orgId: string,
  stateId: string,
  regionId: string,
  stateName?: string,
  regionName?: string,
  facilityName?: string,
}

export type InputUserRequest = {
  email: string,
  username?: string,
  firstname: string,
  lastname: string,
  phonenumber: string,
  password?: string,
  includeroles?: boolean, 
  orgid?: string,
  roles?: string[],
  includeorganizations?: boolean,
  organizations?: string[],
  signature?: string,
  prefix?: string | null,
  middlename?: string | null,
  suffix?: string | null,
  dateofbirth?: Date | null,
  startdate?: Date | null,
  enddate?: Date | null,
  npinumber?: string | null,
  medicallicensenumber?: string | null,
  deacertificate?: string | null,
  hasdictation?: boolean | null,
  medicallicstaterefid?: string | null,
  deacertstaterefid?: string | null,
  medicallicexpirationdate?: Date | null,
  deacertstateexpirationdate?: Date | null,

  assignedregions?: string[],
  assignedstates?: string[],
  notBillable?: boolean | null
  smsconsent?: boolean
}

export type Role = {
  rolename: string,
  roleid: string,
  linkedusercount: number,
  linkedpermissioncount: number,
  lockedformodification: boolean,
  rolecategory: string;
  billable: boolean;
  roleBillableRefId?: number | null;
}

export type RoleRequest = {
  rolename: string;
  rolecategory: string;
  billable: boolean;
  roleBillableRefId?: number | null;
}

export type IdentityResult = {
  succeeded: boolean,
  errors: IdentityError[]
}

export type KeyValuePair = {
  key: string,
  value: string
}

export type IdAndName = {
  id: string | number,
  name: string 
}

export type User = {
  userid: string,
  username: string,
  email: string,
  firstname?: string,
  lastname?: string,
  phonenumber?: string,
  fullname: string,
  locked: boolean,
  lastlogin?: Date,
  emailconfirmed: boolean,
  orgid: string,
  orgname: string,
  roleids: string[],
  organizationpairs: KeyValuePair[],
  organizationDataSources: OrganizationDataSourceResponse[],
  claims: KeyValuePair[],
  hasimage: boolean,
  imageurl: string,
  requireschangepassword: boolean,
  signature?: string,
  prefix?: string | null,
  middlename?: string | null,
  suffix?: string | null,
  dateofbirth?: Date | null,
  startdate?: Date | null,
  enddate?: Date | null,
  npinumber?: string | null,
  medicallicensenumber?: string | null,
  deacertificate?: string | null,
  hasdictation?: boolean | null,
  medicallicstaterefid?: string | null,
  deacertstaterefid?: string | null,
  medicallicexpirationdate?: Date | null,
  deacertstateexpirationdate?: Date | null,
  organizationAccessibleRegionPairs?: KeyValuePair[],
  defaultTwoFactorAuthenticationMethod?: number | null,
  accessibleStates?: string[],
  notBillable?: boolean | null,
  smsconsent?: boolean,
  inactive?: boolean,
}

export type OrganizationDataSourceResponse = {
  facilityId: string,
  dataSource?: string,
  threeLeggedEnabled?: boolean,
  dataSourceEnabled?: boolean
}

export type UserRoleRequest = {
  roleId: string;
  userIds: string[];
}

export type BulkUsersUpdateRequest = {
  userids: string[],
  roleids: string[],
  assignments: AssignedFacility[],
}

export default class AdminstrationService extends CommonApi {
  GetUsers = async (): Promise<User[]> => {
    return await this.get(endpoints.ADMIN_USERS)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetFacilityUsers = async (orgId: string, includeOrgs: boolean = false, throwOnError = false): Promise<User[]> => {
    const params = new URLSearchParams({ includeOrgs: includeOrgs.toString(), });
    return await this.get(`${endpoints.FACILITY_USERS}/${orgId}?${params}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        if (throwOnError) {
          throw new Error('Failed to get facility users', { cause: error });
        }

        return null;
      });
  }

  GetUserRolesByOrgId = async (orgId: string): Promise<User[]> => {
    return await this.get(`${endpoints.ADMIN_USER_ROLES}/${orgId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  UpdateUserRoles = async (orgId: string, requests: UserRoleRequest[]): Promise<IdentityResult> => {
    return await this.put(`${endpoints.ADMIN_UPDATE_USER_ROLES}/${orgId}/update-user-roles`, requests)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  UpdateUserOrganizations = async (orgId: string, requests: UserRoleRequest[]): Promise<IdentityResult> => {
    return await this.put(`${endpoints.ADMIN_UPDATE_USER_ROLES}/${orgId}/update-user-organizations`, requests)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }


  GetRoles = async (throwOnError = false): Promise<Role[]> => {
    return await this.get(endpoints.ADMIN_ROLES)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        if (throwOnError) {
          throw new Error('Failed to get roles', { cause: error });
        }

        return null;
      });
  }

  LockOrUnlockUser = async (userid: string): Promise<boolean> => {
    return await this.post(`${endpoints.ADMIN_LOCK_OR_UNLOCK}/${userid}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetUserById = async (userid: string): Promise<User> => {
    return await this.get(`${endpoints.CRUD_USER_OP_SUFFIX}/${userid}`).then(response => {
      return response.data;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetRoleById = async (roleid: string): Promise<Role> => {
    return await this.get(`${endpoints.CRUD_ROLE_OP_SUFFIX}/${roleid}`).then(response => {
      return response.data;
    })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  CreateUser = async (userRequest: InputUserRequest): Promise<IdentityResult> => {
    return await this.post(endpoints.CRUD_USER_OP_SUFFIX, userRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  UpdateUser = async (userid: string,userRequest: InputUserRequest): Promise<IdentityResult> => {
    return await this.put(`${endpoints.CRUD_USER_OP_SUFFIX}/${userid}`, userRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  BulkUpdateUsers = async (request: BulkUsersUpdateRequest): Promise<IdentityResult> => {
    return await this.post(`${endpoints.ADMIN_BULK_UPDATE_USERS}`, request)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  GetUserRoles = async (userid: string): Promise<Role[]> => {
    return await this.get(`${endpoints.ADMIN_GET_USER_ROLES}/${userid}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  CreateRole = async (roleRquest: RoleRequest): Promise<IdentityResult> => {
    return await this.post(endpoints.CRUD_ROLE_OP_SUFFIX, roleRquest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  DuplicateRole = async (roleId: string): Promise<IdentityResult> => {
    return await this.post(`${endpoints.POST_DUPLICATE_ROLE}/${roleId}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      })
  }

  UpdateRole = async (roleid: string, roleRequest: { rolename: string, rolecategory: string} ): Promise<IdentityResult> => {
    return await this.put(`${endpoints.CRUD_ROLE_OP_SUFFIX}/${roleid}`, roleRequest)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }
  
  DeleteRole = async (roleid: string): Promise<IdentityResult> => {
    return await this.delete(`${endpoints.CRUD_ROLE_OP_SUFFIX}/${roleid}`)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }  

  GetMenuByRoleId = async (roleid: string): Promise<IMenuItem[]> => {
    return await this.get(`${endpoints.ADMIN_GET_FEATURES_BY_ROLE_ID}/${roleid}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetPermissionsByRoleId = async (roleid: string): Promise<IMenuItemElement[]> => {
    return await this.get(`${endpoints.ADMIN_GET_PERMISSIONS_BY_ROLE_ID}/${roleid}`)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetFeatures = async (): Promise<IMenuItem[]> => {
    return await this.get(endpoints.ADMIN_GET_FEATURES)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  GetPermissions = async (): Promise<IMenuItem[]> => {
    return await this.get(endpoints.ADMIN_GET_PERMISSIONS)
      .then(response => {
        return response.data;
      })
      .catch((error: AxiosError<{ additionalInfo: string }>) => {
        return null;
      });
  }

  UpdateRolePermissions = async (roleid: string,permissions: string[] ): Promise<IdentityResult> => {
    return await this.patch(`${endpoints.ADMIN_UPDATE_ROLE_PERMISSIONS}/${roleid}`, permissions)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

  UpdateRoleFeatures = async (roleid: string,permissions: string[] ): Promise<IdentityResult> => {
    return await this.patch(`${endpoints.ADMIN_UPDATE_ROLE_FEATURES}/${roleid}`, permissions)
      .then(response => {
        return response.data;
      })
      .catch((error: any) => {
        return GetErrorsInfoFromException(error);
      });
  }

}

