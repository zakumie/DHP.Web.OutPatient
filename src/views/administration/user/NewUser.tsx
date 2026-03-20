import { useEffect, FormEvent, useMemo, useRef } from "react";
import { CCol, CFormLabel, CRow, CModal, CModalBody, CForm, CFormCheck } from "@coreui/react-pro";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import { t } from "i18next";

import FormControl from "../../../components/form/FormControl";
import AdministrationService, { IdentityResult, InputUserRequest, Role } from '../../../services/AdministrationService'
import HierarchySelectTreeView from "../../../components/tree/HierarchySelectTreeView";
import { createDataTree, filterNodes, TreeInfo } from "../../../helpers/TreeHelper";
import { ContractOrganization, Organization } from "../../../services/OrganizationService";
import PhoneNumberControl from "../../../components/form/PhoneNumberControl";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import { useOrganizationMapper } from "../../../helpers/OrganizationHelper";
import { useMultiState } from "../../../hooks/useMultiState";
import SmsConsentCheckbox from "../../../components/form/SmsConsentCheckbox";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import ReferenceService from "../../../services/ReferenceService";
import { getLookupFromList, getReferencesSelectOptionByType } from "../../../helpers/GlobalHelper";
import configData from '../../../config.json'
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import { IdentityError } from "../../../helpers/ErrorsHelper";
import MultiSelect from "../../../components/multiSelect/MultiSelect";
import { OrgTypeRefId } from "constants/enums";
import { useAlert } from "hooks/useAlert";
import { TertiaryButton } from "components/buttons/TertiaryButton";
import { PrimaryLoadingButton } from "components/buttons/PrimaryButton";
import { USER_BILLABLE_ELIGIBILITY } from "constants/globalConstants";

interface NewUserProps {
    fetchData: () => Promise<void>
    roles: Role[]
    organizations: Organization[]
    contractOrganizations: ContractOrganization[]
}

