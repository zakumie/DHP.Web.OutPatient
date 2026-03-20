import { cilArrowBottom, cilArrowTop } from "@coreui/icons";
import { CCard, CCardHeader, CCardBody, CRow, CCol, CProgress } from "@coreui/react-pro";
import { t } from "i18next";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PatientListFilter } from "../../constants/enums";
import { RedirectToPatientList } from "../../helpers/MenuHelper";
import {
  SVN_FILTER_OPTION,
  SVN_SELECTED_FACILITY,
  SVN_SELECTED_CARE_TYPES,
  ALL_OPTION,
  CARE_TYPE_KEYS,
  SVN_PATIENT_LIST_RELOAD_FLAG
} from "../../helpers/PatientListHelper";
import { useMultiState } from "../../hooks/useMultiState";
import AdmissionService, { AdmissionCensusSummary } from "../../services/AdmissionService";
import SentimentVeryDissatisfiedOutlinedIcon from '@mui/icons-material/SentimentVeryDissatisfiedOutlined';
import SentimentDissatisfiedOutlinedIcon from '@mui/icons-material/SentimentDissatisfiedOutlined';
import SentimentSatisfiedAltOutlinedIcon from '@mui/icons-material/SentimentSatisfiedAltOutlined';
import CIcon from "@coreui/icons-react";
import { CustomCard, MainCard, CustomFlexCard } from "./WidgetStyledComponents";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { HasUserPermission } from "../../helpers/GlobalHelper";
import configData from "../../config.json";
import { LogScreen } from "services/AuditLogService";
import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import OrganizationService from "services/OrganizationService";
import { useService } from "contexts/ServicesContext";
import DashboardTile from "./CensusTile";
import { OrganizationReference, } from "services/ReferenceService";
import { writeAuditLog } from "helpers/LogHelper";
import { setHasHGAccess } from "actions/authActions";
import { userSelector } from "selectors/rootSelectors";

