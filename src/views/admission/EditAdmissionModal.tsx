import { FormEvent, useContext, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { CCol, CForm, CFormCheck, CModal, CModalBody, CRow, CLoadingButton } from "@coreui/react-pro";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";
import { t } from "i18next";
import moment from "moment";
import SelectControl, { SelectOption } from "../../components/form/SelectControl";
import { GetReferencesSelectOptionsByTypeName, HasUserPermission } from "../../helpers/GlobalHelper";
import { RootState } from "../../reducers";
import { IdentityResult, User } from "../../services/AdministrationService";
import AdmissionService, { AdmissionCodeStatus, AdmissionReason, AdmissionRequest, CareTypeBulkUpdateRequest, CareTypeHistoryItem, CareTypeHistoryItemRequest } from "../../services/AdmissionService";
import ReferenceService from "../../services/ReferenceService";
import configData from '../../config.json'
import FormControl from "../../components/form/FormControl";
import ErrorAlertsContainer from "../../components/containers/ErrorAlertsContainer";
import { GlobalContext } from "../../contexts/GlobalContext";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import { createGenericTree, GenericTree } from "../../helpers/GenericTreeHelper";
import '../../scss/_patient.scss'
import { ModalHeader } from "../../components/modals/ModalHeader";
import { ModalFooter } from "../../components/modals/ModalFooter";
import { IdentityError } from "../../helpers/ErrorsHelper";
import { useMultiState } from "../../hooks/useMultiState";
import { EditAdmissionProps } from "./EditAdmission";
import { dataSourceValue } from '../../constants/globalConstants';
import { KeyValuePair } from "../../services/AdministrationService";
import { careTypeHashmap, filterCareTypeOption, sortCareTypeHistoryItem } from "views/caretypehistory/utils";
import deletecaretype from "assets/images/actions/deletecaretype.png"
import { useAlert } from "hooks/useAlert";

export const EditAdmissionModal = ({admission, fetchData, orgId, showModalOnLoad, handleShowOnLoad, notDischarged = true }: EditAdmissionProps) => {

    const user: User = useSelector((state: RootState) => state.auth.user)
    const globalInfo = useContext(GlobalContext)
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;

    const initialState = {
        validated: false,
        notUpdateable: false,
        errors: [] as IdentityError[],
        estDischargeDate: null as Date | null,
        respiteCareApproxDays: [] as SelectOption[],
        respiteCareApproxDaysId: "",
        referringLocationTypes: [] as SelectOption[],
        referringLocation: "",
        referringLocationTypeId: "",
        careTypeId: "",
        careTypes: [] as SelectOption[],
        careType: "",
        roomNumber: "",
        location:"",
        showModal: showModalOnLoad,
        admissionDateTime: null as Date | null,
        facilityId: "" as string | null,
        isReadmission: false,
        isRespiteCareAdmission: false,
        codeStatusTree: undefined as GenericTree | undefined,
        admissionReasonTree: undefined as GenericTree | undefined,
        dataSource:"",
        dataSourceId: null as number | null,
        unit:"",
        floor:"",
        bed:"",
        isLoading: false,
        leaveEffectiveDate: null as Date | null,
        returnFromLeaveDate: null as Date | null,
        careTypeHistory: [] as CareTypeHistoryItem[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const submitButton = useRef(null);
    const referenceService = new ReferenceService();
    const admissionService = new AdmissionService();
    const [selectedCodeStatuses, setSelectedCodeStatuses] = useState<any>({});
    const [selectedAdmissionReasons, setSelectedAdmissionReasons] = useState<any>({});

    const canEditCareType = HasUserPermission(configData.PERMISSIONS.UPDATE_CARETYPE, globalInfo?.Permissions) && notDischarged
    const [pendingDeletions, setPendingDeletions] = useState<number[]>([]);
    const [pendingAdds, setPendingAdds] = useState<number[]>([]);
    const [careTypeHistoryIds, setCareTypeHistoryIds] = useState<number[]>([]);

    const alert = useAlert()
    
    const fetchCareTypeHistory = async (admissionId: string) => {
        const admissionService = new AdmissionService()
        const careTypeHistory = await admissionService.GetCareTypeHistoryByAdmissionId(admissionId)
        const sortedHistory = careTypeHistory.sort(sortCareTypeHistoryItem)
        handleIndividualChange(sortedHistory, "careTypeHistory");
        setCareTypeHistoryIds(sortedHistory.map(item => item.id))
    }

    function allowUpdateLocation(){
        return componentState.dataSource === null || componentState.dataSource === dataSourceValue;
    }
    function getLocation(){
        return `${componentState.unit??''}/${componentState.floor??''}/${componentState.roomNumber}/${componentState.bed??''}`;
    }

    function GetOrgOptions() {
        const optionsArray: SelectOption[] = [];
        if (user && user.organizationpairs) {
            user.organizationpairs.forEach((org) => optionsArray.push({label: org.value, value: org.key}));            
        }
        return optionsArray;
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

    const validateReturnFromLeave = () => {
        return !componentState.returnFromLeaveDate || componentState.returnFromLeaveDate && componentState.leaveEffectiveDate && new Date(componentState.returnFromLeaveDate) >= new Date(componentState.leaveEffectiveDate);
    }

    const validateLeaveDate  = () => {
        return !componentState.leaveEffectiveDate || componentState.leaveEffectiveDate && new Date(componentState.leaveEffectiveDate) > new Date(moment.utc(admission.admissionDate).local().format(dateFormat + " " + timeFormat));
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement> | any) => {
        handleIndividualChange(true, "isLoading");
        const form = event.currentTarget;
        event.preventDefault();
        event.stopPropagation();

        if (form.checkValidity() && event.nativeEvent.submitter === submitButton.current && validateLeaveDate() && validateReturnFromLeave()) {

            handleIndividualChange([], "errors");
            const admissionRequest: AdmissionRequest = {
                patientid: admission.personId,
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
                dataSource:componentState.dataSource,
                dataSourceId:componentState.dataSourceId,
                leaveEffectiveDate: componentState.leaveEffectiveDate,
                returnFromLeaveDate: componentState.returnFromLeaveDate
            }
            const identityResult: IdentityResult = await admissionService.UpdateAdmission(admission.id, admissionRequest);

            const newCareTypeHistoryItems = pendingAdds.map(id => {
                const careType = componentState.careTypeHistory.find(careType => careType.id === id)
                return careType ? {
                    admissionId: careType.admissionId,
                    organizationId: careType.organizationId,
                    careTypeRefId: careType.careTypeRefId,
                    effectiveFromDate: careType.effectiveFromDate,
                    effectiveToDate: careType.effectiveToDate,
                    createdBy: careType.createdBy,
                } : null
            }).filter((careType): careType is CareTypeHistoryItemRequest => careType !== null)

            const existingCareTypeHistoryItems = componentState.careTypeHistory.filter(x => 
                !pendingAdds.includes(x.id) && !pendingDeletions.includes(x.id)
            )

            const careTypeRequest: CareTypeBulkUpdateRequest = {
                admissionId: admission.id,
                existingCareTypeHistoryItems: existingCareTypeHistoryItems,
                newCareTypeHistoryItems: newCareTypeHistoryItems,
                careTypeHistoryItemsToDelete: pendingDeletions
            }
            const careTypeResult = await admissionService.EditBulkCareTypeHistoryItems(careTypeRequest)

            if (identityResult.succeeded === true || (careTypeResult && careTypeResult.succeeded) ) {
                globalInfo?.setSeverityType(Severity.Success)
                globalInfo?.setNotificationMessage(t('admission.notifications.confirmedit'))
                handleMultipleChange({
                    errors: [],
                    showModal: false
                });
                if (fetchData) {
                    fetchData();
                }
                fetchCareTypeHistory(admission.id)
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
        } else {
            const validateErrors: IdentityError[] = [];

            if (!validateLeaveDate()) {
                validateErrors.push({description: t("admission.texts.leavedateafteradmissiondate")});
            }

            if (!validateReturnFromLeave()) {
                validateErrors.push({description: t("admission.texts.returnfromleaveadmissiondate")});
            }
            handleMultipleChange({validated: false, errors: validateErrors, isLoading: false});
            return false;
        }
        handleIndividualChange(false, "isLoading")
    }
    const handleCloseModal = () => {
        if (handleShowOnLoad) {
            handleShowOnLoad()
        }
        handleIndividualChange(false, "showModal");
    }

    useEffect(() => {   
        if(admission){
            handleMultipleChange({
                roomNumber: admission.roomNumber??'',
                facilityId: admission.orgId,
                referringLocationTypeId: admission.referringLocationTypeRefId?.toString(),
                respiteCareApproxDaysId: admission.respiteCareApproxDaysRefId?.toString(),
                careTypeId: admission.careTypeRefId?.toString(),
                referringLocation: admission.referringLocation !== null ? admission.referringLocation : undefined,
                admissionDateTime: new Date(moment.utc(admission.admissionDate).local().format(dateFormat + " " + timeFormat)),
                estDischargeDate: admission.estDischargeDate !== null ? new Date(moment.utc(admission.estDischargeDate).local().format(dateFormat)) : null,
                isReadmission: admission.isReadmission,
                isRespiteCareAdmission: admission.isRespiteCareAdmission,
                notUpdateable: true,
                location:admission.location,
                dataSource: admission.dataSource,
                dataSourceId: admission.dataSourceId,
                unit:admission.unit,
                floor:admission.floor,
                bed:admission.bed,
                leaveEffectiveDate: admission.leaveEffectiveDate ? new Date(moment.utc(admission.leaveEffectiveDate).local().format(dateFormat + " " + timeFormat)) : null,
                returnFromLeaveDate: admission.returnFromLeaveDate ? new Date(moment.utc(admission.returnFromLeaveDate).local().format(dateFormat + " " + timeFormat)) : null
            }) 
            if(admission.codeStatuses && admission.codeStatuses.length > 0){
                const modifiedStatus = {} as any;               
                admission.codeStatuses.forEach((status) => {modifiedStatus[status.admissionCodeStatusRefId] = {...selectedCodeStatuses[status.admissionCodeStatusRefId], otherValue: status.additionalNote}});
                const modifiedSelectStatuses = {...selectedCodeStatuses, ...modifiedStatus};
                setSelectedCodeStatuses(modifiedSelectStatuses)
            }    
            
            if(admission.admissionReasons && admission.admissionReasons.length > 0){
                const modifiedReason = {} as any;               
                admission.admissionReasons.forEach((reason) => {modifiedReason[reason.admissionReasonRefId] = {...selectedAdmissionReasons[reason.admissionReasonRefId], otherValue: reason.otherValue}});
                const modifiedSelectReasons = {...selectedAdmissionReasons, ...modifiedReason};
                setSelectedAdmissionReasons(modifiedSelectReasons);
            }
        }
        fetchCareTypeHistory(admission.id)
        // eslint-disable-next-line react-hooks/exhaustive-deps
      },[admission]);

    useEffect(() => {
        async function FetchReferences() {
            const [careTypes, respiteCareApproxDays, referringLocationTypes] = await Promise.all([
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.CARETYPE),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.RESPITECAREAPPROXDAYS),
                GetReferencesSelectOptionsByTypeName(configData.REFERENCE_TYPES.REFERRINGLOCATIONTYPE)
            ])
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
    
    const handleEditCareType = (id: number, field: string, value: any, index: number) => {
        const previousCareTypeHistoryItem = index === componentState.careTypeHistory.length - 1 ? null : componentState.careTypeHistory[index + 1];
        const nextCareTypeHistoryItem = index === 0 ? null : componentState.careTypeHistory[index - 1];
        const careTypeHistoryItem = componentState.careTypeHistory[index]

        if (previousCareTypeHistoryItem && field === "effectiveFromDate") {
            // Prevent edit if new effectiveFromDate exceeds the previous effectiveFromDate
            if (new Date(careTypeHistoryItem.effectiveFromDate) < new Date(previousCareTypeHistoryItem.effectiveFromDate)) {
                alert(Severity.Error, "New effective from date cannot exceed the prior care type history item effective from date")
                return;
            }
            // Prevent edit if new effectiveDate is not at least less than or equal to the previous effectiveToDate
            if (moment(careTypeHistoryItem.effectiveFromDate).diff(moment(previousCareTypeHistoryItem.effectiveToDate), "days") >= 1) {
                alert(Severity.Error, "Effective From Date must at least be adjacent to the previous Care Type History Item effective from date")
                return;
            }

            const updatedCareType = componentState.careTypeHistory.map(careType =>
                careType.id === id ? { ...careType, [field]: value } : ( careType.id === previousCareTypeHistoryItem.id ? { ...careType, effectiveToDate: moment(value).subtract(1, "day").toDate() } : careType )
            )

            handleIndividualChange(updatedCareType, "careTypeHistory")
            return;
        }

        // If there is a next Care Type History Item, that means it is not the latest. There is no null to date then
        if (nextCareTypeHistoryItem && field === "effectiveToDate") {
            // Prevent edit if new effectiveToDate exceeds the next effectiveToDate
            if (nextCareTypeHistoryItem.effectiveToDate && moment(careTypeHistoryItem.effectiveToDate!).diff(moment(nextCareTypeHistoryItem.effectiveToDate), "days") >= 1) {
                alert(Severity.Error, "New effective to date cannot exceed the next care type history item effective to date")
                return;
            }
            // Prevent edit if new effectiveToDate is not at least greater than or equal to the next effectiveFromDate
            if (moment(nextCareTypeHistoryItem.effectiveFromDate).diff(moment(careTypeHistoryItem.effectiveToDate), "days") >= 2) {
                alert(Severity.Error, "Effective To Date must at least be adjacent to the next Care Type History Item effective from date")
                return;
            }

            const updatedCareType = componentState.careTypeHistory.map(careType =>
                careType.id === id ? { ...careType, [field]: value } : ( careType.id === nextCareTypeHistoryItem.id ? { ...careType, effectiveFromDate: moment(value).add(1, "day").toDate() } : careType )
            )

            handleIndividualChange(updatedCareType, "careTypeHistory")
            return;
        }
    
        handleMultipleChange({
            careTypeHistory: componentState.careTypeHistory.map(careType => careType.id === id ? { ...careType, [field]: value } : careType )
        });
    };

    const handleDeleteCareTypeHistory = async (id: number, index: number) => {
        const previousCareTypeHistoryItem = index === componentState.careTypeHistory.length - 1 ? null : componentState.careTypeHistory[index + 1];

        if(pendingAdds.includes(id)){
            setPendingAdds( prev => prev.filter(careTypeId => careTypeId !== id))
        }
        if (careTypeHistoryIds.includes(id)){
            setPendingDeletions(prev => [...prev, id]);
        }

        const updatedCareType = componentState.careTypeHistory.filter(careType => careType.id !== id)
        if (previousCareTypeHistoryItem) {
            handleMultipleChange({
                careTypeHistory: updatedCareType.map(careType => careType.id === previousCareTypeHistoryItem.id ? { ...careType, effectiveToDate: null } : careType )
            });
        }
    }

    const handleAddCareType = () => {
        const latestCareTypeHistory = componentState.careTypeHistory.length > 0 ? componentState.careTypeHistory[0] : null
        const newCareTypeHistoryItem: CareTypeHistoryItem = {
            admissionId: admission.id,
            organizationId: orgId ? orgId : '',
            careTypeRefId: latestCareTypeHistory ? latestCareTypeHistory.careTypeRefId === Number(careTypeHashmap["SNF"]) ? Number(careTypeHashmap["LTC"]) : Number(careTypeHashmap["SNF"]) : Number(careTypeHashmap["SNF"]),
            effectiveFromDate: new Date(),
            effectiveToDate: null,
            createdBy: user.userid,
            id: Date.now(),
            createdDate: new Date(),
            updatedDate: null,
            updatedBy: null
        }

        setPendingAdds(prev => [...prev, newCareTypeHistoryItem.id]);
        const updatedCareType = [newCareTypeHistoryItem, ...componentState.careTypeHistory]
        handleIndividualChange(updatedCareType, "careTypeHistory")
    };

    return (
        <>
            <CModal size="xl" alignment="center" backdrop="static" visible={componentState.showModal} onClose={handleCloseModal}>
                <ModalHeader titleCode="admission.modals.editadmissiontitle" />
                <CForm className="row gx-3 needs-validation mx-0" validated={componentState.validated} onSubmit={handleSubmit}>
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
                                    disabled={componentState.notUpdateable}
                                />           
                            </CCol>
                            <CCol md={6}>
                                <SelectControl 
                                    inputId="inputRespiteCareApproxDaysId"  
                                    inputRequired={false} 
                                    inputClassName="patient-detail-form-input"
                                    inputLabel={t('admission.labels.respitecareapproxdays')} 
                                    options={componentState.respiteCareApproxDays}
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "respiteCareApproxDaysId")} 
                                    defaultValue={componentState.respiteCareApproxDaysId}
                                    disabled={componentState.notUpdateable && !componentState.isRespiteCareAdmission} 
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
                                    defaultValue={componentState.referringLocationTypeId}
                                    disabled={componentState.notUpdateable} 
                                />
                            </CCol>
                            <CCol md={6}>
                                <FormControl 
                                    inputId="inputReferringLocation"  
                                    inputClassName="patient-detail-form-input"
                                    maxLength={256} 
                                    inputLabel={t('admission.labels.referringlocationname')} 
                                    onChangeEvent={event => handleIndividualChange(event.target.value, "referringLocation")} 
                                    defaultValue={componentState.referringLocation}
                                    disabled={componentState.notUpdateable}
                                />
                            </CCol>
                        </CRow>
                        <CRow className="row">
                            <CCol md={6}>
                                <FormControl disabled = {true} inputId="dataSource" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('patient.dataSource')} defaultValue={componentState.dataSource === "Altea" ? "Aarista" : componentState.dataSource} onChangeEvent={event => handleIndividualChange(event.target.value, "dataSource")} />
                            </CCol>                            
                            <CCol md={3}>
                                <CFormCheck
                                    label={t('admission.labels.isreadmission')} 
                                    checked={componentState.isReadmission}
                                    onChange={(e) => {
                                        if (componentState.isRespiteCareAdmission && e.target.checked) {
                                            handleIndividualChange([{ code: "SelectOneIndicatorAtMost", description: t("admission.texts.selectoneindicatoratmost") }], "errors");
                                        } else {
                                            handleMultipleChange({
                                                isReadmission: e.target.checked,
                                                errors: []
                                            })
                                        }
                                    }}
                                    disabled={componentState.notUpdateable}
                                />
                            </CCol>
                            <CCol md={3}>
                                <CFormCheck
                                    label={t('admission.labels.isrespitecaredadmission')} 
                                    checked={componentState.isRespiteCareAdmission}
                                    onChange={(e) => {
                                        if (componentState.isReadmission && e.target.checked) {
                                            handleIndividualChange([{ code: "SelectOneIndicatorAtMost", description: t("admission.texts.selectoneindicatoratmost") }], "errors");
                                        } else {
                                            handleMultipleChange({
                                                isRespiteCareAdmission: e.target.checked,
                                                errors: []
                                            })
                                        }
                                    }}
                                    disabled={componentState.notUpdateable}
                                />
                            </CCol>
                        </CRow>   
                        <CRow>
                            <CCol md={3}>
                                <FormControl disabled = {!allowUpdateLocation()} maxLength={25} inputId="unit" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.unit')} defaultValue={componentState.unit} onChangeEvent={event => handleIndividualChange(event.target.value, "unit")} />
                            </CCol>
                            <CCol md={3}>
                                <FormControl disabled = {!allowUpdateLocation()} maxLength={25} inputId="floor" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.floor')} defaultValue={componentState.floor} onChangeEvent={event => handleIndividualChange(event.target.value, "floor")} />
                            </CCol>
                            <CCol md={3}>
                                <FormControl disabled = {!allowUpdateLocation()} maxLength={25} inputId="roomNumber" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.room')} defaultValue={componentState.roomNumber} onChangeEvent={event => handleIndividualChange(event.target.value, "roomNumber")} />
                            </CCol>
                            <CCol md={3}>
                                <FormControl disabled = {!allowUpdateLocation()} maxLength={25} inputId="bed" inputClassName='mb-3 patient-detail-form-input' inputLabel={t('admission.labels.bed')} defaultValue={componentState.bed} onChangeEvent={event => handleIndividualChange(event.target.value, "bed")} />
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
                                        disabled={componentState.notUpdateable}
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
                        <CRow>
                            <CCol md={6}>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <DateTimePicker
                                        renderInput={(props) => <TextField style={{marginTop: "20px", marginBottom: "20px"}} {...props} />}
                                        label={t('admission.labels.leaveEffectiveDate')}
                                        value={componentState.leaveEffectiveDate}
                                        onChange={(newValue) => {
                                            handleIndividualChange(newValue, "leaveEffectiveDate")
                                        }}
                                        disabled={admission.dischargeDate !== null}
                                    />
                                </LocalizationProvider>
                            </CCol>
                            <CCol md={6}>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <DateTimePicker       
                                        label={t('admission.labels.returnFromLeaveDate')}
                                        value={componentState.returnFromLeaveDate}
                                        onChange={(newValue) => {
                                            handleIndividualChange(newValue, "returnFromLeaveDate")
                                        }}
                                        disabled={admission.dischargeDate !== null}
                                        renderInput={(params) => <TextField style={{marginTop: "20px", marginBottom: "20px"}} {...params}/>}
                                    />
                                </LocalizationProvider>
                            </CCol> 
                        </CRow>
                        { canEditCareType && (
                            <>
                                <CRow>
                                    <CCol md={6}>
                                        <label style={{ fontWeight: "600", fontSize: '16px', color: "#000000", marginBottom: "1rem" }}>
                                            {t('admission.labels.caretypehistory')}
                                        </label>
                                    </CCol>
                                    <CCol md={6} className="d-flex align-items-center justify-content-end" style={{ cursor: "pointer", marginBottom: "1rem" }} >
                                        <button
                                            className="float-right button-group-item chart-btn-add"
                                            onClick={handleAddCareType}
                                        >
                                            <span style={{ color: "#279500", paddingRight: '4px' }}>+</span>
                                            <span style={{ color: 'black' }}>{t("caretype.labels.addcaretype")}</span>
                                        </button>
                                    </CCol>
                                </CRow>
                                <CRow>
                                    <CCol md={12}>
                                    { componentState.careTypeHistory.map((careTypeHistoryItem, i) => {

                                        const previousCareTypeHistoryItem = i === componentState.careTypeHistory.length - 1 ? null : componentState.careTypeHistory[i + 1];
                                        const nextCareTypeHistoryItem = i === 0 ? null : componentState.careTypeHistory[i - 1];
                                        const deletable = !(previousCareTypeHistoryItem === null && nextCareTypeHistoryItem === null) && nextCareTypeHistoryItem === null

                                        return (
                                            <div key={careTypeHistoryItem.id} className={`step${careTypeHistoryItem.effectiveToDate ? "" : " completed"}`} style={{ gap: '12px', padding: '0px' }}>           
                                                <div className="v-stepper mb-3">
                                                    <div className="circle"></div>
                                                </div>
                                                <CCol>
                                                    <SelectControl
                                                        inputId={careTypeHistoryItem.id.toString()}
                                                        inputClassName="patient-detail-form-input"
                                                        inputLabel={'Care Type'}
                                                        options={
                                                            Object.keys(careTypeHashmap)
                                                            .filter(key => filterCareTypeOption(key, [previousCareTypeHistoryItem, nextCareTypeHistoryItem]))
                                                            .map(key => ({ label: key, value: careTypeHashmap[key]?.toString() }))
                                                        }
                                                        onChangeEvent={(e) => {
                                                            if (!e.target.value) return;
                                                            const selectedCareTypeRefId = Number(e.target.value);
                                                            handleEditCareType(careTypeHistoryItem.id, 'careTypeRefId', selectedCareTypeRefId, i)
                                                        }}
                                                        defaultValue={careTypeHistoryItem.careTypeRefId}
                                                    />
                                                </CCol>
                                                <CCol className="mb-3">
                                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                                        <DatePicker
                                                            renderInput={(params) => <TextField required {...params}/>}
                                                            label={'From'}
                                                            value={careTypeHistoryItem.effectiveFromDate}
                                                            onChange={(date) => handleEditCareType(careTypeHistoryItem.id, 'effectiveFromDate', date, i)}
                                                            minDate={previousCareTypeHistoryItem ? moment(previousCareTypeHistoryItem.effectiveFromDate).toDate() : null}
                                                            maxDate={careTypeHistoryItem.effectiveToDate}
                                                            disabled={previousCareTypeHistoryItem === null}
                                                        />
                                                    </LocalizationProvider>
                                                </CCol>
                                                <CCol className="mb-3">
                                                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                                                        <DatePicker
                                                            label={'To'}
                                                            value={careTypeHistoryItem.effectiveToDate}
                                                            onChange={(date) => handleEditCareType(careTypeHistoryItem.id, 'effectiveToDate', date, i)}
                                                            minDate={careTypeHistoryItem.effectiveFromDate}
                                                            maxDate={nextCareTypeHistoryItem ? moment(nextCareTypeHistoryItem.effectiveToDate).subtract(1, "day").toDate() : null}
                                                            disabled={nextCareTypeHistoryItem === null}
                                                            renderInput={(params) => <TextField {...params} />}
                                                        />
                                                    </LocalizationProvider>
                                                </CCol>
                                                <div className="d-flex align-items-center mb-3" style={{width: '12px'}}>
                                                    { deletable && 
                                                        <img
                                                            src={deletecaretype}
                                                            style={{ cursor: "pointer" }}
                                                            onClick={() => handleDeleteCareTypeHistory(careTypeHistoryItem.id, i)}
                                                        />
                                                    }
                                                </div>
                                            </div>
                                        )}
                                    )}
                                    </CCol>
                                </CRow>
                            </>
                        )}
                        <ErrorAlertsContainer errors={componentState.errors} />
                    </CModalBody>
                    <ModalFooter>
                        <>
                            <CLoadingButton className="cancel-btn-2 me-2" onClick={handleCloseModal}>
                                {t('global.buttons.text.close')}
                            </CLoadingButton>
                            <CLoadingButton 
                                className="primary-btn-2 ms-2" 
                                ref={submitButton} 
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