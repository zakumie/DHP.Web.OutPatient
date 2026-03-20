import { useEffect, memo, useCallback, Suspense, useMemo } from "react";
import { useSelector } from "react-redux";
import { t } from "i18next";
import { CCardBody, CCard, CSpinner, CCol, CRow } from "@coreui/react-pro";
import EditIcon from '@mui/icons-material/Edit';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import AddIcon from '@mui/icons-material/Add';

// context
import { useService } from '../../contexts/ServicesContext';

// services
import AdminstrationService, { AssignedFacility, KeyValuePair, Role, User } from "../../services/AdministrationService";
import OrganizationService, { EmployedByOrgRole } from "../../services/OrganizationService";

// components
import EditUser from "../../views/administration/facilityUser/EditUser";
import ActionButton from "../../components/buttons/ActionButton";
import { IconButton } from "../../components/buttons/IconButton";
import Grid from "../../components/grid/Grid";

// helpers & hooks
import { useMultiState } from "../../hooks/useMultiState";
import { useFacilityOrganization } from "../../views/administration/facilityUser/useFacilityOrganizations";
import { getReferencesSelectOptionByType, normalizePhone, unique } from "../../helpers/GlobalHelper";
import { getBadge } from "../../helpers/AdministrationHelper";

// config
import configData from '../../config.json'
import {ErrorAlert} from "../../components/errorAlert/ErrorAlert";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import UserRoleFeature from "views/administration/facilityUser/UserRoleFeature";
import { SelectOption } from "components/form/SelectControl";
import ReferenceService from "services/ReferenceService";
import MenuButton from "components/buttons/MenuButton";
import { enumerate } from "helpers/TreeHelper";
import { Severity } from "components/notifications/GeneralSnackBar";
import MultiSelect from "components/multiSelect/MultiSelect";
import { userSelector } from "selectors/rootSelectors";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import { useAlert } from "hooks/useAlert";