export default function FacilityDashboard() {
  const globalInfo = useGlobalContext();
  const currentUser = useSelector(userSelector);
  const dispatch = useDispatch();
  const defaultOrgId = currentUser && currentUser.organizationpairs && currentUser.organizationpairs.length >= 1 ? currentUser.organizationpairs[0].key : ""
  const initialState = {
    facilityCensus: undefined as AdmissionCensusSummary | undefined,
    selectedFacilityOption: sessionStorage.getItem("sorgid") ?? defaultOrgId,
    employedAtTaxonomyCodeValues: new Set<string>(),
    practiceTypes: [] as OrganizationReference[],
  }
  const admissionService = new AdmissionService();
  const organizationService = useService(OrganizationService);

  const { componentState, handleIndividualChange, handleMultipleChange, } = useMultiState(initialState);
  const hasCcmFilter = useMemo(() => HasUserPermission(configData.PERMISSIONS.CCM_FILTER, globalInfo?.Permissions), []);
  const hasConsultCardiologyFilter = useMemo(() => HasUserPermission(configData.PERMISSIONS.CONSULTS_CARDIOLOGY_FILTER, globalInfo?.Permissions), []);
  const hasConsultNephrologyFilter = useMemo(() => HasUserPermission(configData.PERMISSIONS.CONSULTS_NEPHROLOGY_FILTER, globalInfo?.Permissions), []);
  const hasConsultWoundCareFilter = useCheckUserPermission("WOUND_CARE_NOTE");
  const hasConsultPsychCareFilter = useCheckUserPermission("PSYCH_NOTES");
  const hasPatientManagerWidget = useCheckUserPermission("ENABLE_PATIENT_MANAGER_WIDGET");
  const hasAppointmentManagerWidget = useCheckUserPermission("ENABLE_APPOINTMENTS_WIDGET");

  useEffect(() => {
    window.addEventListener('storage', handleStorageOrgId)
    return () => {
      window.removeEventListener('storage', handleStorageOrgId)
    }
    // eslint-disable-next-line
  }, [])

  const handleStorageOrgId = () => {
    const orgId = sessionStorage.getItem("sorgid")
    if (orgId) {
      handleIndividualChange(orgId, "selectedFacilityOption");
    }
  }

  useEffect(() => {
    if (componentState.selectedFacilityOption !== "") {
      fetchFacilityCensus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [componentState.selectedFacilityOption])

  const fetchFacilityCensus = async () => {
    let census = await admissionService.GetFacilityCensus(componentState.selectedFacilityOption);
    handleIndividualChange(census, "facilityCensus");
  }

  const setFiltersAndRedirectToPatientList = (option: PatientListFilter | string, caretype: 'LTC' | 'SNF' | 'ALF' | 'OUTPATIENT' | 'ILF/Home' | 'LTAC' | 'ICF' | 'GroupHome' | 'PRTC' | null = null) => {
    if (caretype === null) {
      sessionStorage.setItem(SVN_SELECTED_CARE_TYPES, [ALL_OPTION, ...CARE_TYPE_KEYS].join(","));
    }
    else {
      sessionStorage.setItem(SVN_SELECTED_CARE_TYPES, caretype);
    }

    sessionStorage.setItem(SVN_FILTER_OPTION, option.toString());
    sessionStorage.removeItem(SVN_SELECTED_FACILITY);
    sessionStorage.setItem(SVN_PATIENT_LIST_RELOAD_FLAG, "true");
    RedirectToPatientList(currentUser!.claims, globalInfo);
  }

  const calculatePercentage = (value: number) => {
    if (componentState.facilityCensus) {
      if (value === 0) {
        return 0;
      }
      else {
        return Number(((value * 100) / componentState.facilityCensus.entirefacilitycensuspatientstotal).toFixed(2));
      }
    }
    return undefined
  }

  const censusAndStratifications = [
    { title: t("home.cards.critical"), icon: <SentimentVeryDissatisfiedOutlinedIcon color="error" />, value: componentState.facilityCensus?.critialtotal, bgColor: '#f9d2ce', color: "#dc3e3e", class: "danger-gradient", type: PatientListFilter.Critical, variation: componentState.facilityCensus?.critialvariation },
    { title: t("home.cards.urgent"), icon: <SentimentDissatisfiedOutlinedIcon color="warning" />, value: componentState.facilityCensus?.urgenttotal, bgColor: '#f2c972', color: "#a73611", class: "warning-gradient", type: PatientListFilter.Urgent, variation: componentState.facilityCensus?.urgentvariation },
    { title: t("home.cards.stable"), icon: <SentimentSatisfiedAltOutlinedIcon color="success" />, value: componentState.facilityCensus?.stabletotal, bgColor: '#caf2db', color: "green", class: "success-gradient", type: PatientListFilter.Stable, variation: componentState.facilityCensus?.stablevariation },
  ]

  const getIndicatorValue = (functionId: string, type: 'Total' | 'Variation' = 'Total'): number => {
    const item = componentState.facilityCensus?.qualityindicators?.filter(p => p.functionId === functionId);
    if (item && item.length === 1) {
      if (type === 'Total')
        return item[0].total;
      else
        return item[0].variation;

    }
    return 0;
  }

  const qualityIndicators = [
    { title: t("home.cards.readmissions"), value: getIndicatorValue(PatientListFilter.Readmissions), functionId: PatientListFilter.Readmissions, dataTestId: 'readmissions-qi' },
    { title: t("home.cards.abnormallabs"), value: getIndicatorValue(PatientListFilter.AbnormalLabs), functionId: PatientListFilter.AbnormalLabs, dataTestId: 'abnormal-labs-qi' },
    { title: t("home.cards.antibioticusage"), value: getIndicatorValue(PatientListFilter.AntibioticUsage), functionId: PatientListFilter.AntibioticUsage, dataTestId: 'antibiotic-usage-qi' },
    { title: t("home.cards.psychotropicprescription"), value: getIndicatorValue(PatientListFilter.PsychotropicPrescription), functionId: PatientListFilter.PsychotropicPrescription, dataTestId: 'psychotropic-prescription-qi' },
    { title: t("home.cards.weightgain"), value: getIndicatorValue(PatientListFilter.WeightGain), functionId: PatientListFilter.WeightGain, dataTestId: 'weight-gain-qi' },
    { title: t("home.cards.opioidprescription"), value: getIndicatorValue(PatientListFilter.OpioidPrescription), functionId: PatientListFilter.OpioidPrescription, dataTestId: 'opioid-prescription-qi' },
    { title: t("home.cards.anticoagulants"), value: getIndicatorValue(PatientListFilter.Anticoagulants), functionId: PatientListFilter.Anticoagulants, dataTestId: 'anticoagulants-qi' }
  ]

  const Variation = (props: { value?: number, white?: boolean }) => {
    if (!props.value || props.value === 0) return <></>
    return <span className="fw-normal" style={{ verticalAlign: 'top', color: (props.white === true ? 'white !important' : 'inherit') }}>
      (<CIcon style={{ color: (props.value < 0) ? 'red' : (props.white ? '#00e400' : 'green') }} icon={(props.value < 0) ? cilArrowBottom : cilArrowTop} />{(props.value < 0) ? '' : '+'}{props.value} {t(`home.patient${(Math.abs(props.value) === 1) ? '' : 's'}`)})
    </span>
  }

  useEffect(() => {
    const writeLog = async () => {
      const orgId = sessionStorage.getItem("sorgid");
      if (!orgId) return;
      await writeAuditLog({
        userId: currentUser.userid,
        userEmail: currentUser.email,
        facilityId: orgId,
        screen: LogScreen.Dashboard
      });
    };
    writeLog();
  }, [componentState.selectedFacilityOption]);

  useEffect(() => {
    const getTaxonomyCodes = async () => {
      const [organization, practiceTypesRaw] = await Promise.all([
        organizationService.GetPhysicianGroupById(currentUser.orgid),
        organizationService.GetOrganizationsPracticeTypesByOrganization(currentUser.orgid, false)
      ]);
      const practiceTypes = practiceTypesRaw ?? [];

      if(organization.isHealthGorilla === 1) dispatch(setHasHGAccess(true));

      let update;
      if (organization.taxonomyCodeValues) {
        update = {
          practiceTypes,
          employedAtTaxonomyCodeValues: new Set(organization.taxonomyCodeValues),
        }
      } else {
        update = {
          practiceTypes,
        }
      }

      handleMultipleChange(update);
    }
    getTaxonomyCodes()
  }, [currentUser])

  return (<>
    <CRow>
      <CCol xl={12} xxl={6}>
        <CRow>
          <CCol sm={12}>
            <CCard className="mb-2 border" >
              <CCardHeader className='fs-5 fw-semibold' style={{ textAlign: 'center' }}>{t("home.cencusandstratification")}</CCardHeader>
              <CCardBody style={{ padding: 10, paddingBottom: 0 }}>
                <CRow>
                  <CCol xs={12} md={7}>
                    <CRow>
                      <CCol xs={12}>
                        <MainCard onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization)} style={{ color: 'white', height: '100px' }} className={'mb-2 clickable'}>
                          <div className="fs-6 fw-semibold" data-test-id="my-organization-card">{t("home.cards.myorganization")}</div>
                          <div className="fs-1 fw-semibold">{componentState.facilityCensus?.entirefacilitycensuspatientstotal}</div>
                          <Variation white value={componentState.facilityCensus?.entirefacilitycensuspatientsvariation} />
                        </MainCard>
                      </CCol>
                      <CCol xs={4}>
                        <CustomFlexCard className="mb-2 clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'LTC')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.ltcpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.ltcpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.ltcpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4}>
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'SNF')} style={{ height: '100px' }} >
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.snfpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.snfpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.snfpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4}>
                        <CustomFlexCard className="mb-2 clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'ALF')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.alfpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.alfpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.alfpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4}>
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'ILF/Home')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.ilfpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.ilfpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.ilfpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4}>
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'LTAC')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.ltacpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.ltacpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.ltacpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4}>
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'OUTPATIENT')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.outpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.outpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.outpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4} className="my-2">
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'ICF')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.icfpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.icfpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.icfpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4} className="my-2">
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'GroupHome')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.grouphomepatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.grouphomepatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.grouphomepatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      <CCol xs={4} className="my-2">
                        <CustomFlexCard className="clickable" onClick={() => setFiltersAndRedirectToPatientList(PatientListFilter.MyOrganization, 'PRTC')} style={{ height: '100px' }}>
                          <div className="fs-6 fw-normal" style={{ textTransform: 'initial' }} >{t("home.cards.prtcpatients")}</div>
                          <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.prtcpatientstotal}</div>
                          <Variation value={componentState.facilityCensus?.prtcpatientsvariation} />
                        </CustomFlexCard>
                      </CCol>
                      {
                        hasCcmFilter && 
                        <CCol xs={4} className="my-2">
                          <CustomFlexCard className="clickable" onClick={() => hasCcmFilter ? setFiltersAndRedirectToPatientList(PatientListFilter.CCM) : {}} style={{ height: '100px' }}>
                            <div className="fs-6 fw-normal" style={{ textTransform: 'initial', textAlign: "center" }} >{t("home.cards.ccmpatients")}</div>
                            <>
                              <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.ccminsuranceverifiedpatientstotal}</div>
                              <Variation value={componentState.facilityCensus?.ccminsuranceverifiedpatientsvariation} />
                            </>
                          </CustomFlexCard>
                        </CCol>
                      }
                      {
                        componentState.employedAtTaxonomyCodeValues.has(configData.TAXONOMY_CODES.CARDIOLOGY) && hasConsultCardiologyFilter &&
                        <CCol xs={4} className="my-2">
                          <CustomFlexCard className="clickable" onClick={() => hasConsultCardiologyFilter ? setFiltersAndRedirectToPatientList(PatientListFilter.CardiologyConsult) : {}} style={{ height: '100px' }}>
                            <div className="fs-6 fw-normal" style={{ textTransform: 'initial', textAlign: "center" }} >{t("home.cards.consultcardiology")}</div>
                            <>
                              <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.consultcardiologytotal}</div>
                              <Variation value={componentState.facilityCensus?.consultcardiologyvariation} />
                            </>
                          </CustomFlexCard>
                        </CCol>
                      }
                      {
                        componentState.employedAtTaxonomyCodeValues.has(configData.TAXONOMY_CODES.NEPHROLOGY) && hasConsultNephrologyFilter &&
                        <CCol xs={4} className="my-2">
                          <CustomFlexCard className="clickable" onClick={() => hasConsultNephrologyFilter ? setFiltersAndRedirectToPatientList(PatientListFilter.NephrologyConsult) : {}} style={{ height: '100px' }}>
                            <div className="fs-6 fw-normal" style={{ textTransform: 'initial', textAlign: "center" }} >{t("home.cards.consultnephrology")}</div>
                            <>
                              <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.consultnephrologytotal}</div>
                              <Variation value={componentState.facilityCensus?.consultnephrologyvariation} />
                            </>
                          </CustomFlexCard>
                        </CCol>
                      }
                      {
                        componentState.employedAtTaxonomyCodeValues.has(configData.TAXONOMY_CODES.WOUND_CARE) && hasConsultWoundCareFilter &&
                        <CCol xs={4} className="my-2">
                          <CustomFlexCard className="clickable" onClick={() => hasConsultWoundCareFilter ? setFiltersAndRedirectToPatientList(PatientListFilter.WoundCareConsult) : {}} style={{ height: '100px' }}>
                            <div className="fs-6 fw-normal" style={{ textTransform: 'initial', textAlign: "center" }} >{t("home.cards.consultwoundcare")}</div>
                            <>
                              <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.consultwoundcaretotal}</div>
                              <Variation value={componentState.facilityCensus?.consultwoundcarevariation} />
                            </>
                          </CustomFlexCard>
                        </CCol>
                      }
                      {
                        componentState.employedAtTaxonomyCodeValues.has(configData.TAXONOMY_CODES.PSYCH) && hasConsultPsychCareFilter &&
                        <CCol xs={4} className="my-2">
                          <CustomFlexCard className="clickable" onClick={() => hasConsultPsychCareFilter ? setFiltersAndRedirectToPatientList(PatientListFilter.PsychConsult) : {}} style={{ height: '100px' }}>
                            <div className="fs-6 fw-normal" style={{ textTransform: 'initial', textAlign: "center" }} >{t("home.cards.consultpsych")}</div>
                            <>
                              <div className="fs-3 fw-semibold mt-2">{componentState.facilityCensus?.consultpsychtotal}</div>
                              <Variation value={componentState.facilityCensus?.consultpsychvariation} />
                            </>
                          </CustomFlexCard>
                        </CCol>
                      }
                      {componentState.practiceTypes.map((practiceType) => {
                        // map facilityCensus property to the practycetypes
                        const facilityCount = (componentState.facilityCensus?.consultpracticetypetotal[practiceType.refid] ?? 0);

                        return (
                          <DashboardTile
                            key={practiceType.refid}
                            header={practiceType.refvalue}
                            text={facilityCount}
                            onClick={() => setFiltersAndRedirectToPatientList(`${practiceType.orgid}_${practiceType.refid}`)}
                          >
                            <Variation value={facilityCount} />
                          </DashboardTile>
                          );
                      }
                      )}
                    </CRow>
                  </CCol>
                  <CCol xs={5}>
                    {censusAndStratifications.map((item, index) => (
                      <CustomCard className="progress-group mb-4 clickable" key={index} onClick={() => setFiltersAndRedirectToPatientList(item.type)}>
                        <span style={{ width: "calc(100% - 60px)" }}>
                          <div className="progress-group-header">
                            {item.icon}<span className="fw-semibold fs-6 mt-4">&nbsp;{item.title}</span>&nbsp;<Variation value={item.variation} />
                            <span className="ms-auto fw-semibold"><span className="text-medium-emphasis fs-6">{item.value && calculatePercentage(item.value)}%</span></span>
                          </div>
                          <div className="progress-group-bars">
                            <CProgress white color={item.class} value={item.value && calculatePercentage(item.value)} />
                          </div>
                        </span>
                        <span style={{ width: '50px', height: '70px', marginLeft: '10px', backgroundColor: item.bgColor, borderRadius: '5px', padding: '5px', paddingTop: '20px', color: item.color, textAlign: 'center' }} className="fs-3 fw-semibold" >{item.value}</span>
                      </CustomCard>
                    ))}
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CCol>          
        </CRow>
      </CCol>
      <CCol xl={12} xxl={6}>
        <CRow>
          <CCol sm={12} className={'mb-2'}>
            <CCard className={"border"}>
              <CCardHeader data-test-id="quality-indicators-header" className='fs-5 fw-semibold' style={{ textAlign: 'center' }} >{t("home.qualityindicators")}</CCardHeader>
              <CCardBody style={{ padding: 10, paddingBottom: 0 }}>
                <CRow>
                  {qualityIndicators.map((item, index) => (
                    (HasUserPermission(item.functionId, globalInfo?.Permissions))
                      ? <CCol xs={12} key={index}>
                        <CustomCard onClick={() => setFiltersAndRedirectToPatientList(item.functionId)} className={`progress-group clickable`} style={{ paddingTop: '4px', paddingBottom: '4px' }}>
                          <span style={{ width: "calc(100% - 60px)" }}>
                            <div className="progress-group-header">
                              <span data-test-id={item.dataTestId} className="fw-semibold fs-6">{item.title}</span>&nbsp;<Variation value={getIndicatorValue(item.functionId, 'Variation')} />
                              <span className="ms-auto fw-semibold">
                                <span className="text-medium-emphasis fs-6">{item.value && calculatePercentage(item.value)}%</span>
                              </span>
                            </div>
                            <div className="progress-group-bars">
                              <CProgress thin color={item.value ? 'danger-gradient' : undefined} value={item.value && calculatePercentage(item.value)} className="mt-2" />
                            </div>
                          </span>
                          <span style={{ width: '45px', paddingTop: '8px', height: '45px', marginLeft: '10px', backgroundColor: item.value ? '#f9d2ce' : '#dadde2', borderRadius: '5px', padding: '5px', color: item.value ? '#dc3e3e' : '#979a9e', textAlign: 'center' }} className="fs-4 fw-semibold" >
                            {item.value ?? 0}
                          </span>
                        </CustomCard>
                      </CCol>
                      : null
                  ))}</CRow>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CCol>
    </CRow>
  </>
  )
}