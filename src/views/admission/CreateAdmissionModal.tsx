import { FormEvent, useContext, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { CButton, CCol, CForm, CFormCheck, CFormLabel, CModal, CModalBody, CRow, CLoadingButton } from "@coreui/react-pro";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { t } from "i18next";

import SelectControl, { SelectOption } from "../../components/form/SelectControl";
import { GetReferencesSelectOptionsByTypeName, sortSelectOption } from "../../helpers/GlobalHelper";
import { RootState } from "../../reducers";
import { IdentityResult, KeyValuePair, User } from "../../services/AdministrationService";
import AdmissionService, { Admission, AdmissionCodeStatus, AdmissionFilter, AdmissionReason, AdmissionRequest } from "../../services/AdmissionService";
import ReferenceService from "../../services/ReferenceService";
import configData from '../../config.json'
import FormControl from "../../components/form/FormControl";
import ErrorAlertsContainer from "../../components/containers/ErrorAlertsContainer";
import { GlobalContext } from "../../contexts/GlobalContext";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import { createGenericTree, GenericTree } from "../../helpers/GenericTreeHelper";
import { RedirectToPatient } from "../../helpers/MenuHelper";
import { ModalHeader } from "../../components/modals/ModalHeader";
import { ModalFooter } from "../../components/modals/ModalFooter";
import { IdentityError } from "../../helpers/ErrorsHelper";
import { useMultiState } from "../../hooks/useMultiState";
import { CreateAdmissionProps } from "./CreateAdmission";
import { dataSourceValue } from '../../constants/globalConstants';
import '../../scss/_patient.scss'
import moment from "moment";

export const CreateAdmissionModal = ({patient, orgId, fetchData, showModalOnLoad, handleShowOnLoad}: CreateAdmissionProps) => {

    const user: User = useSelector((state: RootState) => state.auth.user)
    const globalInfo = useContext(GlobalContext)
    const claims = user?.claims;

    const initialState = {
        validated: false,
        errors: [] as IdentityError[],
        estDischargeDate: null as Date | null,
        respiteCareApproxDays: [] as SelectOption[],
        respiteCareApproxDaysId: "" as string | null,
        referringLocationTypes: [] as SelectOption[],
        referringLocation: "",
        referringLocationTypeId: "",
        careTypeId: "",
        careTypes: [] as SelectOption[],
        roomNumber: "",
        showModal: showModalOnLoad,
        admissionDateTime: null as Date | null,
        facilityId: "" as string | null,
        isReadmission: false,
        isRespiteCareAdmission: false,
        codeStatusTree: undefined as GenericTree | undefined,
        admissionReasonTree: undefined as GenericTree | undefined,
        currentAdmission: undefined as Admission | undefined,
        needReview: false,
        dataSource:dataSourceValue,
        unit:"",
        floor:"",
        bed:"",
        isLoading: false
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const submitButton = useRef(null);
    const referenceService = new ReferenceService();
    const admissionService = new AdmissionService();
    const [selectedCodeStatuses] = useState<any>({});
    const [selectedAdmissionReasons] = useState<any>({});

    function GetOrgOptions() {
        const optionsArray: SelectOption[] = [];
        if (user && user.organizationpairs) {
            user.organizationpairs.forEach((org) => optionsArray.push({label: org.value, value: org.key}));            
        }
        optionsArray.sort(sortSelectOption());
        return optionsArray;
    }

    function allowUpdateLocation(){
        return componentState.dataSource == null || componentState.dataSource === dataSourceValue;
    }
    function getLocation(){
        return `${componentState.unit}/${componentState.floor}/${componentState.roomNumber}/${componentState.bed}`;
    }

    function GetReferringLocationOptions() {
        const optionsArray: SelectOption[] = [];
        if (componentState.referringLocationTypes)  {
            if (!componentState.isReadmission) {
                optionsArray.push(...componentState.referringLocationTypes);
            } else {
                optionsArray.push(...componentState.referringLocationTypes.filter(location => location.label?.includes("Hospital") || location.label?.includes("Home")));
            }        
        }
        return optionsArray;
    }

    function GetCodeStatusList() {
        const codeStatusArray: AdmissionCodeStatus[] = [];
        if (selectedCodeStatuses !== null && Object.keys(selectedCodeStatuses).length > 0) {
            Object.entries(selectedCodeStatuses).forEach((status: any) => codeStatusArray.push({
                admissionCodeStatusRefId: parseInt(status[0]),
                id: null,
                admissionId: null,
                admissionCodeStatusDesp: null,
                additionalNote: status[1] && status[1].otherValue ? status[1].otherValue : null,
                createdDate: null,
                createdBy: null
            }));            
        }
        return codeStatusArray;
    }

    function GetAdmissionReasonList() {
        const admissionReasonArray: AdmissionReason[] = [];
        if(selectedAdmissionReasons !== null && Object.keys(selectedAdmissionReasons).length > 0)  {
            Object.entries(selectedAdmissionReasons).forEach((reason: any) => admissionReasonArray.push({
                admissionReasonRefId: parseInt(reason[0]),
                id: null,
                admissionId: null,
                admissionReasonDesp: null,
                otherValue: reason[1] && reason[1].otherValue ? reason[1].otherValue : null,
                createdDate: null,
                createdBy: null
            }));            
        }
        return admissionReasonArray;
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget;
        event.preventDefault();
        event.stopPropagation();

        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current) {
            const filter: AdmissionFilter = { patientId: patient.id, orgId: componentState.facilityId ?? '' };
            const admissions: Admission[] = await admissionService.GetAdmissions(filter);
            if (admissions && admissions.length>0) {
                const admission: Admission = admissions.filter((admission) => admission.dischargeDate == null)[0];
                if (admission) {
                    handleMultipleChange({
                        errors: [{ code: 'PatientCurrentlyAdmitted', description: t('admission.texts.iscurrentlyadmitted')}],
                        currentAdmission: admission,
                        needReview: true,
                        isLoading: false
                    })
                    return false;
                }
                const overlappingAdmission: Admission[] = admissions.filter((admission) => admission.dischargeDate != null 
                            && moment(componentState.admissionDateTime).isBetween(moment.utc(admission.admissionDate).local(), moment.utc(admission.dischargeDate).local()));
                if (overlappingAdmission && overlappingAdmission.length > 0) {
                    handleMultipleChange({
                        errors: [{ code: 'OverlappingAdmission', description: t('admission.texts.overlappingadmission')}],
                        currentAdmission: overlappingAdmission[0],
                        needReview: true,
                        isLoading: false
                    })
                    return false;
                }
            }
            if (patient.dod !== null) {
                handleMultipleChange({
                    errors: [{ code: 'PatientAlreadyDeceased', description: t('admission.texts.patientdeceased')}],
                })
                return false;
            }
            if(moment(componentState.admissionDateTime).isBefore(moment(patient.dob))){
                handleMultipleChange({
                    errors: [{ code: 'AdmissionBeforeDOB', description: t('admission.texts.admissionbeforedob')}],
                    isLoading: false
                })
                return false;
            }
            handleIndividualChange([], "errors");
            const admissionRequest: AdmissionRequest = {
                patientid: patient.id,
                admissiondate: componentState.admissionDateTime,
                estdischargedate: componentState.estDischargeDate,
                isreadmission: componentState.isReadmission,
                isrespitecareadmission: componentState.isRespiteCareAdmission,
                respitecareapproxdaysid: componentState.respiteCareApproxDaysId != null ? parseInt(componentState.respiteCareApproxDaysId) : null,
                referringlocationtypeid: parseInt(componentState.referringLocationTypeId),
                referringlocation: componentState.referringLocation,
                caretypeid: parseInt(componentState.careTypeId),
                roomnumber: componentState.roomNumber,
                unit: componentState.unit,
                floor: componentState.floor,
                bed: componentState.bed,
                admissioncodestatuses: GetCodeStatusList(),
                admissionreasons: GetAdmissionReasonList(),
                userorgid: componentState.facilityId,
                dataSource: componentState.dataSource
            }
            const identityResult: IdentityResult = await admissionService.CreateAdmission(admissionRequest);
            if (identityResult.succeeded === true) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('admission.notifications.confirmcreation'))
                handleMultipleChange({
                    errors: [],
                    showModal: false
                })
                const organizationPair: KeyValuePair = {
                    value: '', /* Nice to have, add organization name to be visible in tooltip after redirection */
                    key: componentState.facilityId?.toString()!
                }
                RedirectToPatient(patient.id, organizationPair, patient.firstname, patient.lastname, claims, globalInfo, "patient", "Physician/PatientProfile", "PatientDetail")
            } else {        
                if (identityResult.errors) {
                    handleIndividualChange(identityResult.errors, "errors");
                }
                handleMultipleChange({
                    validated: false,
                    isLoading: false
                })
                return false;
            }          
        }
        handleIndividualChange(false, "isLoading");
    }
    const handleCloseModal = () => {
        if (handleShowOnLoad) {
            handleShowOnLoad()
        }
        handleIndividualChange(false, "showModal");
    }

    const handleContinue = async () => {
        handleCloseModal()
        const orgPair: KeyValuePair = {key: componentState.currentAdmission?.orgId ?? '', value: componentState.currentAdmission?.orgName ?? ''}
        // RedirectToPatient(patient.id, orgPair, patient.firstname, patient.lastname, claims, globalInfo, "admissions", "patient/Admissions", "PatientAdmission");
        RedirectToPatient(patient.id, orgPair, patient.firstname, patient.lastname, claims, globalInfo, "patient", "Physician/PatientProfile", "PatientDetail");
    }

    useEffect(() => {   
        if (orgId != null) {
            handleIndividualChange(orgId, "facilityId");
        } else {    
            handleIndividualChange(sessionStorage.getItem("sorgid"), "facilityId");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orgId])

    useEffect(() => {
        async function FetchReferences() {
            const [careTypes, respiteCareApproxDays, referringLocationTypes] = await Promise.all([
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.CARETYPE),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.RESPITECAREAPPROXDAYS),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.REFERRINGLOCATIONTYPE)
            ])
            if (careTypes && careTypes.length > 0) {
                handleIndividualChange(careTypes[1].value??"", "careTypeId")
            }
            handleMultipleChange({
                careTypes: careTypes,
                respiteCareApproxDays: respiteCareApproxDays,
                referringLocationTypes: referringLocationTypes,
                validated: false
            })
        }
        FetchReferences();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        async function GetCodeStatusAndAdmissionReasonData() {  
            const [codeStatuses, admissionReasons] = await Promise.all([
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.ADMISSION_CODE_STATUS),
                referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.ADMISSION_REASON)
            ])
            codeStatuses.sort((a, b) => {
                return (a.orderby?? 0) - (b.orderby ?? 0);
            });     
            admissionReasons.sort((a, b) => {
                return (a.orderby?? 0) - (b.orderby ?? 0);
            });      
            handleMultipleChange({
                codeStatusTree: createGenericTree(codeStatuses),
                admissionReasonTree: createGenericTree(admissionReasons)
            })  
        }
        GetCodeStatusAndAdmissionReasonData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={componentState.showModal} onClose={handleCloseModal}>
                <ModalHeader titleCode="admission.modals.newadmissiontitle" />
                <CForm className="row g-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
                    <CModalBody className="form-body">
                        <CRow>
                            <CCol md={6}>
                                <SelectControl 
                                    inputId="inputFacilityId"  
                                    inputRequired 
                                    inputClassName="patient-detail-form-input"
                                    inputLabel={t('admission.labels.facility')} 
                                    options={GetOrgOptions()}  
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "facilityId")} 
                                    defaultValue={componentState.facilityId || ''}
                                />           
                            </CCol>
                            <CCol md={6}>
                                <FormControl disabled = {true} inputId="dataSource" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('patient.dataSource')} defaultValue={componentState.dataSource === "Altea" ? "Aarista" : componentState.dataSource} onChangeEvent={event => handleIndividualChange(event.target.value, "dataSource")} />
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={6}>
                                <CRow>
                                    <CCol md={3}>
                                        <FormControl disabled = {!allowUpdateLocation()} inputId="unit" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.unit')} defaultValue={componentState.unit} onChangeEvent={event => handleIndividualChange(event.target.value, "unit")} />
                                    </CCol>
                                    <CCol md={3}>
                                        <FormControl disabled = {!allowUpdateLocation()} inputId="floor" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.floor')} defaultValue={componentState.floor} onChangeEvent={event => handleIndividualChange(event.target.value, "floor")} />
                                    </CCol>
                                    <CCol md={3}>
                                        <FormControl disabled = {!allowUpdateLocation()} inputId="roomNumber" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.room')} defaultValue={componentState.roomNumber} onChangeEvent={event => handleIndividualChange(event.target.value, "roomNumber")} />
                                    </CCol>
                                    <CCol md={3}>
                                        <FormControl disabled = {!allowUpdateLocation()} inputId="bed" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.bed')} defaultValue={componentState.bed} onChangeEvent={event => handleIndividualChange(event.target.value, "bed")} />
                                    </CCol>
                                </CRow>
                            </CCol>
                            <CCol md={6}>
                            <CFormLabel className="col-sm-4 col-form-label">{t('admission.labels.patientLocation')}: {getLocation()}</CFormLabel>
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={6}>                                
                                <CRow>
                                    <CCol md={4}>
                                        <SelectControl 
                                            inputId="inputCareTypeId"  
                                            inputRequired
                                            inputClassName="patient-detail-form-input"
                                            inputLabel={t('admission.labels.caretype')} 
                                            options={componentState.careTypes} 
                                            onChangeEvent={event => handleIndividualChange(event.target.value, "careTypeId")}
                                            defaultValue={componentState.careTypeId}
                                        />
                                    </CCol>
                                    <CCol md={4} style={{ width: '28%' }}>
                                        <CFormCheck
                                            label={t('admission.labels.isreadmission')} 
                                            checked={componentState.isReadmission}
                                            onChange={(e) => {
                                                handleMultipleChange({
                                                    isReadmission: e.target.checked,
                                                    errors: []
                                                })
                                            }}
                                        />
                                    </CCol>
                                    <CCol md={4} style={{ width: '37%' }}>
                                        <CFormCheck
                                            label={t('admission.labels.isrespitecaredadmission')} 
                                            checked={componentState.isRespiteCareAdmission}
                                            onChange={(e) => {
                                                handleMultipleChange({
                                                    isRespiteCareAdmission: e.target.checked,
                                                    errors: []
                                                })
                                            }}
                                        />
                                    </CCol>
                                </CRow>
                            </CCol>
                            <CCol md={6}>
                                <SelectControl 
                                    inputId="inputRespiteCareApproxDaysId"  
                                    inputRequired={false} 
                                    inputClassName="patient-detail-form-input"
                                    inputLabel={t('admission.labels.respitecareapproxdays')} 
                                    options={componentState.respiteCareApproxDays} 
                                    disabled={!componentState.isRespiteCareAdmission} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "respiteCareApproxDaysId")} 
                                />
                            </CCol>
                        </CRow>                        
                        <CRow>
                            <CCol md={6}>
                                <SelectControl 
                                    inputId="inputReferringLocationTypeId"  
                                    inputRequired
                                    inputClassName="patient-detail-form-input"
                                    inputLabel={t('admission.labels.referringlocation')} 
                                    options={GetReferringLocationOptions()} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "referringLocationTypeId")} 
                                />
                            </CCol>
                            <CCol md={6}>
                                <FormControl 
                                    inputId="inputReferringLocation"  
                                    inputClassName="patient-detail-form-input"
                                    maxLength={256} 
                                    inputLabel={t('admission.labels.referringlocationname')} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "referringLocation")} 
                                />
                            </CCol>
                        </CRow>
                        <CRow>
                            <CCol md={6}>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <DateTimePicker
                                        renderInput={(props) => <TextField required {...props} />}
                                        label={t('admission.labels.admissiondatetime')}
                                        value={componentState.admissionDateTime}
                                        onChange={(newValue) => {
                                            handleIndividualChange(newValue, "admissionDateTime")
                                        }}
                                    />
                                </LocalizationProvider>
                            </CCol>
                            <CCol md={6}>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <DatePicker       
                                        label={t('admission.labels.estdischargedate')}
                                        value={componentState.estDischargeDate}
                                        onChange={(newValue) => {
                                            handleIndividualChange(newValue, "estDischargeDate")
                                        }}
                                        renderInput={(params) => <TextField {...params}/>}
                                    />
                                </LocalizationProvider>
                            </CCol> 
                        </CRow>
                        <CRow className="mt-3">
                            <ErrorAlertsContainer errors={componentState.errors} />
                        </CRow>
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CButton className="app-cancel-btn me-2" onClick={handleCloseModal}>
                                {t('global.buttons.text.close')}
                            </CButton>
                            <CButton className="app-cancel-btn mx-2" onClick={handleContinue} disabled={!componentState.needReview}>
                                {t('global.buttons.text.continue')}
                            </CButton>
                            <CLoadingButton 
                                className="btn-main ms-2" 
                                ref={submitButton} 
                                color="primary" 
                                type="submit"
                                disabled={componentState.isLoading}
                                loading={componentState.isLoading}
                            >
                                {t('global.buttons.text.update')}
                            </CLoadingButton>
                        </>
                    </ModalFooter>
                </CForm>
            </CModal>
        </>
    )
}