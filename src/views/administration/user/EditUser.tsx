import { useEffect, FormEvent, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { t } from "i18next";
import { CFormLabel, CModal, CModalBody, CForm, CSpinner, CCol, CRow, CTooltip, CFormCheck } from "@coreui/react-pro";
import SmsConsentCheckbox from "../../../components/form/SmsConsentCheckbox";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

// context
import { useService } from '../../../contexts/ServicesContext';
import store from "../../../store";

// types
import { ContractOrganization, Organization } from "../../../services/OrganizationService";

// services
import AdministrationService, { IdentityResult, InputUserRequest, Role } from '../../../services/AdministrationService'
import UserService from "../../../services/UserService";
import ReferenceService from "../../../services/ReferenceService";

// components
import FormControl from "../../../components/form/FormControl";
import FormControlWithCopyToClipboard from "../../../components/form/FormControlWithCopyToClipboard";
import HierarchySelectTreeView from "../../../components/tree/HierarchySelectTreeView";
import PhoneNumberControl from "../../../components/form/PhoneNumberControl";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import MultiSelect from "../../../components/multiSelect/MultiSelect";

// helpers and hooks
import { getLookupFromList, getReferencesSelectOptionByType } from "../../../helpers/GlobalHelper";
import { createDataTree, filterNodes, TreeInfo } from "../../../helpers/TreeHelper";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import { useMultiState } from '../../../hooks/useMultiState'

// config
import configData from '../../../config.json'
import { OrgTypeRefId } from "constants/enums";
import { useOrganizationMapper } from "helpers/OrganizationHelper";
import { userSelector } from "selectors/rootSelectors";
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { useAlert } from "hooks/useAlert";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { USER_BILLABLE_ELIGIBILITY } from "constants/globalConstants";

interface EditUserProps {
    visible: boolean
    loading: boolean
    setLoading: (bool: boolean) => void
    fetchData: () => Promise<void>
    setVisible: (bool: boolean) => void
    userid: string | undefined
    roles: Role[]
    organizations: Organization[]
    contractOrganizations: ContractOrganization[]
}

const EditUser = ({ visible, loading, setLoading, fetchData, setVisible, userid, roles, organizations, contractOrganizations }: EditUserProps) => {

    const initialState = {
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        organizationsTree: undefined as TreeInfo | undefined,
        employmentTree: undefined as TreeInfo | undefined,
        errors: [] as IdentityError[],
        roleOptions: [] as Option[],
        roleLookup: {} as Record<string, Role>,
        validated: false,
        selectedRoles: [] as string[],
        selectedEmployment: [] as string[],
        selectedOrganizations: [] as string[],
        prefixOptions: [] as SelectOption[],
        suffixOptions: [] as SelectOption[],
        prefix: "",
        middleName: "",
        suffix: "",
        startDate: null as null | Date,
        endDate: null as null | Date,
        dateOfBirth: null as null | Date,
        npiNumber: "",
        medicalLicenseNumber: "",
        deaCertificate: "",
        hasDictation: true as boolean,
        isLoading: false,
        selectedNPIState: "",
        selectedDEAState: "",
        npiExpiration: null as null | Date,
        deaExpiration: null as null | Date,
        encounterTemplateOptions: [] as Option[],
        selectedEncounterTemplates: [] as string[],
        isNonBillable: false,
        smsConsent: true
    }

    const connectedUser = useSelector(userSelector);
    const alert = useAlert();
    const canEdit = useCheckUserPermission("EDIT_USER")

    const administrationService = useService(AdministrationService);
    const referenceService = useService(ReferenceService);
    const userService = useService(UserService);

    const submitButton = useRef(null);
    const {contractDictionary, organizationDictionary} = useOrganizationMapper(organizations, contractOrganizations)
    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState) 

    const requireLicenseRelatedFields = useMemo(() => {
        return componentState.selectedRoles.some(role => {
            const targetRole = componentState.roleLookup[role]
            if (targetRole) {
                const roleBillableRefId = targetRole.roleBillableRefId
                if (roleBillableRefId !== undefined && roleBillableRefId !== null) {
                    return USER_BILLABLE_ELIGIBILITY.has(roleBillableRefId)
                }
            }
            return false;
        })
    }, [componentState.selectedRoles, componentState.roleLookup])

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        const errors = validateForm()
        if (errors.length > 0) {
            handleMultipleChange({
                errors,
                isLoading: false
            })
            return false;
        }
        const currentHeaderOrgId = sessionStorage.getItem("sorgid");
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const {
                email,
                username,
                firstName,
                lastName,
                phoneNumber,
                selectedRoles,
                selectedEmployment,
                selectedOrganizations,
                prefix,
                middleName,
                suffix,
                startDate,
                endDate,
                dateOfBirth,
                npiNumber,
                deaCertificate,
                medicalLicenseNumber,
                hasDictation,
                isNonBillable,
                smsConsent,
                selectedNPIState,
                selectedDEAState,
                npiExpiration,
                deaExpiration
            } = componentState;

            const providerProperties: Partial<InputUserRequest> = {
                npinumber: npiNumber,
                deacertificate: deaCertificate,
                medicallicensenumber: medicalLicenseNumber
            }
            const userRequest: InputUserRequest = {
                email: email,
                username: username, 
                firstname: firstName,
                lastname: lastName,
                phonenumber: phoneNumber,
                roles: [
                    ...selectedRoles,
                    ...componentState.selectedEncounterTemplates,
                ],
                includeroles: true,
                orgid: selectedEmployment[0],
                organizations: selectedOrganizations,
                includeorganizations: true,
                prefix: prefix === "" ? null : prefix,
                middlename: middleName === "" ? null : middleName,
                suffix: suffix === "" ? null : suffix,
                startdate: startDate,
                enddate: endDate,
                dateofbirth: dateOfBirth,
                hasdictation: hasDictation,
                medicallicstaterefid: selectedNPIState || null,
                deacertstaterefid: selectedDEAState || null,
                medicallicexpirationdate: npiExpiration || null,
                deacertstateexpirationdate: deaExpiration || null,
                notBillable: isNonBillable,
                smsconsent: smsConsent,
                ...providerProperties
            }
            if (userid) {
                const identityResult: IdentityResult = await administrationService.UpdateUser(userid, userRequest);
                if (identityResult.succeeded) {
                    handleMultipleChange(initialState)
                    alert(Severity.Success, t('usermanager.notifications.confirmedit'))
                    setVisible(false);
                    await fetchData();
                    // update the current user in store if loged in user modifies itself
                    if(connectedUser.userid === userid) {
                        userService.getUser(store)
                    }
                } else {
                    if (identityResult.errors) {
                        handleIndividualChange(identityResult.errors, "errors")
                    }
                    handleIndividualChange(false, "validated")
                    handleIndividualChange(false, "isLoading");
                    return false;
                }
            }
            else {
                handleMultipleChange({
                    errors: [{ code: '', description: t('usermanager.notifications.usernotspecified') }],
                    validated: false,
                    isLoading: false
                })
                return false;
            }
        }
        handleIndividualChange(false, "isLoading");
    }

    const onSelectChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedRoles")
    };

    const onSelectEncounterTemplateChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedEncounterTemplates")
    };

    useEffect(() => {
        const initializeData = async () => {
            const references = await referenceService.GetReferences()
            handleMultipleChange({
                prefixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.PREFIX),
                suffixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.SUFFIX)
            })
        }
        if (visible) {
            initializeData()
        }
    }, [visible])

    useEffect(() => {
        async function FetchData() {
            if (organizations) {
                organizations.sort((a, b) => a.name > b.name ? 1 : -1);
                const tree = createDataTree(organizations);

                const accessibleFacilitiesTree = filterNodes(tree.tree, x => (x as any).typeid === OrgTypeRefId.MedicalFacility) ?? [];
                const employedAtTree = filterNodes(tree.tree, x => (x as any).typeid === OrgTypeRefId.PhysicianServices 
                || (x as any).typeid === OrgTypeRefId.SubSpecialtyServices 
                || (x as any).typeid === OrgTypeRefId.AccountableCareOrganization
                || (x as any).typeid === OrgTypeRefId.HQN
                ) ?? [];
                handleMultipleChange({
                    organizationsTree: {
                        ...tree,
                        tree: accessibleFacilitiesTree,
                    },
                    employmentTree: {
                        ...tree,
                        tree: employedAtTree,
                    }
                })
            }          
            if (userid) {
                const user = await administrationService.GetUserById(userid);
                const userRoleIds: string[] = user.roleids ?? [];
                const encounterTemplateOptions: Option[] = [];
                const selectedEncounterTemplates: string[] = [];
                if (roles) {
                    const roleOptions: Option[] = [];
                    roles.forEach((role) => {
                        const opt = {
                            value: role.roleid, 
                            text: role.rolename, 
                            selected: userRoleIds.includes(role.roleid), 
                            disabled: !canEdit 
                        } as Option;

                        if(role.rolecategory === '2') {
                            encounterTemplateOptions.push({...opt});
                            if(opt.selected) selectedEncounterTemplates.push(role.roleid);
                        } else { // both Roles and Features, '0' and '1'
                            roleOptions.push({...opt});
                        }
                    });
                    const roleLookup = getLookupFromList(roles, "roleid")
                    handleMultipleChange({
                        roleOptions,
                        roleLookup,
                        encounterTemplateOptions,
                        selectedEncounterTemplates,
                    });
                }      
                handleMultipleChange({
                    email: user.email,
                    username: user.username,
                    firstName: user.firstname ?? '',
                    lastName: user.lastname ?? '',
                    phoneNumber: user.phonenumber ?? '',
                    selectedOrganizations: user.organizationpairs.map(org => org.key) ?? [],
                    selectedRoles: userRoleIds,
                    selectedEmployment: [user.orgid],
                    prefix: user.prefix?.trimEnd() ?? "",
                    suffix: user.suffix?.trimEnd() ?? "",
                    middleName: user.middlename ?? "",
                    startDate: user.startdate,
                    endDate: user.enddate,
                    dateOfBirth: user.dateofbirth,
                    hasDictation: Boolean(user.hasdictation),
                    npiNumber: user.npinumber ?? "",
                    medicalLicenseNumber: user.medicallicensenumber ?? "",
                    deaCertificate: user.deacertificate ?? "",
                    selectedNPIState: user.medicallicstaterefid ?? "",
                    npiExpiration: user.medicallicexpirationdate,
                    selectedDEAState: user.deacertstaterefid ?? "",
                    deaExpiration: user.deacertstateexpirationdate,
                    isNonBillable: !!user.notBillable,
                    smsConsent: user.smsconsent ?? true
                })  
            }     
            handleMultipleChange({
                validated: false,
                errors: []
            })
            setLoading(false);
        }
        if (visible) {
            FetchData();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible, userid, organizations])

    useEffect(() => {
        if (componentState.selectedEmployment.length > 0 && contractDictionary && organizationDictionary) {
            const orgs: Organization[] = [organizationDictionary[componentState.selectedEmployment[0]]]
            if (contractDictionary[componentState.selectedEmployment[0]]) {
                contractDictionary[componentState.selectedEmployment[0]].forEach((contract: string) => {
                    orgs.push(organizationDictionary[contract])
                })
            }
            let newOrgTree = createDataTree(orgs);
            let orgTree = filterNodes(newOrgTree.tree, x => (x as any).typeid === 209) ?? [];
            handleIndividualChange({
                ...newOrgTree,
                tree: orgTree,
            }, "organizationsTree");
            const ids = orgs.map((org) => org.id)
            let reset = false
            componentState.selectedOrganizations.forEach((org) => {
                if (!ids.includes(org)) {
                    reset = true
                }
            })
            if (reset) {
                handleIndividualChange([], "selectedOrganizations")
            }
        }
    }, [componentState.selectedEmployment, contractDictionary, organizationDictionary])

    const validateForm = () => {
        const errors: IdentityError[] = []
        if (componentState.selectedOrganizations.length === 0) {
            errors.push({ code: "OrganizationsMissing", description: t("usermanager.notifications.organizationsrequired") });
        }
        if (componentState.selectedEmployment.length === 0) {
            errors.push({ code: "", description: t("usermanager.notifications.employmentrequired") });
        }
        if (requireLicenseRelatedFields && (componentState.npiNumber.length === 0 || componentState.medicalLicenseNumber.length === 0 || componentState.deaCertificate.length === 0)) {
            errors.push({ code: "LicenseErrors", description: "There is missing information with license-related fields." })
        }
        if (componentState.selectedRoles.length === 0) {
            errors.push({code: "RolesMissing", description: "Please assign at least one role."})
        }
        return errors;
    }

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={() => { handleMultipleChange(initialState); setVisible(false); }}>
                <ModalHeader titleCode="usermanager.modals.editusertitle" />
                {
                    (loading) ? <div className="window-spinner"><CSpinner color="primary" variant="grow" /></div>
                    :
                    <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                        <CModalBody className="form-body">
                            <CRow>
                                <CCol md={2}>
                                    <SelectControl inputClassName="app-form-input" inputId="prefix" options={componentState.prefixOptions} inputRequired={false} inputLabel={t('patient.detail.prefix')} defaultValue={componentState.prefix} onChangeEvent={event => handleIndividualChange(event.target.value, "prefix")}/>
                                </CCol>
                                <CCol md={3}>
                                    <FormControl inputClassName="app-form-input" inputId="inputFirstname" inputRequired inputLabel={t('usermanager.labels.firstname')} defaultValue={componentState.firstName} onChangeEvent={event => handleIndividualChange(event.target.value, 'firstName')} />
                                </CCol>
                                <CCol md={2}>
                                    <FormControl inputClassName="app-form-input" inputId="inputMiddleName" inputLabel={t('patient.detail.middleName')} defaultValue={componentState.middleName} onChangeEvent={event => handleIndividualChange(event.target.value, "middleName")} />
                                </CCol>
                                <CCol md={3}>
                                    <FormControl inputClassName="app-form-input" inputId="inputLastname" inputRequired inputLabel={t('usermanager.labels.lastname')} defaultValue={componentState.lastName} onChangeEvent={event => handleIndividualChange(event.target.value, 'lastName')} />
                                </CCol>
                                <CCol md={2}>
                                    <SelectControl inputClassName="app-form-input" inputId="suffix" options={componentState.suffixOptions} inputRequired={false} inputLabel={t('patient.detail.suffix')} defaultValue={componentState.suffix} onChangeEvent={event => handleIndividualChange(event.target.value, "suffix")}/>
                                </CCol>
                            </CRow>
                            <CRow>
                                <CCol md={4}>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            label={t('usermanager.labels.startdate')}
                                            value={componentState.startDate}
                                            onChange={(newValue) => {
                                                handleIndividualChange(newValue, "startDate");
                                            }}
                                            renderInput={(params) => <TextField {...params}/>}
                                        />
                                    </LocalizationProvider> 
                                </CCol>
                                <CCol md={4}>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            label={t('usermanager.labels.enddate')}
                                            value={componentState.endDate}
                                            onChange={(newValue) => {
                                                handleIndividualChange(newValue, "endDate");
                                            }}
                                            renderInput={(params) => <TextField {...params}/>}
                                        />
                                    </LocalizationProvider> 
                                </CCol>
                                <CCol md={4}>
                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                        <DatePicker
                                            disableFuture
                                            label={t('patient.detail.dateOfBirth')}
                                            value={componentState.dateOfBirth}
                                            onChange={(newValue) => {
                                                handleIndividualChange(newValue, "dateOfBirth");
                                            }}
                                            renderInput={(params) => <TextField {...params}/>}
                                        />
                                    </LocalizationProvider> 
                                </CCol>
                            </CRow> 
                            <CRow className="mt-3">
                                <CCol md={4}>
                                    <FormControl inputClassName="app-form-input" minLength={6} inputId="inputEmail" inputType="email" inputLabel={t('usermanager.labels.email')} inputRequired onChangeEvent={event => handleIndividualChange(event.target.value, 'email')} defaultValue={componentState.email} disabled={!canEdit} />
                                </CCol>
                                <CCol md={4}>
                                    <PhoneNumberControl inputClassName="app-form-input" id="inputPhone" label={t('usermanager.labels.phonenumber')} required value={componentState.phoneNumber} onChange={event => handleIndividualChange(event.target.value, 'phoneNumber')} disabled={!canEdit}/>
                                    <div style={{ marginTop: "-14px", marginBottom: '10px' }}>
                                        <SmsConsentCheckbox
                                            checked={componentState.smsConsent}
                                            onChange={(value) => handleIndividualChange(value, "smsConsent")}
                                        />
                                    </div>
                                </CCol>
                                <CCol md={4}>
                                    <FormControlWithCopyToClipboard inputClassName="app-form-input" inputId="userId" inputLabel={t('usermanager.labels.id')} defaultValue={userid?.toUpperCase()} disabled />
                                </CCol>
                            </CRow> 
                            <CRow>
                                <CCol md={6}>
                                    <FormControl inputClassName="app-form-input" inputId="disabledTextInput" inputLabel={t('usermanager.labels.username')} defaultValue={componentState.username} inputRequired onChangeEvent={e => handleIndividualChange(e.target.value, 'username')} />
                                </CCol>
                                <CCol md={6}>
                                    <div className="mb-3 multiselect-form-container">
                                        <CFormLabel className="col-sm-4 col-form-label">{t('usermanager.labels.roles')} *</CFormLabel>
                                        <CTooltip placement='bottom' content={t('usermanager.modals.newusertitle')}>
                                            <MultiSelect autoFocusSearch className="app-from-input roles-multi-select" onChange={onSelectChange} id="rolesMultiSelect" options={componentState.roleOptions}></MultiSelect>
                                        </CTooltip>
                                    </div>
                                </CCol>
                            </CRow> 
                            <CRow>
                                <CCol md={6}>
                                    <div className="multiselect-form-container">
                                        <CFormLabel className="col-sm-4 col-form-label">{t('organizationmanager.labels.encountertemplates')}</CFormLabel>
                                        <MultiSelect 
                                            autoFocusSearch 
                                            className="app-form-input encounterTemplates-multi-select" 
                                            onChange={onSelectEncounterTemplateChange} 
                                            id="encounterTemplatesMultiSelect" 
                                            placeholder={t('global.multiselect.placeholder')} 
                                            options={componentState.encounterTemplateOptions} 
                                            />
                                    </div>
                                </CCol>
                                <CCol md={6} className="d-flex align-items-center">
                                    <CFormCheck
                                        label="Is Non-Billable"
                                        checked={componentState.isNonBillable}
                                        onClick={() => handleIndividualChange(!componentState.isNonBillable, "isNonBillable")}
                                    />
                                </CCol>
                            </CRow>

                            <CRow className="mt-3">
                                <CCol md={4}>
                                    <span>{t('usermanager.labels.npi')}{requireLicenseRelatedFields && ` *`}</span>
                                    <input className="macro-text-area p-1 mt-1" minLength={10} maxLength={10} id="inputNpiNumber" required={requireLicenseRelatedFields} value={componentState.npiNumber} onChange={e => handleIndividualChange(e.target.value, "npiNumber")}/>
                                </CCol>
                                <CCol md={4}>
                                    <span>{t('usermanager.labels.medicallicense')}{requireLicenseRelatedFields && ` *`}</span>
                                    <input className="macro-text-area p-1 mt-1" minLength={10} maxLength={10} id="inputMedicalNumber" required={requireLicenseRelatedFields} value={componentState.medicalLicenseNumber} onChange={e => handleIndividualChange(e.target.value, "medicalLicenseNumber")}/>
                                </CCol>
                                <CCol md={4}>
                                    <span>{t('usermanager.labels.deacertificate')}{requireLicenseRelatedFields && ` *`}</span>
                                    <input className="macro-text-area p-1 mt-1" minLength={9} maxLength={9} id="inputDEACertificate" required={requireLicenseRelatedFields} value={componentState.deaCertificate} onChange={e => handleIndividualChange(e.target.value, "deaCertificate")}/>
                                </CCol>
                            </CRow>
                            <CRow className="mt-3">
                                <CCol md={6}>
                                    <div className="mb-3 multiselect-form-container">
                                        <CFormLabel className="col-form-label">{`${t('usermanager.labels.employed')} (${t('usermanager.labels.selectone')})`}</CFormLabel>
                                        {componentState.employmentTree &&
                                        <HierarchySelectTreeView 
                                            data={componentState.employmentTree} 
                                            selected={componentState.selectedEmployment} 
                                            setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedEmployment")} 
                                            type="Radio" />
                                        }
                                    </div>
                                    <div style={{ color: "blue" }}>
                                        {organizations?.find((element) => element.id === componentState.selectedEmployment[0])?.name}
                                    </div>
                                </CCol>
                                <CCol md={6}>
                                    <div className="multiselect-form-container">
                                        <CFormLabel className="col-sm-4 col-form-label">{t('usermanager.labels.organizations')}</CFormLabel>
                                        {componentState.organizationsTree &&
                                        <HierarchySelectTreeView 
                                            data={componentState.organizationsTree} 
                                            selected={componentState.selectedOrganizations} 
                                            setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedOrganizations")} 
                                            type="Checkbox" 
                                            showSelectAll 
                                            /> 
                                        }
                                    </div>
                                </CCol>
                            </CRow>
                            <ErrorAlertsContainer errors={componentState.errors} />
                        </CModalBody>
                        <ModalFooter>
                            <>
                                <TertiaryButton 
                                    className={canEdit ? "me-2" : ""} 
                                    onClick={() => {
                                        setVisible(false);
                                        handleMultipleChange(initialState);
                                    }}
                                    type="button"
                                >
                                    {t('global.buttons.text.close')}
                                </TertiaryButton>
                                {
                                    canEdit &&
                                    <PrimaryLoadingButton
                                        ref={submitButton}
                                        className="ms-2" 
                                        type="submit"
                                        disabled={componentState.isLoading}
                                        loading={componentState.isLoading}
                                    >
                                        {t('global.buttons.text.update')}
                                    </PrimaryLoadingButton>
                                }
                            </>
                        </ModalFooter>
                    </CForm>
                }
            </CModal>
        </>
    )
}

export default EditUser;