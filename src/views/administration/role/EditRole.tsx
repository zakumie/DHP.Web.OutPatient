import { CCol, CForm, CModal, CModalBody, CRow, CSpinner, CTabContent, CTabPane, CLoadingButton, CFormSelect } from "@coreui/react-pro";
import { FormEvent, useEffect, useMemo } from "react";
import { t } from "i18next";
import AdministrationService, { IdentityResult, RoleRequest } from "../../../services/AdministrationService";
import configData from '../../../config.json'
import EditRolePermissions from "./EditRolePermissions";
import EditRoleFeatures from "./EditRoleFeatures";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useMultiState } from "../../../hooks/useMultiState";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import { AppTabs, NewTabs } from "components/tabs/AppTabs";
import { useService } from "contexts/ServicesContext";
import ReferenceService, { Reference } from "services/ReferenceService";
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import { useAlert } from "hooks/useAlert";
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { TertiaryButton } from "components/buttons/TertiaryButton";

interface EditRoleProps {
    roleId: string | undefined
}

interface EditRoleParentProps extends EditRoleProps {
    visible: boolean,
    fetchData: () => Promise<void>,
    setVisible: (bool: boolean) => void,
}

export interface EditRoleSubProps extends EditRoleProps {
    onChange: (selected: string[]) => void
}

const ROLE_CATEGORY_OPTIONS = [
    {label: 'Primary Role', value: '0'},
    {label: 'Feature', value: '1'},
    {label: 'Encounter Template', value: '2'},
]