const UserManager = () => {
    type SelectedRoleCategory = "0"|"1"|"2"|null;

    const connectedUser = useSelector(userSelector)
    const alert = useAlert();
    const { employmentOrganization, regionTree, stateTree, availableRegions, } = useFacilityOrganization();

    // state
    const initialState = {
        users: [] as User[],
        newUserLoading: true,
        newUserVisible: false,
        editUserLoading: true,
        editUserVisible: false,
        roles: [] as Role[],
        rolesToEdit: [] as Role[],
        selectedUser: undefined as string | undefined,
        isLoaded: false,
        error: null as Error | null,
        roleOptions: [] as Option[],
        bulkUpdateVisible: false,
        facilitiesEditorVisible: false,
        selectedFacilities: [] as AssignedFacility[],
        states: [] as SelectOption[],
        roleCategory: null as SelectedRoleCategory,
        reloadData: true,

        bulkUpdateItems: []  as KeyValuePair[],
        bulkModalTitle: undefined as string|undefined,
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    // services
    const administrationService = useService(AdminstrationService);
    const organizationService = useService(OrganizationService);
    const referenceService = useService(ReferenceService);
    
    // permissions
    const [canLockUser, canCreateUser] = useCheckUserPermissions(["LOCK_USER", "CREATE_USER"])

    useEffect(() => {
        const rolesToEdit = componentState.roles.filter(x => x.rolecategory === componentState.roleCategory);
        const bulkUpdateItems = t("usermanager.bulkupdates.updateRolesItems", {returnObjects: true, }) as KeyValuePair[];
        const bulkModalTitle = bulkUpdateItems.find(x => x.key === componentState.roleCategory)?.value;

        handleMultipleChange({
            rolesToEdit,
            bulkUpdateItems,
            bulkModalTitle,
        });
    }, [componentState.roleCategory]);

    const fetchUsersData = useCallback(async(throwOnError = false) => {
        const facilityUsers = await administrationService.GetFacilityUsers(connectedUser.orgid, true, throwOnError);
        handleMultipleChange({
            users: facilityUsers,
            selectedUser: undefined
        })
    },[administrationService, handleMultipleChange, connectedUser.orgid]);

    const toggleActivateHandler = useCallback(async(user: User) => {
        if(user.userid === connectedUser.userid) return;
        
        if (await administrationService.LockOrUnlockUser(user.userid)) {
            fetchUsersData();
        }
    },[fetchUsersData, administrationService, connectedUser.userid]);

    const onEditUser = (userid: string) => {
        if (componentState.selectedUser !== userid) {  
            handleMultipleChange({
                editUserLoading: true,
                selectedUser: userid
            })   
        }
        handleIndividualChange(true, "editUserVisible")
    }

    useEffect(() => {
        const fetchRolesAndOrganizationsData = async() => {
            const [roles, employedOrgRoles] = await Promise.all([
                administrationService.GetRoles(true),
                organizationService.GetEmployedByOrgRolesByOrg(connectedUser.orgid, true)
            ]);

            // roles only selected for this employment org
            const selectedEmployedOrgRoles = employedOrgRoles.map((role:EmployedByOrgRole) => role.roleId);
            const roleList = roles.filter((role:Role) => selectedEmployedOrgRoles.includes(role.roleid));

            handleIndividualChange(roleList, "roles");
        }

        const fetchStates = async () => {
            const references = await referenceService.GetReferences();
            const states = getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES);
            handleIndividualChange(states, 'states');
        }

        const init = async () => {
            handleMultipleChange({
                isLoaded: false,
                error: null,
            });

            try {
                await fetchUsersData(true);
                await fetchRolesAndOrganizationsData();
                await fetchStates();
            } catch (error: any) {
                const newError = new Error('Can not fetch user data', { cause: error });
                console.error(newError);
                handleMultipleChange({ error: newError });
            } finally {
                handleIndividualChange(true, "isLoaded");
            }
        }
        if (!componentState.isLoaded) {
            init();
        }
    }, [
        fetchUsersData,
        administrationService,
        organizationService,
        componentState.isLoaded,
        connectedUser.orgid,
        connectedUser.organizationpairs,
        connectedUser.roleids,
        handleIndividualChange
    ]);

    useEffect(() => {
        const roleOptions = unique(componentState.users.flatMap(x => x.roleids))
            .map(x => ({ value: x, text: getRoleName(x)}))
            .filter(x => x.text)
            .sort((a, b) => a.text.localeCompare(b.text));

        handleIndividualChange(roleOptions, 'roleOptions');
    }, [componentState.roles, componentState.users]);

    const getActions = (user: User) => {
        return (
            <>
                <td className="py-2">
                    <table>
                        <tbody>
                            <tr>
                                <td>
                                    <ActionButton 
                                        onClick={() => onEditUser(user.userid)} 
                                        color="primary" 
                                        isOutline
                                        inputClassName="app-edit-btn me-1"
                                        text={t('global.buttons.text.edit')}
                                        tooltipText={t('usermanager.buttons.tooltips.display')} 
                                        icon={<EditIcon />}
                                    />
                                </td>
                                {
                                    canLockUser ? (
                                        <td>
                                            <ActionButton
                                                inputClassName={`${user.userid === connectedUser.userid ? "app-locked-btn" : (user.locked ? "btn-main-outline" : "app-delete-btn")} ms-1`} 
                                                onClick={() => toggleActivateHandler(user)}
                                                disabled={user.userid === connectedUser.userid}
                                                text={t(`usermanager.buttons.text.${user.locked ? 'activate' : 'deactivate'}`)}
                                                tooltipText={t(`usermanager.buttons.tooltips.${user.locked ? 'activate' : 'deactivate'}`)} 
                                                icon={user.locked ? <CheckOutlinedIcon /> : <CloseOutlinedIcon />}
                                            />
                                        </td>
                                    ) : null
                                }
                            </tr>
                        </tbody>
                    </table>
                </td>
            </>
        )
    }

    const getRoleName = (id: string) => {
        const role = componentState.roles.find((role) => role.roleid.toLowerCase() === id.toLowerCase());
        return role ? role.rolename : "";
    }

    const getRoles = (roleids: string[]) => {
        const roleChip = (id: string) => {
            const rolename = getRoleName(id);
            return rolename && (
                <div key={id} style={{ marginRight: "5px", marginBottom: "5px", color: "#0070E4", fontWeight: "bold", backgroundColor: "#E2F0FF", borderRadius: "4px", width: "fit-content", padding: "4px 8px" }}>
                    {rolename}
                </div>
            );
        };
        const rolenames = roleids?.map(roleChip);

        return (
            <td>
                <div className="d-flex flex-wrap">
                    {rolenames}
                </div>
            </td>
        );
    }

    const RolesFilter  = (params: { onFilterChange: any, }) => (
        <MultiSelect
            autoFocusSearch
            key={`rolesFilterKey`}
            className="app-form-input roles-multi-select facility-user-roles-multi-select"
            id={`rolesFilter`}
            onChange={(selected: Option[]) => {
                const filterRoleIds = new Set(selected.map(x => x.value));
                params.onFilterChange((rid: string[]) => filterRoleIds.size === 0 ? true : rid.some(x => filterRoleIds.has(x))); // do not filter when no roles is selected, otherwise filter users by roles
            }}
            options={componentState.roleOptions}
            placeholder={t('global.multiselect.placeholder')}
            />
    );

    const columns = [
        { key: 'fullname', label: t('usermanager.labels.fullname'), _style: { backgroundColor: '#F1F3F9' } },
        { key: 'username', label: t('usermanager.labels.username'), _style: { backgroundColor: '#F1F3F9' } },
        { key: 'email', label: t('usermanager.labels.email'), _style: { backgroundColor: '#F1F3F9' } },
        { 
            key: 'roleids', 
            label: t('usermanager.labels.roles'), 
            filter: (_: any, ofc: any) => (<RolesFilter onFilterChange={ofc} />),
              sorter: false,
            _style: { width: '30%', backgroundColor: '#F1F3F9' }
        },
        { key: 'phonenumber', label: t('usermanager.labels.phonenumber'), _style: { backgroundColor: '#F1F3F9' } },
        { key: 'lastlogin', label: t('usermanager.labels.lastlogin'), filter: false,  _style: { backgroundColor: '#F1F3F9' } },
        { key: 'status', label: t('usermanager.labels.status'), filter: false, sorter: false, _style: { backgroundColor: '#F1F3F9' } },
        { key: 'show_details', label: t('global.grids.header.actions'), filter: false, sorter: false,  _style: { backgroundColor: '#F1F3F9' }}
    ];
    const scopedColumns = {
        fullname: (item: User) => { return <td>{(item.fullname ?? "")}</td> },
        phonenumber: (item: User) => { return <td>{normalizePhone(item.phonenumber)}</td> },
        email: (item: User) => { return <td>{(item.email ?? "")}</td> },
        roleids: (item: User) => { return getRoles(item.roleids)},
        lastlogin: (item: User) => { return <td>{(item.lastlogin == null ? "" : (new Date(item.lastlogin)).toLocaleDateString("en-US", { dateStyle: "long" }))}</td> },
        status: (item: User) => { return getBadge(item) },
        show_details: (item: User) => { return getActions(item); }
    };

    // handlers
    const handleStopAddLoading = useCallback( () => handleIndividualChange(false, "newUserLoading"),[handleIndividualChange])
    const handleAddClose = useCallback( () => handleIndividualChange(false, "newUserVisible"),[handleMultipleChange])
    const handleStopEditLoading = useCallback( () => handleIndividualChange(false, "editUserLoading"),[handleIndividualChange])
    const handleEditClose = useCallback( () => handleMultipleChange({editUserVisible: false, selectedUser: undefined}),[handleMultipleChange])

    const onOpenNew = () => {
        handleMultipleChange({newUserLoading: true, newUserVisible: true})
    }

    const rolesToEdit = useMemo(() => componentState.roles.filter(x => x.rolecategory === componentState.roleCategory), [componentState.roleCategory])

    // flatten the facility tree, removing region/states
    const facilitiesToEdit = useMemo(() => {
        const result = [] as Role[];
        enumerate(stateTree?.tree, (e, p) => {
            if(e.level < 2) return;
            result.push({
                roleid: e.item.id ?? e.id,
                rolename: e.item.name ?? e.id,
            } as Role);
        });
        return result;
    }, [stateTree]);
    
    return (
        <CCard className="min-vh-100-calc tab-container-height" style={{ backgroundColor: "white" }}>
            <CCardBody>
                {canCreateUser &&
                    <CRow>
                        <CCol md={12}>
                            <span style={{ float: 'left' }}>
                                <TertiaryButton 
                                    style={{ fontSize: "12px" }} 
                                    className="align-self-start" 
                                    onClick={onOpenNew} 
                                    type="button"
                                    icon={<AddIcon className="me-1" style={{color: '#0070E4', lineHeight: "inherit", fontSize: "inherit"}}/>}
                                >
                                    {t('usermanager.buttons.text.newuser')}
                                </TertiaryButton>
                            </span>
                            <div className="d-flex justify-content-end">
                                <MenuButton
                                    id={"append-to-list"}
                                    tooltipContent={t("usermanager.bulkupdates.updatebutton")}
                                    callback={(val) => handleIndividualChange(val.key as SelectedRoleCategory, "roleCategory")}
                                    items={componentState.bulkUpdateItems}
                                    showTooltip={false}
                                    icon={<EditIcon />}
                                    />
                                <IconButton
                                    tooltipContent={t("usermanager.bulkupdates.updatefacilities")}
                                    icon={<EditIcon />}
                                    callback={() => handleIndividualChange(true, 'facilitiesEditorVisible')} 
                                />
                                
                                <Suspense fallback={<div className="window-spinner"><CSpinner color="primary" variant="grow" /></div>}>
                                    <EditUser
                                        visible={componentState.newUserVisible}
                                        loading={componentState.newUserLoading}
                                        isNewUser={true}
                                        fetchData={fetchUsersData}
                                        roles={componentState.roles}
                                        stateTree={stateTree}
                                        regionTree={regionTree}
                                        employmentOrganization={employmentOrganization}
                                        onStopLoading={handleStopAddLoading}
                                        onClose={handleAddClose}
                                    />
                                </Suspense>
                            </div>
                        </CCol>
                    </CRow>
                }
                {componentState.isLoaded && availableRegions && stateTree && regionTree && employmentOrganization ? (
                    <EditUser
                        visible={componentState.editUserVisible}
                        loading={componentState.editUserLoading}
                        isNewUser={false}
                        fetchData={fetchUsersData}
                        roles={componentState.roles}
                        stateTree={stateTree}
                        regionTree={regionTree}
                        employmentOrganization={employmentOrganization}
                        userid={componentState.selectedUser}
                        onStopLoading={handleStopEditLoading}
                        onClose={handleEditClose}
                    />
                )  : null }
                {componentState.error ? <ErrorAlert error={componentState.error} /> : null}
                {/*@ts-ignore: Overriding column label component incompatibility*/}
                <Grid
                    sortingColumn="username" 
                    sortingDirection="asc"
                    loading={!componentState.isLoaded}
                    columns={columns}
                    scopedColumns={scopedColumns}
                    items={componentState.users}
                    striped={false}
                    inputClassName="table-users sticky-header"
                />
                {componentState.roleCategory &&
                    <UserRoleFeature
                        header={componentState.bulkModalTitle}
                        onReload={async () => await fetchUsersData()}
                        handelEditRoleClose={() => handleMultipleChange({roleCategory: null, facilitiesEditorVisible: false})}
                        organizationName={employmentOrganization?.name ?? ''}
                        categoryRoleId={componentState.roleCategory}
                        roles={rolesToEdit} 
                    />
                }
                {componentState.facilitiesEditorVisible &&
                    <UserRoleFeature
                        header={t("usermanager.bulkupdates.updatefacilities")}
                        onReload={async () => await fetchUsersData()}
                        handelEditRoleClose={() => handleIndividualChange(false, 'facilitiesEditorVisible')}
                        organizationName={employmentOrganization?.name ?? ''}
                        categoryRoleId={"facilities"}
                        roles={facilitiesToEdit} 
                        onSubmit={async (e, r) => {
                            await administrationService.UpdateUserOrganizations(connectedUser.orgid, r).then(res => {
                                if (res.succeeded) {
                                    alert(Severity.Success, t('rolemanager.notifications.confirmUpdateUserRole'));
                                } else {
                                    alert(Severity.Error, res.errors.map(x => x.description).join(', '))
                                }
                            });
                            await fetchUsersData();
                            handleIndividualChange(false, "facilitiesEditorVisible");
                        }}
                        onFilterUsersBySelection={(s, u) => u.filter(x => x.organizationpairs.some(y => y.key === s))}
                        onFetchUsers={() => [...componentState.users]}
                    />
                }
            </CCardBody>
        </CCard>
    )
}

export default memo(UserManager);