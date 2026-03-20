import { Suspense, useEffect, useState, useCallback, memo } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import { t } from "i18next";

import { CCard, CCardBody, CCol, CFormCheck, CFormLabel, CRow, CSpinner } from "@coreui/react-pro";

import { KeyValuePair, User } from "../../services/AdministrationService";
import AdmissionService, { Admission, AdmissionCodeStatus, AdmissionFilter, AdmissionReason } from "../../services/AdmissionService";

import { EditAdmission } from "./EditAdmission";
import CreateDischarge from "./CreateDischarge";
import { CreateAdmission } from "./CreateAdmission";
import Spinner from "../../components/loader/Spinner";

import { useGlobalContext } from "../../hooks/useCustomContexts";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import { RootState } from "../../reducers";
import configData from '../../config.json'
import '../../scss/_patient.scss'
import { AdmissionDisplayType } from "../../constants/enums";
import { careTypeRefIdToLabelHashmap, sortCareTypeHistoryItem } from "views/caretypehistory/utils";
import chevron from "assets/images/actions/chevron.png"

function AdmissionManager (props: { patientId: string, orgId: string | undefined, patient: any }) {
    const globalInfo = useGlobalContext();
    const user: User = useSelector((state: RootState) => state.auth.user)
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
    const id = props.patientId;
    const orgId = props.orgId;
    const patient = props.patient;

    const [admissions, setAdmissions] = useState<Admission[]>([]);
    const [admissionsLoading, setAdmissionsLoading] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState(false)

    const canDischarge = HasUserPermission(configData.PERMISSIONS.EDIT_ADMISSION, globalInfo?.Permissions);
    const canEdit = HasUserPermission(configData.PERMISSIONS.EDIT_ADMISSION, globalInfo?.Permissions);
    const canCreate = HasUserPermission(configData.PERMISSIONS.CREATE_ADMISSION, globalInfo?.Permissions);

    const FetchAdmissions = useCallback(async () => {
        const filter: AdmissionFilter = {
            patientId: id,
            orgId: orgId
        }
        const admissionService = new AdmissionService();
        setAdmissionsLoading(true);
        await admissionService.GetAdmissions(filter).then((response) => {
            if(response && response.length > 0) {
                response.sort((a, b) => a.admissionDate < b.admissionDate || (a.admissionDate === b.admissionDate && a.dischargeDate) ? 1 : -1 );
                response.forEach(element => {
                    element.admissionCodeStatusReasons = [];
                    let codeStatusArray: AdmissionCodeStatus[] = element.codeStatuses;
                    let admissionReasonArray: AdmissionReason[] = element.admissionReasons;
                    let length = codeStatusArray.length > admissionReasonArray.length ? codeStatusArray.length : admissionReasonArray.length;
                    for (let i = 0; i < length; i++){
                        element.admissionCodeStatusReasons.push({
                            admissionId: element.id,
                            admissionCodeStatusDesp: codeStatusArray[i] === undefined ? '' : codeStatusArray[i].admissionCodeStatusDesp,
                            additionalNote: codeStatusArray[i] === undefined ? '' : codeStatusArray[i].additionalNote,
                            admissionReasonDesp: admissionReasonArray[i] === undefined ? '' : admissionReasonArray[i].admissionReasonDesp,
                            otherValue: admissionReasonArray[i]=== undefined ? '' : admissionReasonArray[i].otherValue
                        });
                    }       
                    element.careTypeHistories = element.careTypeHistories.sort(sortCareTypeHistoryItem)   
                });
                setAdmissions(response);
            }
        })
        setAdmissionsLoading(false);
        setIsLoading(false);
    },[id, orgId])

    useEffect(() => {
        if (patient) {
            FetchAdmissions();
        }
    }, [patient, FetchAdmissions]);

    useEffect(() => {
        if (isLoading) {
            FetchAdmissions()
        }
    }, [isLoading])
 
    return (
        <>
            <Suspense fallback={<CSpinner color="primary" variant="grow"/>}>
                <CRow className="mb-4">
                    <CCol md={10}></CCol>
                    <CCol md={2}>
                        {canCreate && 
                            <CreateAdmission
                                admissionData={admissions[0]}
                                patient={patient}
                                orgId={orgId}
                                fetchData={FetchAdmissions}
                                typeOfDisplay={AdmissionDisplayType.Button}
                            />
                        }
                    </CCol>
                </CRow>
                {admissionsLoading ? <Spinner zIndex={1} /> : <></>}
                <CRow>
                    <CCol xs={12}>
                        { 
                            admissions !== null ? admissions.map((item, index: number) => (
                                <CCard key={index} style={{ marginLeft: "12px" }} className="mb-4 grid-item patient-detail-form-input">                   
                                    <CCardBody>   
                                        <CRow>
                                            <CCol xs={3}>
                                                <CRow className="pb-3">
                                                    <CCol xs={12}>
                                                        <CFormLabel>{t('admission.labels.facility')}:</CFormLabel><b>{item.orgName}</b>
                                                    </CCol>
                                                </CRow>   
                                                <CRow className="pb-3">
                                                    <CCol xs={12} className="line-clamp one">
                                                        <CFormLabel>{t('admission.labels.referringlocation')}:</CFormLabel>
                                                        <b>{(item.referringLocation !== null && item.referringLocation !== "")  ? `${item.referringLocationType} - ${item.referringLocation}` : item.referringLocationType}</b>                                                
                                                    </CCol>
                                                </CRow>    
                                                <CRow className="pb-3">
                                                    <CCol xs={12}>
                                                        <CFormLabel>{t('admission.labels.patientLocation')}:</CFormLabel><b>{item.location}</b>
                                                    </CCol>
                                                </CRow>    
                                                <CRow>
                                                    <CCol xs={12}>
                                                        <CFormLabel>{t('patient.dataSource')}:</CFormLabel>
                                                        <b>{item.dataSource === "Altea" ? "Aarista" : item.dataSource}</b>                                                         
                                                    </CCol>
                                                </CRow>     
                                            </CCol>          
                                            <CCol xs={3}>
                                                <CRow className="pb-3">
                                                    <CCol xs={12}>
                                                        <CFormLabel>{t('admission.labels.admissiondatetime')}:</CFormLabel><b>{moment.utc(item.admissionDate).local().format(dateFormat + " " + timeFormat)}</b>
                                                    </CCol>
                                                </CRow>   
                                                <CRow className="pb-3">
                                                    <CCol xs={12}>
                                                        <CFormLabel>{t('admission.labels.estdischargedate')}:</CFormLabel><b>{item.estDischargeDate != null ? moment.utc(item.estDischargeDate).local().format(dateFormat) : null}</b>
                                                    </CCol>
                                                </CRow>    
                                                <CRow className="pb-3">
                                                    <CCol xs={12}>
                                                        <CFormLabel>{t('admission.labels.respitecareapproxdays')}:</CFormLabel>
                                                        <b>{item.respiteCareApproxDays}</b>                                                    
                                                    </CCol>
                                                </CRow>    
                                                <CRow>
                                                    <CCol xs={4}>
                                                        <CFormCheck
                                                            label={t('admission.labels.isreadmission')}
                                                            checked={item.isReadmission}
                                                            readOnly
                                                        />
                                                    </CCol>
                                                    <CCol className="ps-3" xs={8}>
                                                        <CFormCheck
                                                            label={t('admission.labels.isrespitecaredadmission')}
                                                            checked={item.isRespiteCareAdmission}
                                                            readOnly
                                                        />
                                                    </CCol>
                                                </CRow>  
                                            </CCol>   
                                            <CCol xs={4} className="admission-care-type-preview">
                                                {
                                                    item.careTypeHistories.length > 4 ? 
                                                    <>
                                                        {
                                                            item.careTypeHistories.slice(0, 3).map(cthItem => (
                                                                <div className={`step${cthItem.effectiveToDate ? "" : " completed"}`} key={cthItem.id}>
                                                                    <div className="v-stepper">
                                                                        <div className="circle"></div>
                                                                    </div>
                                                                    <div style={{ marginLeft: "8px" }}>
                                                                        <span className="fw-bold" style={{ fontSize: "12px" }}>
                                                                            {careTypeRefIdToLabelHashmap[cthItem.careTypeRefId]}
                                                                        </span>
                                                                        &nbsp;
                                                                        <span style={{ fontSize: "12px", color: "#475467" }}>
                                                                            ({moment(cthItem.effectiveFromDate).format("MM/DD/YYYY")} - {cthItem.effectiveToDate ? moment(cthItem.effectiveToDate).format("MM/DD/YYYY") : t("caretype.labels.present")})
                                                                        </span>
                                                                    </div>                                        
                                                                </div>
                                                            ))
                                                        }
                                                        <div className="step" key="preview-more-stepper">
                                                            <div className="v-stepper">
                                                                <div className="circle"></div>
                                                            </div>
                                                            <div style={{ marginLeft: "8px" }}>
                                                                <span className="fw-bold" style={{ fontSize: "12px" }}>
                                                                    +{item.careTypeHistories.length - 3} more
                                                                </span>
                                                                &nbsp;
                                                                <img src={chevron}/>
                                                            </div>                                        
                                                        </div>
                                                    </> :
                                                    item.careTypeHistories.slice(0, Math.min(4, item.careTypeHistories.length)).map(cthItem => (
                                                        <div className={`step${cthItem.effectiveToDate ? "" : " completed"}`} key={cthItem.id}>
                                                            <div className="v-stepper">
                                                                <div className="circle"></div>
                                                            </div>
                                                            <div style={{ marginLeft: "8px" }}>
                                                                <span className="fw-bold" style={{ fontSize: "12px" }}>
                                                                    {careTypeRefIdToLabelHashmap[cthItem.careTypeRefId]}
                                                                </span>
                                                                &nbsp;
                                                                <span style={{ fontSize: "12px", color: "#475467" }}>
                                                                    ({moment(cthItem.effectiveFromDate).format("MM/DD/YYYY")} - {cthItem.effectiveToDate ? moment(cthItem.effectiveToDate).format("MM/DD/YYYY") : t("caretype.labels.present")})
                                                                </span>
                                                            </div>                                        
                                                        </div>
                                                    ))
                                                }
                                            </CCol>
                                            <CCol xs={2} style={{ paddingLeft: "6px", paddingRight: "6px" }}>
                                                <CRow>
                                                    <CCol xs={12}>
                                                        {(canEdit && orgId) && <div className="float-right ms-2"><EditAdmission admission={item} fetchData={FetchAdmissions} orgId={orgId} typeOfDisplay={"Button"} notDischarged={item.dischargeDate === null} /></div>}
                                                        {canDischarge && !item.dischargeDate && <div className="float-right"><CreateDischarge latestCareType={item.careTypeHistories.length > 0 ? item.careTypeHistories[0] : undefined} admission={item} user={user} callBack={() => FetchAdmissions()} /></div>}
                                                    </CCol>
                                                </CRow>
                                            </CCol>
                                        </CRow>    
                                        {
                                            item.dischargeDate &&
                                            <>
                                               <CRow className="grid-header-line pt-4 pb-4">
                                                    <CCol md="12">
                                                        <ul className="nav nav-underline" role="navigation"></ul>
                                                    </CCol>
                                                </CRow>
                                                <CRow className="pb-3">
                                                    <CCol md={3}>
                                                        <CFormLabel>{t('admission.labels.dischargedate')}:</CFormLabel><b>{moment.utc(item.dischargeDate).local().format(`${dateFormat} ${timeFormat}`)}</b>
                                                    </CCol>
                                                    <CCol md={3} className="line-clamp one">
                                                        <CFormLabel>{t('admission.labels.dischargeActionCode')}:</CFormLabel><b>{item.dischargeActionCode}</b>
                                                    </CCol>
                                                    <CCol md={6} style={{ paddingLeft: "20px" }}>
                                                        <CFormLabel>{t('admission.labels.dischargeTo')}:</CFormLabel><b>{item.dischargeToLocationType} {item.dischargeToLocationName}</b>
                                                    </CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol md={3}>
                                                        <CFormLabel>{t('admission.labels.significantconditions')}:</CFormLabel><b>{item.significantConditions}</b>
                                                    </CCol>
                                                    {
                                                        item.dod &&
                                                        <CCol md={3}>
                                                            <CFormLabel>{t('admission.labels.deathdate')}:</CFormLabel><b>{moment.utc(item.dod).local().format(dateFormat)}</b>
                                                        </CCol>
                                                    }
                                                </CRow>
                                            </>
                                        }                            
                                    </CCardBody>
                                </CCard>
                            )) : 
                            null 
                        }   
                    </CCol>             
                </CRow>
            </Suspense>       
        </>
    );
}

export default memo(AdmissionManager);