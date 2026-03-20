import { useEffect, FormEvent, useRef, useContext, memo, useMemo, Suspense } from "react";
import { useSelector } from "react-redux";
import { t } from "i18next";
import { CButton, CCol, CFormLabel, CRow, CModal, CModalBody, CForm, CLoadingButton, CSpinner } from "@coreui/react-pro";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";

// context
import { GlobalContext } from "../../../contexts/GlobalContext";

// types
import { User } from "../../../services/AdministrationService";
import { RootState } from "../../../reducers";

// services
import AdministrationService, { IdentityResult, InputUserRequest, Role } from '../../../services/AdministrationService'
import ReferenceService from "../../../services/ReferenceService";
import { Organization } from "../../../services/OrganizationService";

// components
import FormControl from "../../../components/form/FormControl";
import PhoneNumberControl from "../../../components/form/PhoneNumberControl";
import ErrorAlertsContainer from "../../../components/containers/ErrorAlertsContainer";
import { Severity } from "../../../components/notifications/GeneralSnackBar";
import SelectControl, { SelectOption } from "../../../components/form/SelectControl";
import { ModalHeader } from "../../../components/modals/ModalHeader";
import { ModalFooter } from "../../../components/modals/ModalFooter";
import HierarchySelectTreeView from "../../../components/tree/HierarchySelectTreeView";
import MultiSelect from "components/multiSelect/MultiSelect";

// helpers & hooks
import { useMultiState } from "../../../hooks/useMultiState";
import { TreeInfo } from "../../../helpers/TreeHelper";
import { getReferencesSelectOptionByType, isUUID } from "../../../helpers/GlobalHelper";
import { IdentityError } from "../../../helpers/ErrorsHelper";

// config
import configData from '../../../config.json';

const authUserSelector = (state: RootState) => state.auth.user;

interface NewUserProps {
    fetchData: () => Promise<void>
    roles: Role[]
    facilitiesTree: TreeInfo | undefined,
    employmentOrganization: Organization | undefined,
    visible: boolean,
    onClose: () => void,
    onStopLoading: () => void,
    loading: boolean
}

