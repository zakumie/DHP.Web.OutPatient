import { CCardBody, CCard, CTooltip } from "@coreui/react-pro"
import { useEffect } from "react"
import AdministrationService, { Role } from '../../services/AdministrationService'
import NewRole from "../../views/administration/role/NewRole";
import Grid from "../../components/grid/Grid";
import EditRole from "../../views/administration/role/EditRole";
import { t } from "i18next";
import { useMultiState } from "../../hooks/useMultiState";
import { DeleteModal } from "../../components/modals/DeleteModal";
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import { SecondaryLoadingButton } from "components/buttons/SecondaryButton";
import { PrimaryButton } from "components/buttons/PrimaryButton";
import { useAlert } from "hooks/useAlert";
import { Severity } from "components/notifications/GeneralSnackBar";
import { Column } from "@coreui/react-pro/dist/components/smart-table/CSmartTableInterface";

const RoleManager = () => {

    const initialState = {
        roles: [] as Role[],
        editRoleVisible: false,
        deleteRoleVisible: false,
        selectedRole: undefined as string | undefined,
        lockedForModification: false,
        duplicatingRole: undefined as string | undefined
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
    const [canCreateRole, canDeleteRole] = useCheckUserPermissions(["CREATE_ROLE", "DELETE_ROLE"])
    const alert = useAlert();
    const administrationService = new AdministrationService();
    const columns: Column[] = [
        { key: 'rolename', label: t('rolemanager.labels.rolename'), _style: { backgroundColor: '#F1F3F9', padding: '8px' } },
        { key: 'linkedusercount', label: t('rolemanager.labels.linkedusercount'), _style: { backgroundColor: '#F1F3F9', padding: '8px' } },
        { key: 'linkedpermissioncount', label: t('rolemanager.labels.linkedpermissioncount'), _style: { backgroundColor: '#F1F3F9', padding: '8px' } },
        { key: 'show_details', label: t('global.grids.header.actions'), filter: false, sorter: false, _style: { width: '250px', backgroundColor: '#F1F3F9', padding: '8px' } }
    ]

    function DisplayRoleProfile(role: Role) {
        if (componentState.selectedRole !== role.roleid) {
            handleMultipleChange({
                selectedRole: role.roleid
            })
        }
        handleIndividualChange(true, "editRoleVisible")
    }

    function DisplayDeleteRole(role: Role) {
        handleMultipleChange({
            selectedRole: role.roleid,
            deleteRoleVisible: true,
            lockedForModification: role.lockedformodification
        })
    }

    async function GetRolesData() {
        const roles = await administrationService.GetRoles()
        handleMultipleChange({
            roles: roles,
            selectedRole: undefined
        })
    }

    const onDuplicateRole = async (roleId: string) => {
        handleIndividualChange(roleId, "duplicatingRole")
        const result = await administrationService.DuplicateRole(roleId);
        if (result.succeeded) {
            alert(Severity.Success, "Role duplicated with success.")
            GetRolesData()
        } else {
            console.log(result.errors)
            alert(Severity.Error, "There was an error while duplicating the role.")
        }
        handleIndividualChange(undefined, "duplicatingRole")
    }

    useEffect(() => {
        GetRolesData();    
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const getActions = (role: Role) => {
        return (
            <>
                <td>
                    <div className="float-right">
                        <PrimaryButton
                            icon={<EditIcon className="me-1" style={{ lineHeight: "inherit", fontSize: "inherit" }}/>}
                            style={{ padding: "6px 10px" }}
                            onClick={() => DisplayRoleProfile(role)}
                        >
                            <CTooltip content="Edit">
                                <span>{t('global.buttons.text.edit')}</span>
                            </CTooltip>
                        </PrimaryButton>
                        <SecondaryLoadingButton disabled={componentState.duplicatingRole !== undefined} loading={componentState.duplicatingRole === role.roleid} type='button' onClick={componentState.duplicatingRole !== undefined ? undefined : () => onDuplicateRole(role.roleid)} className="ms-1">
                            <CTooltip content="Duplicate">
                                <span>Duplicate</span>
                            </CTooltip>
                        </SecondaryLoadingButton>
                        {
                            canDeleteRole &&
                            <span style={role.lockedformodification ? {} : { cursor: "pointer" }} onClick={role.lockedformodification ? undefined : () => DisplayDeleteRole(role)}>
                                <DeleteOutlineIcon style={{color: role.lockedformodification ? "rgb(64, 62, 62)" : "#FF1D1D", height: "20px"}}/>
                            </span>
                        }
                    </div>
                </td>
            </>
        )
    }

    const scopedColumns = {
        show_details: (item: Role) => { return getActions(item); }
    }

    return (
        <CCard className="min-vh-100-calc tab-container-height" style={{ backgroundColor: "white" }}>
            <CCardBody>
                {
                    !componentState.lockedForModification && 
                    <DeleteModal 
                        visible={componentState.deleteRoleVisible} 
                        notificationMessage={t("rolemanager.notifications.confirmdelete")} 
                        deleteFunction={administrationService.DeleteRole} 
                        itemToDelete={componentState.selectedRole!}
                        callback={GetRolesData}
                        deleteText={t('rolemanager.modals.deleteroletext')}
                        deleteTitle={t('rolemanager.modals.deleteroletitle')}
                        handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteRoleVisible")}
                    />
                }
                { canCreateRole ? <NewRole fetchData={GetRolesData} /> : null }
                <EditRole visible={componentState.editRoleVisible} 
                          fetchData={GetRolesData}
                          setVisible={(bool: boolean) => handleIndividualChange(bool, "editRoleVisible")} 
                          roleId={componentState.selectedRole}
                          />
                {/*@ts-ignore: Overriding column label component incompatibility*/}
                <Grid inputClassName="sticky-header" striped={false} sortingColumn="rolename" sortingDirection="asc" loading={componentState.roles?.length === 0} columns={columns} scopedColumns={scopedColumns} items={componentState.roles} />
            </CCardBody>
        </CCard>
    )

}

export default RoleManager;