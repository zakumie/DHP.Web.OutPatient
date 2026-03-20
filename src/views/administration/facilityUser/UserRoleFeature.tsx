import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { t } from "i18next";
import { CModal, CModalBody, CForm, CSpinner, CCol, CRow } from "@coreui/react-pro";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { Box, Button, Checkbox, FormControlLabel, FormGroup, Grid, Menu, MenuItem, Radio, RadioGroup, Tooltip } from "@mui/material";
import { useMultiState } from "hooks/useMultiState";
import AdministrationService, { Role, User, UserRoleRequest } from "services/AdministrationService";
import { useCurrentUser } from "modules/current-user";
import { useService } from "contexts/ServicesContext";
import KeyboardDoubleArrowRightOutlinedIcon from '@mui/icons-material/KeyboardDoubleArrowRightOutlined';
import KeyboardDoubleArrowLeftOutlinedIcon from '@mui/icons-material/KeyboardDoubleArrowLeftOutlined';
import { Severity } from "components/notifications/GeneralSnackBar";
import { formatFullName, userFullNameSorter } from "helpers/GlobalHelper";
import { useAlert } from "hooks/useAlert";
import FilterListIcon from '@mui/icons-material/FilterList';
import { useOptionMenu } from "hooks/useOptionMenu";
import { PrimaryButton } from "components/buttons/PrimaryButton";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import OrganizationService, { EmployedByOrgRegion, EmployedByOrgRole } from "services/OrganizationService";
import ReferenceService, { Reference } from "services/ReferenceService";
import configData from "config.json"
import "./facility_user.scss"
import { StringKeys } from "types/common.types";
import { ALPHABET_SORT_TYPES, STATUS_SORT_TYPES } from "constants/globalConstants";

interface UserRoleFeatureProps {
    header?: string,
    organizationName: string,
    orgId?: string,
    roles: Role[],
    categoryRoleId: string,
    itemsLabel?: string;

    handelEditRoleClose: () => void,
    onReload: () => void,
    onFilterUsersBySelection?: (selection: string, users: User[]) => User[],
    onFetchUsers?: () => User[],
    onSubmit?: (event: FormEvent<HTMLFormElement> | any, requests: UserRoleRequest[]) => void,
}

interface UserRoleUpdateModel {
    assignedUsers: User[],
    roleId: string,
    selectedAssignedUserIds?: string[],
    selectedUnassignedUserIds?: string[],
}

const DialogTitleCodes = {
    '0': 'rolemanager.modals.userRoleTitle',
    '1': 'rolemanager.modals.userFeatureSubscriptionTitle',
    '2': 'rolemanager.modals.userEncounterTemplatesTitle',
} as Record<string, string>;

const ItemsLabelCodes = {
    '0': 'rolemanager.labels.role',
    '1': 'rolemanager.labels.featuresubscription',
    '2': 'rolemanager.labels.encountertemplates',
    'facilities': 'rolemanager.labels.facilities',
} as Record<string, string>;

type SearchTermKey<T> = StringKeys<T> | ((item: T) => string);

type FilterOperator<T> = (item: T, filterValue: string) => boolean;

type ExtraFilterLookup<T> = Record<string, {
    value: string;
    match: FilterOperator<T>;
}>

const getSearchTermKeyValue = <T,>(item: T, searchTermKey: SearchTermKey<T>) => {
    let value: string;
    if (typeof searchTermKey === 'function') {
        value = searchTermKey(item)
    } else {
        value = String(item[searchTermKey])
    }
    return value;
}

