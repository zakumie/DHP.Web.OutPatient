import { useEffect } from "react";
import { useSelector } from "react-redux";
import { t } from "i18next";
import { CCardBody, CCard, CTooltip } from "@coreui/react-pro";
import EditIcon from '@mui/icons-material/Edit';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';

// context
import { useService } from '../../contexts/ServicesContext';

// services
import AdminstrationService, { Role, User } from "../../services/AdministrationService";
import OrganizationService, { ContractOrganization, Organization } from "../../services/OrganizationService";

// components
import ActionButton from "../../components/buttons/ActionButton";
import Grid from "../../components/grid/Grid";
import NewUser from "../../views/administration/user/NewUser";
import EditUser from "../../views/administration/user/EditUser";

// helpers & hooks
import { getBadge } from "../../helpers/AdministrationHelper";
import { normalizePhone } from "../../helpers/GlobalHelper";
import { useMultiState } from "../../hooks/useMultiState";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import { userSelector } from "selectors/rootSelectors";
import { PrimaryButton } from "components/buttons/PrimaryButton";

const UserManager = () => {

    const initialState = {
        users: [] as User[],
        editUserLoading: true,
        editUserVisible: false,
        roles: undefined as Role[] | undefined,
        organizations: undefined as Organization[] | undefined,
        contractOrganizations: undefined as  ContractOrganization[] | undefined,
        selectedUser: undefined as string | undefined,
        isLoaded: false
    }

    const administrationService = useService(AdminstrationService);
    const organizationService = useService(OrganizationService);
    const [canCreateUser, canLockUser] = useCheckUserPermissions(["CREATE_USER", "LOCK_USER"])
    const connectedUser = useSelector(userSelector)

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)


    const columns = [
        { key: 'firstname', label: t('usermanager.labels.firstname') },
        { key: 'lastname', label: t('usermanager.labels.lastname') },
        { key: 'username', label: t('usermanager.labels.username') },
        { key: 'orgname', label: "Organization Name" },
        { key: 'email', label: t('usermanager.labels.email') },
        { key: 'phonenumber', label: t('usermanager.labels.phonenumber') },
        { key: 'lastlogin', label: t('usermanager.labels.lastlogin'), filter: false },
        { key: 'status', label: t('usermanager.labels.status'), filter: false, sorter: false },
        { key: 'show_details', label: t('global.grids.header.actions'), filter: false, sorter: false}
    ]

    async function LockOrUnlock(user: User) {
        if (await administrationService.LockOrUnlockUser(user.userid)) {
            FetchUsersData();
        }
    }

    function DisplayUserProfile(user: User) {
        if (componentState.selectedUser !== user.userid) {  
            handleMultipleChange({
                editUserLoading: true,
                selectedUser: user.userid
            })   
        }
        handleIndividualChange(true, "editUserVisible")
    }

    async function FetchUsersData() {
        const users = await administrationService.GetUsers();
        handleMultipleChange({
            users: users,
            selectedUser: undefined
        })
    }

    async function FetchRolesAndOrganizationsData() {
        const [roleList, organizationList, contractedOrgList] = await Promise.all([
            administrationService.GetRoles(),
            organizationService.GetOrganizations(),
            organizationService.GetContracts()
        ]) 
        handleMultipleChange({
            roles: roleList,
            organizations: organizationList,
            contractOrganizations: contractedOrgList
        })
    }

    useEffect(() => {
        const init = async() => {
            await Promise.all([
                FetchUsersData(),
                FetchRolesAndOrganizationsData()
            ]);
            handleIndividualChange(true, "isLoaded")
        }
        if (!componentState.isLoaded) {      
            init()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [componentState.isLoaded])

    const getActions = (user: User) => {

        // Helper function to return appropriate text for translation depending if user is locked or not.
        const isLockedHelper = () => user.locked ? "unlock" : "lock"

        return (
            <>
                <td className="py-2">
                    <table>
                        <tbody>
                            <tr>
                                <td>
                                    <PrimaryButton
                                        icon={<EditIcon className="me-1" style={{ lineHeight: "inherit", fontSize: "inherit" }}/>}
                                        style={{ padding: "6px 10px" }}
                                        onClick={() => DisplayUserProfile(user)}
                                    >
                                        <CTooltip content={t('usermanager.buttons.tooltips.display')} >
                                            <span>{t('global.buttons.text.edit')}</span>
                                        </CTooltip>
                                    </PrimaryButton>
                                </td>
                                {
                                    canLockUser ?
                                    <td>
                                        <ActionButton
                                            inputClassName={`${user.userid === connectedUser.userid ? "app-locked-btn" : (user.locked ? "btn-main-outline" : "app-delete-btn")} ms-1`} 
                                            onClick={() => user.userid === connectedUser.userid ? undefined : LockOrUnlock(user)}
                                            disabled={user.userid === connectedUser.userid}
                                            text={t(`usermanager.buttons.text.${isLockedHelper()}`)}
                                            tooltipText={t(`usermanager.buttons.tooltips.${isLockedHelper()}`)} 
                                            icon={user.locked ? <LockOpenOutlinedIcon /> : <LockOutlinedIcon />}
                                        />
                                    </td> : 
                                    null
                                }
                            </tr>
                        </tbody>
                    </table>
                </td>
            </>
        )
    }

    const scopedColumns = {
        firstname: (item: User) => { return <td>{(item.firstname ?? "")}</td> },
        lastname: (item: User) => { return <td>{(item.lastname ?? "")}</td> },
        phonenumber: (item: User) => { return <td>{normalizePhone(item.phonenumber)}</td> },
        email: (item: User) => { return <td>{(item.email ?? "")}</td> },
        lastlogin: (item: User) => { return <td>{(item.lastlogin == null ? "" : (new Date(item.lastlogin)).toLocaleDateString("en-US", { dateStyle: "long" }))}</td> },
        status: (item: User) => { return getBadge(item) },
        show_details: (item: User) => { return getActions(item); }
    };

    return (
        <CCard className="min-vh-100-calc tab-container-height" style={{ background: "white" }}>
            <CCardBody>
                {canCreateUser ? <NewUser fetchData={FetchUsersData} roles={componentState.roles!} organizations={componentState.organizations!} contractOrganizations={componentState.contractOrganizations!}/> : null }
                {componentState.isLoaded && componentState.selectedUser && componentState.editUserVisible ? <EditUser visible={componentState.editUserVisible} fetchData={FetchUsersData} loading={componentState.editUserLoading} roles={componentState.roles!} organizations={componentState.organizations!} contractOrganizations={componentState.contractOrganizations!} setLoading={(bool: boolean) => handleIndividualChange(bool, "editUserLoading")} setVisible={(bool: boolean) => handleMultipleChange({ editUserVisible: bool, selectedUser: undefined })} userid={componentState.selectedUser} /> : null }
                {/*@ts-ignore: Overriding column label component incompatibility*/}
                <Grid
                    inputClassName="table-users sticky-header" 
                    sortingColumn="username" 
                    sortingDirection="asc" 
                    loading={componentState.users?.length === 0} 
                    columns={columns} 
                    scopedColumns={scopedColumns} 
                    items={componentState.users} 
                    striped={false}
                />
            </CCardBody>
        </CCard>
    )
}

export default UserManager;