const NewUser = ({fetchData, roles, organizations, contractOrganizations}: NewUserProps) => {

    const submitButton = useRef(null);

    const alert = useAlert()
    const administrationService = new AdministrationService();
    const referenceService = new ReferenceService()

    const handleOpen = () => handleIndividualChange(true, "visible")
    const handleClose = () => handleIndividualChange(false, "visible")

    const initialState = {
        email: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        visible: false,
        validated: false,
        errors: [] as IdentityError[],
        loaded: false,
        roleOptions: [] as Option[],
        roleLookup: {} as Record<string, Role>,
        selectedRoles: [] as string[],
        employmentTree: undefined as TreeInfo | undefined,
        organizationsTree: undefined as TreeInfo | undefined,
        selectedOrganizations: [] as string[],
        selectedEmployment: [] as string[],
        prefix: "",
        middleName: "",
        suffix: "",
        startDate: null as null | Date,
        endDate: null as null | Date,
        prefixOptions: [] as SelectOption[],
        suffixOptions: [] as SelectOption[],
        dateOfBirth: null as null | Date,
        npiNumber: "",
        medicalLicenseNumber: "",
        deaCertificate: "",
        hasDictation: true,
        isLoading: false,
        isNonBillable: false,
        smsConsent: true,
        username: ""
    }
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
        // Check errors
        const errors = validateForm();
        if (errors.length > 0) {
            handleMultipleChange({
                errors,
                isLoading: false
            })
            return false;
        }
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const { email, username, firstName, lastName, phoneNumber, selectedRoles, selectedEmployment, selectedOrganizations, prefix , middleName, suffix, startDate, endDate, dateOfBirth, npiNumber, medicalLicenseNumber, deaCertificate, hasDictation, isNonBillable, smsConsent } = componentState
            const providerProperties: Partial<InputUserRequest> = {
                npinumber: npiNumber,
                medicallicensenumber: medicalLicenseNumber,
                deacertificate: deaCertificate,
            }
            const userRequest: InputUserRequest = {
                email: email,
                firstname: firstName,
                lastname: lastName,
                phonenumber: phoneNumber,
                roles: selectedRoles,
                orgid: selectedEmployment[0],
                includeroles: true,
                organizations: selectedOrganizations,
                includeorganizations: true,
                prefix: prefix === "" ? null : prefix,
                middlename: middleName === "" ? null : middleName,
                suffix: suffix === "" ? null : suffix,
                startdate: startDate,
                enddate: endDate,
                dateofbirth: dateOfBirth,
                hasdictation: hasDictation,
                username: username,
                notBillable: isNonBillable,
                smsconsent: smsConsent,
                ...providerProperties
            }
            const identityResult: IdentityResult = await administrationService.CreateUser(userRequest);
            if (identityResult.succeeded) {
                handleIndividualChange([], "errors")
                alert(Severity.Success, t('usermanager.notifications.confirmcreation'))
                handleClose()   
                fetchData();
            } else {        
                if (identityResult.errors) {
                    handleIndividualChange(identityResult.errors, "errors")
                }
                handleIndividualChange(false, "validated")
                handleIndividualChange(false, "isLoading");
                return false;
            }      
        }
        handleIndividualChange(false, "isLoading");
    }

    const onSelectChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedRoles");
    };

    useEffect(() => {
        if (componentState.visible)
        {
            handleMultipleChange({
                selectedEmployment: [],
                selectedOrganizations: [],
                selectedRoles: [],
                startDate: null,
                endDate: null,
                dateOfBirth: null
            });
        }
    }, [componentState.visible, handleMultipleChange])

    useEffect(() => {
        const initializeData = async () => {
            const references = await referenceService.GetReferences()
            handleMultipleChange({
                prefixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.PREFIX),
                suffixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.SUFFIX)
            })
        }
        initializeData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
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
                },
            })
        }
        if (roles) {
            const roleOptions: Option[] = roles.map(role => ({ value: role.roleid, text: role.rolename }))
            const roleLookup = getLookupFromList(roles, "roleid")
            handleMultipleChange({
                roleOptions,
                roleLookup,
                loaded: true,
                errors: [],
                validated: false
            })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roles, organizations])

    useEffect(() => {
        if (componentState.selectedEmployment.length > 0 && contractDictionary && organizationDictionary) {
            const orgs: Organization[] = [organizationDictionary[componentState.selectedEmployment[0]]]
            if (contractDictionary[componentState.selectedEmployment[0]]) {
                contractDictionary[componentState.selectedEmployment[0]].forEach((contract: string) => {
                    orgs.push(organizationDictionary[contract])
                })
            }
            const filteredOrgs = orgs.filter(x => x.typeid === OrgTypeRefId.MedicalFacility)
            handleMultipleChange({
                organizationsTree: createDataTree(filteredOrgs),
                selectedOrganizations: []
            })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [componentState.selectedEmployment, contractDictionary, organizationDictionary]);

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
            errors.push({ code: "Roles Missing", description: "Please assign at least one role." });
        }
        return errors;
    }

    return (
        <>
            <TertiaryButton 
                style={{ fontSize: "12px" }} 
                className="align-self-start" 
                onClick={handleOpen} 
                type="button"
                icon={<AddIcon className="me-1" style={{color: '#0070E4', lineHeight: "inherit", fontSize: "inherit"}}/>}
            >
                {t('usermanager.buttons.text.newuser')}
            </TertiaryButton>
            <CModal size="xl" alignment="center" backdrop="static" visible={componentState.visible} onClose={handleClose}>
                <ModalHeader titleCode="usermanager.modals.newusertitle" />
                <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <CRow>
                            <CCol md={2}>
                                <SelectControl inputClassName="app-form-input" inputId="prefix" options={componentState.prefixOptions} inputRequired={false} inputLabel={t('patient.detail.prefix')} onChangeEvent={event => handleIndividualChange(event.target.value, "prefix")}/>
                            </CCol>
                            <CCol md={3}>
                                <span>{t('usermanager.labels.firstname')} *</span>
                                <input className="macro-text-area p-1" id="inputFirstName" required onChange={e => handleIndividualChange(e.target.value, 'firstName')}/>
                            </CCol>
                            <CCol md={2}>
                                <span>{t('patient.detail.middleName')}</span>
                                <input className="macro-text-area p-1" id="inputMiddleName" onChange={e => handleIndividualChange(e.target.value, 'middleName')}/>
                            </CCol>
                            <CCol md={3}>
                                <span>{t('usermanager.labels.lastname')} *</span>
                                <input className="macro-text-area p-1" id="inputLastName" required onChange={e => handleIndividualChange(e.target.value, 'lastName')}/>
                            </CCol>
                            <CCol md={2}>
                                <SelectControl inputClassName="app-form-input" inputId="suffix" options={componentState.suffixOptions} inputRequired={false} inputLabel={t('patient.detail.suffix')} onChangeEvent={event => handleIndividualChange(event.target.value, "suffix")}/>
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
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" minLength={6} inputId="inputEmail" inputType="email" inputLabel={t('usermanager.labels.email')} inputRequired onChangeEvent={event => handleIndividualChange(event.target.value, 'email')} autoComplete="off"/>
                            </CCol>
                            <CCol md={6}>
                                <PhoneNumberControl inputClassName="app-form-input" id="inputPhone" label={t('usermanager.labels.phonenumber')} required onChange={event => handleIndividualChange(event.target.value, 'phoneNumber')} />
                                <div style={{ marginTop: "-15px" }}>
                                    <SmsConsentCheckbox
                                        checked={componentState.smsConsent}
                                        onChange={(value) => handleIndividualChange(value, "smsConsent")}
                                    />
                                </div>
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={12}>
                                <div className="mb-3 multiselect-form-container">
                                    <CFormLabel className="col-sm-4 col-form-label">{t('usermanager.labels.roles')} *</CFormLabel>
                                    {componentState.loaded && 
                                    <MultiSelect autoFocusSearch className="app-from-input roles-multi-select mt-1" onChange={onSelectChange} id="rolesMultiSelect" options={componentState.roleOptions} placeholder={t('global.multiselect.placeholder')}></MultiSelect>}
                                </div>
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={6}>
                                <span style={{ color: "#6B7A99" }}>Username *</span>
                                <div className="d-flex">
                                    <input className="macro-text-area p-2" id="username" required value={componentState.username} disabled={componentState.isLoading} onChange={e => handleIndividualChange(e.target.value, "username")}/>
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
                        <CRow className="mt-2">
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
                                    {(componentState.employmentTree) ? <HierarchySelectTreeView data={componentState.employmentTree} selected={componentState.selectedEmployment} setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedEmployment")} type="Radio" /> : null }
                                </div>
                                <div style={{ color: "blue" }}>
                                    {organizations?.find((element) => element.id === componentState.selectedEmployment[0])?.name}
                                </div>
                            </CCol>
                            <CCol md={6}>
                                <div className="mb-3 multiselect-form-container">
                                    <CFormLabel className="col-sm-4 col-form-label">{t('usermanager.labels.organizations')}</CFormLabel>
                                    {(componentState.organizationsTree) ? <HierarchySelectTreeView data={componentState.organizationsTree} selected={componentState.selectedOrganizations} setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedOrganizations")} type="Checkbox" showSelectAll /> : null }
                                </div>
                            </CCol>
                        </CRow> 
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <TertiaryButton type="button" className="me-2" onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </TertiaryButton>
                            <PrimaryLoadingButton className="ms-2" ref={submitButton} type="submit" disabled={componentState.isLoading} loading={componentState.isLoading}>
                                {t('global.buttons.text.submit')}
                            </PrimaryLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
        </>
    )
}

export default NewUser;