const EditRole = ({ visible, fetchData, setVisible, roleId }: EditRoleParentProps) => {

    const alert = useAlert()
    const disableEdit = !useCheckUserPermission("EDIT_ROLE")
    const administrationService = useService(AdministrationService)

    const initialState = {
        roleName: "",
        activeKey: 1,
        roleLocked: true,
        validated: false,
        errors: [] as IdentityError[],
        isSubmitting: false,
        isFetching: false,
        finalRoleId: undefined,
        selectedFeatures: [] as string[],
        selectedPermissions: [] as string[],
        roleCategory: "0" as string,
        billable: false,
        roleBillableTypes: [] as Reference[],
        selectedRoleBillableType: -1
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
    if (roleId && roleId !== componentState.finalRoleId) {
        handleIndividualChange(roleId, "finalRoleId");
    }

    const referenceService = useService(ReferenceService)

    const handleOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target as HTMLInputElement;
        handleIndividualChange(value, "roleName")
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        handleIndividualChange(true, "isSubmitting");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        if (form.checkValidity()) {
            const roleRequest: RoleRequest = {
                rolename: componentState.roleName,
                rolecategory: (componentState.roleCategory === "0" ? "0" : ((componentState.roleCategory === "1") ? "1" : "2")),
                billable: componentState.billable,
                roleBillableRefId: componentState.selectedRoleBillableType === -1 ? null : componentState.selectedRoleBillableType
            }
            if (componentState.finalRoleId) {
                const identityResult: IdentityResult = await administrationService.UpdateRole(componentState.finalRoleId, roleRequest);
                const featuresResult: IdentityResult = await administrationService.UpdateRoleFeatures(componentState.finalRoleId, componentState.selectedFeatures);
                const permissionsResult: IdentityResult = await administrationService.UpdateRolePermissions(componentState.finalRoleId, componentState.selectedPermissions);
                
                if (identityResult.succeeded && featuresResult.succeeded && permissionsResult.succeeded) {
                    handleIndividualChange([], "errors")
                    alert(Severity.Success, t('rolemanager.notifications.confirmedit'))
                    setVisible(false)
                    fetchData();
                } else {
                    if (identityResult.errors) {
                        handleIndividualChange(identityResult.errors, "errors")
                    }
                    handleMultipleChange({
                        validated: false, 
                        isSubmitting: false
                    });
                    return false;
                }
            } else {
                handleMultipleChange({
                    errors: [{ code: '', description: t('usermanager.notifications.rolenotspecified') }],
                    validated: false,
                    isSubmitting: false
                })
                return false;
            }
        }
        handleIndividualChange(false, "isSubmitting");
    }

    useEffect(() => {
        async function FetchData() {
            try {
                handleIndividualChange(true, "isFetching");
                if (componentState.finalRoleId) {
                    const role = await administrationService.GetRoleById(componentState.finalRoleId);
                    handleMultipleChange({
                        roleName: role.rolename,
                        roleLocked: role.lockedformodification,
                        roleCategory: (role.rolecategory === "0" ? "0" : ((role.rolecategory === "1") ? "1" : "2")),
                        billable: role.billable,
                        selectedRoleBillableType: role.roleBillableRefId ?? -1
                    })
                }
            } finally  {
                handleMultipleChange({
                    isFetching: false,
                    validated: false
                });
            }
        }
        FetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [componentState.finalRoleId])

    useEffect(() => {
        const fetchRoleBillableTypes = async () => {
            const roleBillableTypes = await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.ROLEBILLABLE) 
            handleIndividualChange(roleBillableTypes, "roleBillableTypes")
        }
        fetchRoleBillableTypes()
    }, [referenceService, handleIndividualChange])

    const tabs = useMemo(() => {
        const tabLabels = [
            t('rolemanager.labels.tabfeatures'),
            t('rolemanager.labels.tabpermissions')
        ]
        const changeActiveTab = (index: number) => {
            handleIndividualChange(index, "activeKey")
        }
        return NewTabs(tabLabels, changeActiveTab);
    }, [handleIndividualChange])

    return (
        <>
            <CModal alignment="center" size="lg" backdrop="static" visible={visible} onClose={() => setVisible(false)}>
                <ModalHeader titleCode="rolemanager.modals.editroletitle" />
                {
                    (componentState.isFetching) ? 
                    <div className="window-spinner"><CSpinner color="primary" variant="grow" /></div> :
                    <CForm className="row g-3 needs-validation" validated={componentState.validated} onSubmit={handleSubmit}>
                        <CModalBody className="form-body">
                            <CRow className="g-3">
                                <CCol>
                                    <span>{t('rolemanager.labels.rolename')}</span>
                                    <input className="macro-text-area mt-1 p-2" id="inputRoleName" minLength={4} type="text" required value={componentState.roleName} disabled={componentState.roleLocked || disableEdit} onChange={handleOnChange}/>
                                </CCol>
                            </CRow>
                            <ErrorAlertsContainer errors={componentState.errors} />
                            <CRow>
                                <CCol md={6}>
                                    <AppTabs tabsClassName="edit-header-tabs" activeValue={componentState.activeKey} tabs={tabs} />
                                </CCol>
                                <CCol md={3} className="d-flex align-items-center">
                                    <SelectDropdown value={componentState.selectedRoleBillableType} onChange={e => handleIndividualChange(Number(e.target.value), "selectedRoleBillableType")}>
                                        <option value={-1}>None</option>
                                        {
                                            componentState.roleBillableTypes.map(type => (
                                                <option key={type.id} value={type.id}>{type.value}</option>
                                            ))
                                        }
                                    </SelectDropdown>
                                </CCol>
                                <CCol md={3} className="d-flex align-items-center">
                                    <SelectDropdown value={componentState.roleCategory} onChange={e => handleIndividualChange(e.target.value, "roleCategory")}>
                                        {
                                            ROLE_CATEGORY_OPTIONS.map(option => (
                                                <option key={option.value} value={option.value}>{option.label}</option>
                                            ))
                                        }
                                    </SelectDropdown>
                                </CCol>
                            </CRow>
                            <CTabContent>
                                <CTabPane role="tabpanel" aria-labelledby="features-tab" visible={componentState.activeKey === 1}>
                                    <EditRoleFeatures 
                                        roleId={componentState.finalRoleId}
                                        onChange={(selectedFeatures) => handleIndividualChange(selectedFeatures , 'selectedFeatures')}
                                    />
                                </CTabPane>
                                <CTabPane role="tabpanel" aria-labelledby="permissions-tab" visible={componentState.activeKey === 2}>
                                    <EditRolePermissions 
                                        roleId={componentState.finalRoleId}
                                        onChange={(selectedPermissions ) => handleIndividualChange(selectedPermissions , 'selectedPermissions')}
                                    />
                                </CTabPane>
                            </CTabContent>
                        </CModalBody>
                        <ModalFooter>
                            <>
                                <TertiaryButton type="button" className="me-2" onClick={() => setVisible(false)}>
                                    {t('global.buttons.text.close')}
                                </TertiaryButton>
                                {
                                    (!(disableEdit)) ?
                                    <PrimaryLoadingButton
                                        className="ms-2" 
                                        type="submit"
                                        disabled={componentState.isSubmitting}
                                        loading={componentState.isSubmitting}
                                    >
                                        {t('global.buttons.text.update')}
                                    </PrimaryLoadingButton>
                                    : null
                                }
                            </>
                        </ModalFooter>
                    </CForm>
                }
            </CModal>
        </>
    )
}

export default EditRole;