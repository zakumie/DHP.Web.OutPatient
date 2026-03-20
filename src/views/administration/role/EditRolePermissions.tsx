import { CCol, CFormLabel, CRow, CSpinner } from "@coreui/react-pro"
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { t } from "i18next";
import { useEffect } from "react";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import { FillPermissionOptionsFromMenuItem, IMenuItem } from "../../../helpers/MenuHelper";
import { useMultiState } from "../../../hooks/useMultiState";
import AdministrationService from "../../../services/AdministrationService";
import { EditRoleSubProps } from "./EditRole";
import configData from '../../../config.json'
import { useGlobalContext } from "../../../hooks/useCustomContexts";
import { HasUserPermission } from "../../../helpers/GlobalHelper";
import HierarchySelectTreeView from "components/tree/HierarchySelectTreeView";
import { EditRolePreview } from "./EditRolePreview";

const EditRolePermissions = ({ roleId, onChange }: EditRoleSubProps) => {

    const initialState = {
        options: [] as Option[],
        errors: [] as IdentityError[],
        permissionsItems: [] as IMenuItem[],
        selectedPermissions: [] as string[],
        permissionsLoading: true
    }

    const globalInfo = useGlobalContext();
    const canEdit = HasUserPermission(configData.PERMISSIONS.EDIT_ROLE, globalInfo?.Permissions);
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const administrationService = new AdministrationService();

    useEffect(() => {
        async function GetMenuData() {          
           if (roleId) {  
                let permissionsList: IMenuItem[] = componentState.permissionsItems;
                if (permissionsList.length === 0) {
                    permissionsList = await administrationService.GetPermissions();
                    handleIndividualChange(permissionsList, "permissionsItems")
                }
                const selectedPermissions = await administrationService.GetPermissionsByRoleId(roleId);
                const options: Option[] = [];
                const selectedPerms: string[] = []
                permissionsList.forEach(menuItem => {
                    FillPermissionOptionsFromMenuItem(options, menuItem, selectedPermissions)
                });
                selectedPermissions.forEach(perm => {
                    selectedPerms.push(perm.id)
                })
                handleMultipleChange({
                    selectedPermissions: selectedPerms,
                    options: options,
                    permissionsLoading: false
                })
                onChange(selectedPerms);
            }
        }
        GetMenuData();
        // eslint-disable-next-line react-hooks/exhaustive-deps    
    }, [roleId])

    const onSelectChange = (selected: string[]) => {
        handleIndividualChange(selected, 'selectedPermissions');
        onChange(selected);
    };

    const createTree = (options: Option[]): any[] => {
        return options.map(option => ({
            id: option.value.toString(),
            name: option.text,
            text: option.text,
            children: option.options ? createTree(option.options) : [],
        }));
    };

    const permissionsTree = {
        tree: createTree(componentState.options),
        expandedItems: componentState.options.map(option => option.value.toString())
    };

    return (
        componentState.permissionsLoading ? 
        <div className="window-spinner">
            <CSpinner color="primary" variant="grow" />
        </div> :
        <div>
            {
                canEdit ? 
                <>
                    <CRow className="mb-3 g-3">
                        <CCol md={6}>
                            <div className="multiselect-form-container" >
                                <CFormLabel className="col-form-label">{`${t('rolemanager.labels.availablepermissions')}`}</CFormLabel>
                                <HierarchySelectTreeView
                                    data={permissionsTree} 
                                    selected={componentState.selectedPermissions}
                                    setSelected={onSelectChange}
                                    type="Checkbox"
                                    showSelectAll
                                />
                            </div>
                        </CCol>
                        <CCol md={6}>
                            <EditRolePreview
                                selectedIds={componentState.selectedPermissions}
                                options={componentState.options}
                                onPreviewChange={(selected) =>{
                                    handleIndividualChange(selected, "selectedPermissions")
                                    onChange(selected);
                                }}
                            />
                        </CCol>
                    </CRow>
                    <CRow className="mb-3 g-3">
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CRow>
                </>
                : null
            }
        </div>
    )
}

export default EditRolePermissions;