const useUserRoleSortFilterList = <T, F extends ExtraFilterLookup<T>>(initialList: T[], searchTermKey: SearchTermKey<T>, sortIndex: number | undefined, initialExtraFilters: F) => {

    const [searchTerm, setSearchTerm] = useState("")
    const [extraFilters, setExtraFilters] = useState(initialExtraFilters)

    const handleExtraFilterChange = useCallback((key: keyof F, value: string) => {
        setExtraFilters(prevFilters => ({
            ...prevFilters,
            [key]: {
                ...prevFilters[key],
                value
            }
        }))
    }, [])

    const filteredSortedItems = useMemo(() => {
        const filteredItems = [...initialList.filter(item => {
                const value = getSearchTermKeyValue(item, searchTermKey)
                return value.toLowerCase().includes(searchTerm.toLowerCase())
            }).filter(item => Object.entries(extraFilters).every(([_, value]) => value?.match(item, value.value)))
        ]
        if (sortIndex === 0) {
            return filteredItems.sort((a, b) => {
                const aValue = getSearchTermKeyValue(a, searchTermKey);
                const bValue = getSearchTermKeyValue(b, searchTermKey);
                return aValue.localeCompare(bValue)
            })
        } else if (sortIndex === 1) {
            return filteredItems.sort((a, b) => {
                const aValue = getSearchTermKeyValue(a, searchTermKey);
                const bValue = getSearchTermKeyValue(b, searchTermKey);
                return bValue.localeCompare(aValue)
            })
        } else {
            return filteredItems;
        }
    }, [initialList, searchTermKey, searchTerm, extraFilters, sortIndex])

    return [searchTerm, setSearchTerm, filteredSortedItems, extraFilters, handleExtraFilterChange] as const;

}

const statusFilter = (user: User, filterValue: string) => {
    if (filterValue === "Active") return !user.locked
    if (filterValue === "Inactive") return user.locked
    return true;
}

const roleFilter = (user: User, filterValue: string) => {
    if (filterValue === "") return true;
    return user.roleids.includes(filterValue)
}

const regionFilter = (user: User, filterValue: string) => {
    if (filterValue === "") return true;
    return Boolean(user.organizationAccessibleRegionPairs?.map(u => u.value).includes(filterValue))
}

const stateFilter = (user: User, filterValue: string) => {
    if (filterValue === "") return true;
    return Boolean(user.accessibleStates?.includes(filterValue))
}