const NewUser = ({visible, loading, onClose, onStopLoading, fetchData, roles, facilitiesTree, employmentOrganization}: NewUserProps) => {
    const connectedUser:User = useSelector(authUserSelector);
    const globalInfo = useContext(GlobalContext)
    const submitButton = useRef(null);
    const administrationService = new AdministrationService();

    const initialState = {
        isLoading: false,
        loaded: false,

        prefix: "",
        firstName: '',
        middleName: "",
        lastName: '',
        suffix: "",
        startDate: null as null | Date,
        endDate: null as null | Date,
        dateOfBirth: null as null | Date,
        phoneNumber: '',
        email: '',
        selectedRoles: [] as string[],
        selectedFeatureSubscriptions: [] as string[],
        npiNumber: "",
        medicalLicenseNumber: "",
        selectedNPIState: "",
        npiExpiration: null as null | Date,
        deaCertificate: "",
        selectedDEAState: "",
        deaExpiration: null as null | Date,
        selectedOrganizations: [] as string[],

        validated: false,
        errors: [] as IdentityError[],

        prefixOptions: [] as SelectOption[],
        suffixOptions: [] as SelectOption[],
        roleOptions: [] as Option[],
        featureSubscriptionOptions: [] as Option[],
        states: [] as SelectOption[]
    }

    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState);

    // permissions depending on selected troles and current user (admin) roles
    const canProvideLicense = useMemo(() => {
        return (componentState.selectedRoles.includes(configData.ROLES.PHYSICIAN) || componentState.selectedRoles.includes(configData.ROLES.NON_PHYSICIAN_PRACTITIONER) 
            || componentState.selectedRoles.includes(configData.ROLES.CONSULT) || componentState.selectedRoles.includes(configData.ROLES.CONSULT_APP))
    },[componentState.selectedRoles]);

    // initial setup
    useEffect(() => {
        const initializeData = async () => {
            const referenceService = new ReferenceService();
            const references = await referenceService.GetReferences();
            handleMultipleChange({
                prefixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.PREFIX),
                suffixOptions: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.SUFFIX),
                states: getReferencesSelectOptionByType(references, configData.REFERENCE_TYPES.STATES),
                errors: [],
                validated: false,
                selectedOrganizations: [],
                selectedRoles: [],
                startDate: null,
                endDate: null,
                npiExpiration: null,
                deaExpiration: null,
                dateOfBirth: null
            });
            if (roles) {
                const roleOptions: Option[] = [];
                const featureSubscriptionOptions: Option[] = [];
                roles.forEach((role) => {
                    const option:Option = { value: role.roleid, text: role.rolename }
                    if(role.rolecategory === "0") roleOptions.push(option);
                    if(role.rolecategory === "1") featureSubscriptionOptions.push(option);
                })
                handleMultipleChange({
                    roleOptions: [...roleOptions],
                    featureSubscriptionOptions: [...featureSubscriptionOptions],
                    loaded: true
                })
            }
            onStopLoading();
        }
        if(visible) initializeData();
    }, [roles, visible, handleMultipleChange]);

    // handlers
    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()
        // facilities validation
        if(componentState.selectedOrganizations.length === 0) {
            handleIndividualChange([{ code: "OrganizationsMissing", description: t("usermanager.notifications.organizationsrequired") }], "errors");
            handleIndividualChange(false, "isLoading");
            return false;
        }
        // selected roles validation
        if (componentState.selectedRoles.length === 0) {
            handleIndividualChange([{ code: "RolesMissing", description: t("usermanager.notifications.rolesrequired") }], "errors")
            handleIndividualChange(false, "isLoading");
            return false;
        }
        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const { email,
                firstName,
                lastName,
                phoneNumber,
                selectedRoles,
                selectedFeatureSubscriptions,
                selectedOrganizations,
                prefix ,
                middleName,
                suffix,
                startDate,
                endDate,
                dateOfBirth,
                npiNumber,
                medicalLicenseNumber,
                deaCertificate,
                selectedNPIState,
                selectedDEAState,
                npiExpiration,
                deaExpiration
            } = componentState;
            const withProviderProperties = selectedRoles.includes(configData.ROLES.PHYSICIAN) || selectedRoles.includes(configData.ROLES.NON_PHYSICIAN_PRACTITIONER) 
                || selectedRoles.includes(configData.ROLES.CONSULT) || selectedRoles.includes(configData.ROLES.CONSULT_APP);
            // ToDo: uncomment rest fields when API and DB ready
            const providerProperties: Partial<InputUserRequest> = withProviderProperties ? {
                npinumber: npiNumber,
                medicallicensenumber: medicalLicenseNumber,
                deacertificate: deaCertificate,
                medicallicstaterefid: selectedNPIState,
                deacertstaterefid: selectedDEAState,
                medicallicexpirationdate: npiExpiration,
                deacertstateexpirationdate: deaExpiration
            } : {
                npinumber: null,
                medicallicensenumber: null,
                deacertificate: null,
                medicallicstaterefid: null,
                deacertstaterefid: null,
                medicallicexpirationdate: null,
                deacertstateexpirationdate: null
            }

            // prepare organizations id array
            const filteredOrganizations = selectedOrganizations.filter((orgId:string) => {
                return isUUID(orgId) && orgId !== employmentOrganization?.id
            });

            const userRequest: InputUserRequest = {
                prefix: prefix === "" ? null : prefix,
                firstname: firstName,
                middlename: middleName === "" ? null : middleName,
                lastname: lastName,
                suffix: suffix === "" ? null : suffix,
                startdate: startDate,
                enddate: endDate,
                dateofbirth: dateOfBirth,
                phonenumber: phoneNumber,
                email: email,
                roles: [...selectedRoles, ...selectedFeatureSubscriptions],
                organizations: filteredOrganizations,
                orgid: connectedUser.orgid,
                includeroles: true,
                includeorganizations: true,
                ...providerProperties
            }

            const identityResult: IdentityResult = await administrationService.CreateUser(userRequest);
            if (identityResult.succeeded) {
                handleIndividualChange([], "errors")
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('usermanager.notifications.confirmcreation'))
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

    const handleClose = () => {
        onClose();
        handleMultipleChange(initialState)
    }

    // edit handlers
    const onSelectRoleChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedRoles");
    };

    const onSelectFeatureSubscriptionChange = (options: Option[]) => {
        const selectedItems: string[] = options.map((option) => option.value.toString())
        handleIndividualChange(selectedItems, "selectedFeatureSubscriptions");
    };

    return (
        <CModal size="xl" alignment="center" backdrop="static" visible={visible} onClose={handleClose}>
            <ModalHeader titleCode="usermanager.modals.newusertitle" />

            { loading ? (
                <div className="window-spinner"><CSpinner color="primary" variant="grow" /></div>
            ) : (
                <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <div style={{ borderBottom: '1px solid #1483b3', paddingBottom: '10px', marginBottom: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <span style={{ color: "#1483b3", marginRight: '4px' }}>{t('usermanager.labels.organization')}: </span>
                            <span>{employmentOrganization?.name ?? '' }</span>
                        </div>

                        <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.userdetails')} *</CFormLabel>
                        <CRow>
                            <CCol md={2}>
                                <SelectControl inputClassName="app-form-input" inputId="prefix" options={componentState.prefixOptions} inputRequired={false} inputLabel={t('patient.detail.prefix')} onChangeEvent={event => handleIndividualChange(event.target.value, "prefix")}/>
                            </CCol>
                            <CCol md={3}>
                                <FormControl inputClassName="app-form-input" inputId="inputFirstname" inputRequired inputLabel={t('usermanager.labels.firstname')} onChangeEvent={event => handleIndividualChange(event.target.value, 'firstName')} />
                            </CCol>
                            <CCol md={2}>
                                <FormControl inputClassName="app-form-input" inputId="inputMiddleName" inputLabel={t('patient.detail.middleName')} onChangeEvent={event => handleIndividualChange(event.target.value, "middleName")} />
                            </CCol>
                            <CCol md={3}>
                                <FormControl inputClassName="app-form-input" inputId="inputLastname" inputRequired inputLabel={t('usermanager.labels.lastname')} onChangeEvent={event => handleIndividualChange(event.target.value, 'lastName')} />
                            </CCol>
                            <CCol md={2}>
                                <SelectControl inputClassName="app-form-input" inputId="suffix" options={componentState.suffixOptions} inputRequired={false} inputLabel={t('patient.detail.suffix')} onChangeEvent={event => handleIndividualChange(event.target.value, "suffix")}/>
                            </CCol>
                        </CRow>
                        <CRow className="mb-3">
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

                        <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.twofactorauthentication')} *</CFormLabel>
                        <CRow className="mb-3">
                            <CCol md={6}>
                                <PhoneNumberControl inputClassName="app-form-input" id="inputPhone" label={t('usermanager.labels.phonenumber')} required onChange={event => handleIndividualChange(event.target.value, 'phoneNumber')} />
                            </CCol>
                            <CCol md={6}>
                                <FormControl inputClassName="app-form-input" minLength={6} inputId="inputEmail" inputType="email" inputLabel={t('usermanager.labels.email')} inputRequired onChangeEvent={event => handleIndividualChange(event.target.value, 'email')} autoComplete="off"/>
                            </CCol>
                        </CRow>

                        <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.roles')} *</CFormLabel>
                        <CRow className="mb-3">
                            <CCol md={12}>
                                {componentState.loaded && <MultiSelect autoFocusSearch className="app-form-input roles-multi-select" onChange={onSelectRoleChange} id="rolesMultiSelect" placeholder={t('global.multiselect.placeholder')} options={componentState.roleOptions} />}
                            </CCol>
                        </CRow>

                        <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.featuresubscriptions')}</CFormLabel>
                        <CRow className="mb-3">
                            <CCol md={12}>
                                {componentState.loaded && <MultiSelect autoFocusSearch className="app-form-input feature-subscriptions-multi-select" onChange={onSelectFeatureSubscriptionChange} id="featureSubscriptionsMultiSelect" placeholder={t('global.multiselect.placeholder')} options={componentState.featureSubscriptionOptions} />}
                            </CCol>
                        </CRow>

                        { canProvideLicense && (
                            <>
                                <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.licenseandexpiration')} *</CFormLabel>
                                <CRow className="mb-3">
                                    <CCol md={4}>
                                        <FormControl minLength={10} maxLength={10} inputClassName="app-form-input" inputId="inputNpiNumber" inputRequired inputLabel={t('usermanager.labels.npi')} onChangeEvent={event => handleIndividualChange(event.target.value, "npiNumber")} />
                                    </CCol>
                                </CRow>
                                <CRow  className="mb-3">
                                    <CCol md={4}>
                                        <FormControl inputClassName="app-form-input" inputId="inputMedicalNumber" inputRequired inputLabel={t('usermanager.labels.medicallicense')} onChangeEvent={event => handleIndividualChange(event.target.value, "medicalLicenseNumber")} />
                                    </CCol>
                                    <CCol md={4}>
                                        <SelectControl inputClassName="app-form-input" inputId="state" options={componentState.states} inputRequired feedBackText={t('patient.address.validation.stateRequired')} inputLabel={t('patient.address.state')} defaultValue={componentState.selectedNPIState} onChangeEvent={event => handleIndividualChange(event.target.value, "selectedNPIState")}/>
                                    </CCol>
                                    <CCol md={4}>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                            <DatePicker
                                                label={t('usermanager.labels.expirationdate')}
                                                value={componentState.npiExpiration}
                                                onChange={(newValue) => {
                                                    handleIndividualChange(newValue, "npiExpiration");
                                                }}
                                                renderInput={(params) => <TextField {...params}/>}
                                            />
                                        </LocalizationProvider>
                                    </CCol>
                                </CRow>
                            </>
                        )}
                        
                        { canProvideLicense && (
                            <>
                                <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.deaandexpiration')} *</CFormLabel>
                                <CRow className="mb-3">
                                    <CCol md={4}>
                                        <FormControl minLength={9} maxLength={9} inputClassName="app-form-input" inputId="inputDEACertificate" inputRequired inputLabel={t('usermanager.labels.deacertificate')} onChangeEvent={event => handleIndividualChange(event.target.value, "deaCertificate")} />
                                    </CCol>
                                    <CCol md={4}>
                                        <SelectControl inputClassName="app-form-input" inputId="state" options={componentState.states} inputRequired feedBackText={t('patient.address.validation.stateRequired')} inputLabel={t('patient.address.state')} defaultValue={componentState.selectedDEAState} onChangeEvent={event => handleIndividualChange(event.target.value, "selectedDEAState")}/>
                                    </CCol>
                                    <CCol md={4}>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                            <DatePicker
                                                label={t('usermanager.labels.expirationdate')}
                                                value={componentState.deaExpiration}
                                                onChange={(newValue) => {
                                                    handleIndividualChange(newValue, "deaExpiration");
                                                }}
                                                renderInput={(params) => <TextField {...params}/>}
                                            />
                                        </LocalizationProvider>
                                    </CCol>
                                </CRow>
                            </>
                        )}

                        <CRow className="mt-3 mb-2">
                            <CCol md={12}>
                                <div className="mb-3 multiselect-form-container">
                                    <CFormLabel style={{ color: "#1483b3" }}>{t('usermanager.labels.organizations')} *</CFormLabel>
                                        {facilitiesTree ? (
                                            <Suspense fallback={<CSpinner color="primary" variant="grow" />}>
                                                <HierarchySelectTreeView
                                                    data={facilitiesTree}
                                                    selected={componentState.selectedOrganizations}
                                                    setSelected={(arr: string[]) => handleIndividualChange(arr, "selectedOrganizations")}
                                                    type="Checkbox"
                                                    showSelectAll
                                                />
                                            </Suspense>
                                        ) : null}
                                </div>
                            </CCol>
                        </CRow> 
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn me-2" onClick={handleClose}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <CLoadingButton 
                                ref={submitButton} 
                                className="btn-main ms-2" 
                                type="submit"
                                disabled={componentState.isLoading}
                                loading={componentState.isLoading}
                            >
                                {t('global.buttons.text.submit')}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            ) }
        </CModal>
    )
}

export default memo(NewUser);