function UserRoleFeature({ 
    header,
    handelEditRoleClose, 
    organizationName, 
    roles, 
    onReload, 
    categoryRoleId = '0', 
    onFilterUsersBySelection = (s, u) => u.filter(user => user.roleids.includes(s)),
    onFetchUsers,
    onSubmit, 
}: UserRoleFeatureProps) {

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({
        isLoading: true,
        users: [] as User[],
        roles: roles,
        assignedUsers: [] as User[],
        selectedRoleId: roles.length > 0 ? roles[0].roleid : '',
        selectedAssignedUserIds: [] as string[],
        selectedUnassignedUserIds: [] as string[],
        roleUpdates: [] as UserRoleUpdateModel[]
    });

    const [orgRoles, setOrgRoles] = useState<EmployedByOrgRole[]>([])
    const [orgRegions, setOrgRegions] = useState<EmployedByOrgRegion[]>([])
    const [orgStates, setOrgStates] = useState<Reference[]>([])

    // Role Sort Option Menu
    const [roleMenuAnchorEl, roleMenuOpen, roleMenuSelectedIndex, roleMenuHandleClick, roleMenuHandleClose, roleMenuHandleSortItemClick] = useOptionMenu(undefined);
    const [roleSearchTerm, setRoleSearchTerm, filteredSortedRoles] = useUserRoleSortFilterList(componentState.roles, "rolename", roleMenuSelectedIndex, {})

    // Assigned User Option Menu
    const [assignedMenuAnchorEl, assignedMenuOpen, assignedMenuSelectedIndex, assignedMenuHandleClick, assignedMenuHandleClose, assignedMenuHandleSortItemClick] = useOptionMenu(undefined);
    const [assignedUserSearchTerm, setAssignedUserSearchTerm, filteredSortedAssignedUsers, assignedUserExtraFilter, setAssignedUserExtraFilters] = useUserRoleSortFilterList(componentState.assignedUsers, u => formatFullName(u.firstname, u.lastname), assignedMenuSelectedIndex, {
        'status': { value: '' as string, match: statusFilter },
        'role': { value: '' as string, match: roleFilter },
        'region': { value: '' as string, match: regionFilter },
        'state': { value: '' as string, match: stateFilter }
    } as const)

    // All User Option Menu
    const [allUserMenuAnchorEl, allUserMenuOpen, allUserMenuSelectedIndex, allUserMenuHandleClick, allUserMenuHandleClose, allUserMenuHandleSortItemClick] = useOptionMenu(undefined);
    const [allUserSearchTerm, setAllUserSearchTerm, filteredSortedUnassignedUsers, allUserExtraFilters, setAllUserExtraFilters] = useUserRoleSortFilterList(componentState.users.filter(user => !componentState.assignedUsers.some(u => u.userid === user.userid)), u => formatFullName(u.firstname, u.lastname), allUserMenuSelectedIndex, {
        'status': { value: '' as string, match: statusFilter },
        'role': { value: '' as string, match: roleFilter },
        'region': { value: '' as string, match: regionFilter },
        'state': { value: '' as string, match: stateFilter }
    } as const)

    const currentUser = useCurrentUser();
    const administrationService = useService(AdministrationService);
    const organizationService = useService(OrganizationService);
    const referenceService = useService(ReferenceService);
    const alert = useAlert();

    function buildRequests() {
        const requests = [...componentState.roleUpdates, {
            assignedUsers: componentState.assignedUsers,
            roleId: componentState.selectedRoleId,
        }].map(item => {
            const userIds = item.assignedUsers.map(x => x.userid);
            const roleUpdate: UserRoleRequest = {
                roleId: item.roleId,
                userIds: userIds
            }
            return roleUpdate;
        });

        return requests;
    }

    const handleOnSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        event.preventDefault();
        event.stopPropagation();
        if(onSubmit) {
            onSubmit(event, buildRequests());
            return;
        } else {
            if (roles.length > 0) {
                const requests = buildRequests();
                await administrationService.UpdateUserRoles(currentUser.orgid, requests).then(res => {
                    if (res.succeeded) {
                        onReload();
                        alert(Severity.Success, t('rolemanager.notifications.confirmUpdateUserRole'))
                    } else {
                        alert(Severity.Error, res.errors.map(x => x.description).join(', '))
                    }
                }).finally(() => handelEditRoleClose())
            }
        }
    }

    const handleRoleChange = (roleId: string) => {
        const index = componentState.roleUpdates.findIndex(item => item.roleId === roleId);
        let newRoleUpdate: UserRoleUpdateModel;
        if (index === -1) {
            let assignedUsers = onFilterUsersBySelection(roleId, componentState.users);

            newRoleUpdate = {
                assignedUsers: assignedUsers,
                roleId: roles.length > 0 ? roles[0].roleid : '',
                selectedAssignedUserIds: [],
                selectedUnassignedUserIds: []
            }
        } else {
            newRoleUpdate = componentState.roleUpdates.splice(index, 1)[0];
        }

        handleMultipleChange({
            roleUpdates: [...componentState.roleUpdates, {
                roleId: componentState.selectedRoleId,
                assignedUsers: componentState.assignedUsers,
                selectedAssignedUserIds: componentState.selectedAssignedUserIds,
                selectedUnassignedUserIds: componentState.selectedUnassignedUserIds
            }],
            assignedUsers: newRoleUpdate.assignedUsers,
            selectedAssignedUserIds: newRoleUpdate.selectedAssignedUserIds,
            selectedUnassignedUserIds: newRoleUpdate.selectedUnassignedUserIds,
            selectedRoleId: roleId,
        })
    }

    const handleSelectedUser = (userId: string, isAssignedUser: boolean) => {
        const handleSelectedUserHelper = (idArray: "selectedAssignedUserIds" | "selectedUnassignedUserIds") => {
            const index = componentState[idArray].findIndex(x => x === userId);
            if (index === -1) {
                handleIndividualChange([...componentState[idArray], userId], idArray)
            } else {
                componentState[idArray].splice(index, 1);
                handleIndividualChange([...componentState[idArray]], idArray)
            }        
        }
        if (isAssignedUser) {
            handleSelectedUserHelper("selectedAssignedUserIds")
        } else {
            handleSelectedUserHelper("selectedUnassignedUserIds")
        }
    }

    const handleSelectedAllUser = (isAssignedUser: boolean) => {
        const handleSelectedAllUserHelper = (filteredArray: User[], idArray: "selectedAssignedUserIds" | "selectedUnassignedUserIds") => {
            const newUserIds = filteredArray.every(user => componentState[idArray].some(id => id === user.userid)) ? [] : [...filteredArray.map(user => user.userid)]
            handleIndividualChange(newUserIds, idArray)
        }
        if (isAssignedUser) {
            handleSelectedAllUserHelper(filteredSortedAssignedUsers, 'selectedAssignedUserIds')
        } else {
            handleSelectedAllUserHelper(filteredSortedUnassignedUsers, 'selectedUnassignedUserIds')
        }
    }

    const handleUnassignedUserClick = () => {
        const assignedUsers = componentState.assignedUsers.filter(x => !componentState.selectedAssignedUserIds.includes(x.userid));
        handleMultipleChange({
            assignedUsers: assignedUsers,
            selectedAssignedUserIds: [],
        })
    }

    const handleAssignedUserClick = () => {
        let assignedUsers = [
            ...filteredSortedUnassignedUsers.filter(x => componentState.selectedUnassignedUserIds.includes(x.userid)),    
            ...componentState.assignedUsers,
        ];
        assignedUsers.sort(userFullNameSorter);
        handleMultipleChange({
            assignedUsers,
            selectedUnassignedUserIds: []
        })
    }

    const fetchUsers = async () => {
        if(onFetchUsers) {
            const users = onFetchUsers();
            users.sort(userFullNameSorter);
            const filteredAssignedUsers = onFilterUsersBySelection(componentState.selectedRoleId, users);
            filteredAssignedUsers.sort(userFullNameSorter);
            handleMultipleChange({
                users,
                assignedUsers: filteredAssignedUsers,
                isLoading: false,
            });
        } else {
            await administrationService.GetUserRolesByOrgId(currentUser.orgid)
            .then(users => {
                const sortedUsers = [...users];
                sortedUsers.sort(userFullNameSorter);
                const filteredAssignedUsers = onFilterUsersBySelection(componentState.selectedRoleId, users);
                filteredAssignedUsers.sort(userFullNameSorter);
                handleMultipleChange({
                    users: sortedUsers,
                    assignedUsers: filteredAssignedUsers,
                    isLoading: false
                });
            });
        }
    }

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        const getDerivedEmployedAtOrgInformation = async () => {
            const [derivedRoles, derivedRegions, derivedFacilites, references] = await Promise.all([
                organizationService.GetEmployedByOrgRolesByOrg(currentUser.orgid),
                organizationService.GetEmployedByOrgRegions(currentUser.orgid),
                organizationService.GetFacilityOrganizations(currentUser.orgid),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.STATES)
            ]) 
            const facilityStates = derivedFacilites.map(facility => facility.organizationaddress.state)
            const derivedStates = references.filter(reference => facilityStates.includes(reference.id.toString()))
            setOrgRoles(derivedRoles)
            setOrgRegions(derivedRegions)
            setOrgStates(derivedStates)
        }
        getDerivedEmployedAtOrgInformation()
    }, [organizationService, referenceService, currentUser])

    return (
        <CModal className="user-role-feature-modal" size="xl" alignment="center" backdrop="static" visible={true} onClose={handelEditRoleClose}>
            <ModalHeader titleCode={header ?? DialogTitleCodes[categoryRoleId] ?? DialogTitleCodes['0']} />
            {componentState.isLoading ? (
                <div className="window-spinner"><CSpinner color="primary" variant="grow" /></div>
            ) : (<CForm className="row w-100 g-3 needs-validation mx-0" onSubmit={handleOnSubmit}>
                <CModalBody className="form-body">
                    <div className="line-separation">
                        <span style={{ marginRight: '4px' }} className="label-blue">{t('usermanager.labels.organization')}: </span>
                        <span>{organizationName}</span>
                    </div>
                    <Grid container spacing={1}>
                        <Grid item xs={3} >
                            <Box className="thin-border overflow-scroll" padding={1} height={"60vh"}>
                                <div className="d-flex" style={{ gap: "4px" }}>
                                    <label className="label-blue"><b>{t(ItemsLabelCodes[categoryRoleId] ?? ItemsLabelCodes['0'])}</b></label>
                                    <div style={{ cursor: "pointer" }} onClick={roleMenuHandleClick}><FilterListIcon style={{ width: "12px", height: "12px" }}/></div>
                                </div>
                                <Menu
                                    id="role-menu"
                                    anchorEl={roleMenuAnchorEl}
                                    open={roleMenuOpen}
                                    anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'right',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                    onClose={roleMenuHandleClose}
                                    MenuListProps={{
                                        'aria-labelledby': 'basic-button',
                                    }}
                                >
                                    {
                                        ALPHABET_SORT_TYPES.map((sortType, index) => (
                                            <MenuItem key={index} className='ai-favorite-prompt-menu-item' style={{ fontFamily: "roboto-regular", fontSize: "12px" }} selected={roleMenuSelectedIndex === index} onClick={e => roleMenuHandleSortItemClick(e, index)}>{sortType}</MenuItem>
                                        ))
                                    }
                                </Menu>
                                <input value={roleSearchTerm} className="macro-text-area mt-2" placeholder="Search Role" style={{ padding: "5px 10px", marginRight: "4px" }} onChange={e => setRoleSearchTerm(e.target.value)}/>
                                <RadioGroup name="radio-buttons-group">
                                    {
                                        filteredSortedRoles.map(role => (
                                            <FormControlLabel 
                                                id={role.roleid}
                                                value={role.roleid}
                                                control={
                                                    <Radio 
                                                        size="small" 
                                                        checked={componentState.selectedRoleId === role.roleid} 
                                                        onChange={e => handleRoleChange(e.target.value)} 
                                                    />
                                                }
                                                label={role.rolename} 
                                            />
                                        ))
                                    }
                                </RadioGroup>
                            </Box>
                        </Grid>
                        <Grid item xs={4} >
                            <Box className="thin-border overflow-scroll" padding={1} height={"60vh"}>
                                <div className="d-flex" style={{ gap: "4px" }}>
                                    <label className="label-blue"><b>{t("rolemanager.labels.assignedUsers")}</b></label>
                                    <div style={{ cursor: "pointer" }} onClick={assignedMenuHandleClick}><FilterListIcon style={{ width: "12px", height: "12px" }}/></div>
                                </div>
                                <Menu
                                    id="assigned-user-menu"
                                    anchorEl={assignedMenuAnchorEl}
                                    open={assignedMenuOpen}
                                    anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'right',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                    onClose={assignedMenuHandleClose}
                                    MenuListProps={{
                                        'aria-labelledby': 'basic-button',
                                    }}
                                >
                                    {
                                        ALPHABET_SORT_TYPES.map((sortType, index) => (
                                            <MenuItem key={index} className='ai-favorite-prompt-menu-item' style={{ fontFamily: "roboto-regular", fontSize: "12px" }} selected={assignedMenuSelectedIndex === index} onClick={e => assignedMenuHandleSortItemClick(e, index)}>{sortType}</MenuItem>
                                        ))
                                    }
                                </Menu>
                                <input value={assignedUserSearchTerm} className="macro-text-area mt-2" placeholder="Search Assigned User" style={{ padding: "5px 10px", marginRight: "4px" }} onChange={e => setAssignedUserSearchTerm(e.target.value)}/>
                                <CRow className="mt-1">
                                    <CCol xs={3}>
                                        <span>Status</span>
                                        <SelectDropdown value={assignedUserExtraFilter.status.value} onChange={e => setAssignedUserExtraFilters("status", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                STATUS_SORT_TYPES.map((statusType, index) => (
                                                    <option key={index} value={statusType}>{statusType}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol xs={3}>
                                        <span>Role</span>
                                        <SelectDropdown value={assignedUserExtraFilter.role.value} onChange={e => setAssignedUserExtraFilters("role", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                orgRoles.map(orgRole => (
                                                    <option key={orgRole.id} value={orgRole.roleId}>{orgRole.roleName}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol xs={3}>
                                        <span>Region</span>
                                        <SelectDropdown value={assignedUserExtraFilter.region.value} onChange={e => setAssignedUserExtraFilters("region", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                orgRegions.map(orgRegion => (
                                                    <option key={orgRegion.id} value={orgRegion.id}>{orgRegion.regionName}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol xs={3}>
                                        <span>State</span>
                                        <SelectDropdown value={assignedUserExtraFilter.state.value} onChange={e => setAssignedUserExtraFilters("state", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                orgStates.map(orgState => (
                                                    <option key={orgState.id} value={orgState.id}>{orgState.value}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                </CRow>
                                <FormGroup>
                                    <FormControlLabel 
                                        control={
                                            <Checkbox 
                                                size="small"
                                                checked={componentState.selectedAssignedUserIds.length > 0 && filteredSortedAssignedUsers.every(user => componentState.selectedAssignedUserIds.some(id => id === user.userid))}
                                                onChange={_ => handleSelectedAllUser(true)} 
                                            />
                                        }
                                        label={
                                            <label className="label-blue">{t('global.labels.selectall')}</label>
                                        } 
                                    />
                                    {
                                        filteredSortedAssignedUsers.map(user => (
                                            <FormControlLabel 
                                                key={user.userid}
                                                value={user.userid} 
                                                control={
                                                    <Checkbox 
                                                        size="small"
                                                        checked={componentState.selectedAssignedUserIds.findIndex(id => id === user.userid) !== -1}
                                                        onChange={e => handleSelectedUser(e.target.value, true)} 
                                                    />
                                                }
                                                label={
                                                    <Tooltip title={`Email: ${user.email}`}>
                                                        <label>{formatFullName(user.firstname, user.lastname)}</label>
                                                    </Tooltip>
                                                } 
                                            />
                                        ))
                                    }
                                </FormGroup>
                            </Box>
                        </Grid>
                        <Grid item xs={1} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <Button sx={{ textTransform: 'none', marginBottom: '10px' }}
                                disabled={roles.length === 0 || componentState.selectedUnassignedUserIds.length === 0}
                                size='small'
                                startIcon={<KeyboardDoubleArrowLeftOutlinedIcon />}
                                onClick={handleAssignedUserClick}
                            >
                                {t('global.buttons.text.add')}
                            </Button>
                            <Button sx={{ textTransform: 'none' }}
                                disabled={componentState.selectedAssignedUserIds.length === 0}
                                size='small'
                                endIcon={<KeyboardDoubleArrowRightOutlinedIcon />}
                                onClick={handleUnassignedUserClick}
                            >
                                {t('global.buttons.text.remove')}
                            </Button>
                        </Grid>
                        <Grid item xs={4} >
                            <Box className="thin-border overflow-scroll" padding={1} height={"60vh"}>
                                <div className="d-flex" style={{ gap: "4px" }}>
                                    <label className="label-blue"><b>{t("rolemanager.labels.allUsers")}</b></label>
                                    <div style={{ cursor: "pointer" }} onClick={allUserMenuHandleClick}><FilterListIcon style={{ width: "12px", height: "12px" }}/></div>
                                </div>
                                <Menu
                                    id="all-user-menu"
                                    anchorEl={allUserMenuAnchorEl}
                                    open={allUserMenuOpen}
                                    anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'right',
                                    }}
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                    onClose={allUserMenuHandleClose}
                                    MenuListProps={{
                                        'aria-labelledby': 'basic-button',
                                    }}
                                >
                                    {
                                        ALPHABET_SORT_TYPES.map((sortType, index) => (
                                            <MenuItem key={index} className='ai-favorite-prompt-menu-item' style={{ fontFamily: "roboto-regular", fontSize: "12px" }} selected={allUserMenuSelectedIndex === index} onClick={e => allUserMenuHandleSortItemClick(e, index)}>{sortType}</MenuItem>
                                        ))
                                    }
                                </Menu>
                                <input value={allUserSearchTerm} className="macro-text-area mt-2" placeholder="Search All Users" style={{ padding: "5px 10px", marginRight: "4px" }} onChange={e => setAllUserSearchTerm(e.target.value)}/>
                                <CRow className="mt-1">
                                    <CCol xs={3}>
                                        <span>Status</span>
                                        <SelectDropdown value={allUserExtraFilters.status.value} onChange={e => setAllUserExtraFilters("status", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                STATUS_SORT_TYPES.map((statusType, index) => (
                                                    <option key={index} value={statusType}>{statusType}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol xs={3}>
                                        <span>Role</span>
                                        <SelectDropdown value={allUserExtraFilters.role.value} onChange={e => setAllUserExtraFilters("role", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                orgRoles.map(orgRole => (
                                                    <option key={orgRole.id} value={orgRole.roleId}>{orgRole.roleName}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol xs={3}>
                                        <span>Region</span>
                                        <SelectDropdown value={allUserExtraFilters.region.value} onChange={e => setAllUserExtraFilters("region", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                orgRegions.map(orgRegion => (
                                                    <option key={orgRegion.id} value={orgRegion.id}>{orgRegion.regionName}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                    <CCol xs={3}>
                                        <span>State</span>
                                        <SelectDropdown value={allUserExtraFilters.state.value} onChange={e => setAllUserExtraFilters("state", e.target.value)}>
                                            <option key={-1} value="">Select...</option>
                                            {
                                                orgStates.map(orgState => (
                                                    <option key={orgState.id} value={orgState.id}>{orgState.value}</option>
                                                ))
                                            }
                                        </SelectDropdown>
                                    </CCol>
                                </CRow>
                                <FormGroup>
                                    <FormControlLabel 
                                        control={
                                            <Checkbox 
                                                size="small"
                                                checked={componentState.selectedUnassignedUserIds.length > 0 && filteredSortedUnassignedUsers.every(user => componentState.selectedUnassignedUserIds.some(id => id === user.userid))}
                                                onChange={_ => handleSelectedAllUser(false)} 
                                            />
                                        }
                                        label={
                                            <label className="label-blue">{t('global.labels.selectall')}</label>
                                        } 
                                    />
                                    {
                                        filteredSortedUnassignedUsers.map(user => (
                                            <FormControlLabel 
                                                key={user.userid}    
                                                value={user.userid} 
                                                control={
                                                    <Checkbox 
                                                        size="small"
                                                        checked={componentState.selectedUnassignedUserIds.findIndex(id => id === user.userid) !== -1}
                                                        onChange={e => handleSelectedUser(e.target.value, false)} 
                                                    />
                                                }
                                                label={
                                                    <Tooltip title={`Email: ${user.email}`}>
                                                        <label>{formatFullName(user.firstname, user.lastname)}</label>
                                                    </Tooltip>
                                                } 
                                            />
                                        ))
                                    }
                                </FormGroup>
                            </Box>
                        </Grid>
                    </Grid>
                </CModalBody>
                <ModalFooter>
                    <TertiaryButton className="me-2" onClick={handelEditRoleClose} type="button">
                        {t('global.buttons.text.close')}
                    </TertiaryButton>
                    <PrimaryButton disabled={roles.length === 0} className="ms-2" type="submit">
                        {t('global.buttons.text.update')}
                    </PrimaryButton>
                </ModalFooter>
            </CForm>)}

        </CModal>
    )
}

export default UserRoleFeature;