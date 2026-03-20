import { memo, useEffect, useCallback, useMemo, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { t } from "i18next";
import moment from "moment";
import { CCard, CCardBody, CRow, CCol, CTooltip } from "@coreui/react-pro";
import AdmissionService, { Admission, AdmissionFilter } from "../../services/AdmissionService";
import { KeyValuePair } from "../../services/AdministrationService";
import { Reference } from "../../services/ReferenceService";
import PersonService, { PersonModel } from "../../services/PersonService";
import OrganizationService, { Organization } from "services/OrganizationService";
import PatientImage from "../patient/PatientImage";
import { EditAdmission } from "../admission/EditAdmission";
import AdmissionListModal from "../admission/AdmissionListModal";
import { SelectOption } from "components/form/SelectControl";
import { Severity } from "components/notifications/GeneralSnackBar";
import { GreenToolTip } from "components/tooltip/GreenToolTip";
import HealthGorillaCreateButton from "components/healthGorilla/buttons/HealthGorillaCreateButton";
import HealthGorillaImportButton from "components/healthGorilla/buttons/HealthGorillaImportButton";
import { useGlobalContext } from "../../hooks/useCustomContexts";
import { useMultiState } from "../../hooks/useMultiState";
import EditPencil from './../../assets/images/patient-icons/EditPencil.svg'
import Scheduler from 'assets/images/menu-icons/scheduler.svg';
import HistoryIcon from '@mui/icons-material/History';
import InformationExchangeIcon from '../../assets/images/dataSource/InformationExchangeIcon.svg';

import {
  getReferrenceTypeValue,
} from "../../helpers/GlobalHelper";
import { RedirectToPatient } from "../../helpers/MenuHelper";

import { RootState } from "../../reducers";
import configData from "../../config.json";
import "../../scss/organization_select.scss";
import { PatientMobileSignUpModal } from "modules/patients/PatientMobileSignUpModal";
import { refreshPersonDocuments } from "../../reducers/personDocuments/personDocumentActions";
import { HIEDisplayType } from "constants/enums";
import { useUserFormatDateTime } from "modules/format-datetime";
import PatientChatButton from "pages/provider-chat/PatientChatButton";
import PatientCodeStatus from "views/widgets/PatientCodeStatus/PatientCodeStatus";

import PatientTagsModal from "./PatientTagsModal";
import PatientAcoService, { PatientValidAcoModel } from "services/PatientAcoService";
import { PatientTagModel, tagService } from "services/TagService";
import PatientTag from "./PatientTag";
import OverflowToolTip from "components/tooltip/OverflowTooltip";
import { userSelector } from "selectors/rootSelectors";
import { useCheckUserPermissions } from "hooks/useCheckUserPermission";
import ConsentHistoryModal from "./ConsentManagement/ConsentHistoryModal";
import TimeEntryDialog from "views/patient/TimeEntryManagement/TimeEntryDialog";
import { AddDocumentButton } from "../../modules/PersonDocumentsManager/components/AddDocumentButton/AddDocumentButton";
import { TeleHealthIcon } from "../../components/icons/TeleHealthIcon";
import SyncIcon from '@mui/icons-material/Sync';
import { useService } from "contexts/ServicesContext";
import { useAlert } from "hooks/useAlert";
import { DATASOURCE_PCC } from "constants/globalConstants";
import ConsentHistoryModalButton from "./ConsentManagement/ConsentHistoryModal/ConsentHistoryModalButton";
import DataLookup from "modules/dataLookup/DataLookup";
import { getConsentStatusReferences } from "helpers/PatientHelper";
import ReloadButton from "components/cache/ReloadButton";

const hasHGAccessSelector = (state: RootState) => state.auth.hasHealthGorillaAccess;

interface PatientHeaderInterface {
  orgId?: string;
  providedPatientId: string;
  providedPatient: any;
  references: Reference[];
  getPatientDetail: (id: string) => Promise<PersonModel>;
  resetPatientPageData: () => void;
  setAdmission?: (admission: Admission) => void;
  encounterPageHeader?: boolean;
  setOrganization?: (organization: Organization) => void;
}

const Header = ({
  orgId,
  providedPatientId,
  providedPatient,
  references,
  getPatientDetail,
  resetPatientPageData,
  setAdmission,
  encounterPageHeader,
  setOrganization
}: PatientHeaderInterface) => {
  const initialPatientHeaderState = {
    admission: undefined as Admission | undefined,
    isHealthGorillaAdmissionFacility: null as null | number,
    showEditAdmissionModal: false as boolean,
    showAdmissionListModal: false as boolean,
    showTeleHealthAppointmentModal: false as boolean,
    ccmConsentSelectOptions: [] as SelectOption[],
    severity: undefined as number | undefined,
    severityLoaded: false,
    isLoading: false,
    isOpenCreateProviderChat: false,
    patientAcos: [] as PatientValidAcoModel[],
    isEditTagsModel: false,
    patientTags: [] as PatientTagModel[],
    acoHistory: [] as PatientValidAcoModel[],
    minDate: null as Date | null,
    showConsentHistoryModal: false,
    showTimeEntryModal: false,
    isSyncingPatientCodeStatus: false,
    dataIntegrationEnabled: false,
    isDataLookupEnabled: false
  };
  const consentStatusReferences = useRef<Reference[]>([]);
  const { componentState, handleMultipleChange, handleIndividualChange } = useMultiState(initialPatientHeaderState);
  const globalInfo = useGlobalContext();
  const dispatch = useDispatch();
  const user = useSelector(userSelector);
  const hasHealthGorillaAccess = useSelector(hasHGAccessSelector);
  const claims = user?.claims;
  const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
  const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
  // permissions
  const [
      canEditAdmission,
      canCreateAdmission,
      hasTelehealth,
      canFetchHIE,
      canManualFetchHIE,
      canEditPatient,
      hasSyncPatientCodeStatusPermission,
      hasDataLookupPermission
  ] = useCheckUserPermissions([
      "EDIT_ADMISSION",
      "CREATE_ADMISSION",
      "TELEHEALTH",
      "FETCH_HIE",
      "MANUAL_FETCH_HIE",
      "EDIT_PATIENT",
      "SYNC_PATIENT_CODE_STATUS",
      "AI_DATA_LOOKUP"
  ])

  const userCanEdit = useMemo(() => componentState.admission && canEditAdmission, [componentState.admission, canEditAdmission])
  const formatDateTime = useUserFormatDateTime();
  const personService = useService(PersonService);
  const alert = useAlert();

  const canSyncPatientCodeStatus = useMemo(() => hasSyncPatientCodeStatusPermission && providedPatient?.id && providedPatient?.datasource === DATASOURCE_PCC && componentState.dataIntegrationEnabled, [hasSyncPatientCodeStatusPermission, providedPatient, componentState.dataIntegrationEnabled])

  const fetchAdmissions = useCallback(async () => {
    const filter: AdmissionFilter = {
      patientId: providedPatientId,
      orgId: orgId,
      maxReturnedRecords: configData.HEADER_MAX_ADMISSIONS,
    };
    const admissionService = new AdmissionService();
    const admissions = await admissionService.GetAdmissions(filter);
    handleMultipleChange({ admission: admissions && admissions.length > 0 ? admissions[0] : undefined, isLoading: false });
    if (setAdmission) {
      setAdmission(admissions[0]);
    }
  }, [handleMultipleChange, providedPatientId, orgId, setAdmission]);

  useEffect(() => {
    const fetchAdmissionFacility = async (admission: Admission) => {
      const organizationService = new OrganizationService()
      const admissionFacility: Organization = await organizationService.GetOrganizationById(admission.orgId);
      handleMultipleChange({
        isHealthGorillaAdmissionFacility: admissionFacility.isHealthGorilla,
        dataIntegrationEnabled: !!admissionFacility.datasourceenabled,
        isDataLookupEnabled: !!admissionFacility.isDataLookup
      })
      if(setOrganization) {
        setOrganization(admissionFacility);
      }
    }
    if (componentState.admission) {
      fetchAdmissionFacility(componentState.admission)
    }
  }, [componentState.admission, handleMultipleChange, setOrganization]);

  // const fetchStratification = useCallback(async () => {
  //   if(!orgId) return;

  //   const filter: StratificationFilter = {
  //     facilityid: orgId!,
  //     patientid: providedPatientId,
  //     encounterId: null
  //   };
  //   const notificationService = new NotificationService();
  //   const severity = await notificationService.GetSeverity(filter);
  //   handleMultipleChange({
  //     severityLoaded: true,
  //     severity: severity.severity
  //   });
  // }, [handleMultipleChange, providedPatientId, orgId]);

  const openTeleHealthAppointmentModal = () => {
    handleIndividualChange(true, "showTeleHealthAppointmentModal")
  }
  const handleCloseTeleHealthAppointmentModal = () => {
    handleIndividualChange(false, "showTeleHealthAppointmentModal")
  };

  const handleCreateError = (id: string | null): void => {

  };

  useEffect(() => {
    if (orgId) {
      fetchAdmissions();
      // fetchStratification();
    }
  }, [orgId, handleIndividualChange, fetchAdmissions]);

  useEffect(() => {
    const initConsentStatusReferences = async () => {
      consentStatusReferences.current = await getConsentStatusReferences();
    }
    initConsentStatusReferences();
  }, []);

  const onOpenAdmissionHandler = useCallback(() => {
    if (!userCanEdit) return;
    handleIndividualChange(true, "showEditAdmissionModal");
  }, [handleIndividualChange, userCanEdit]);

  const onCloseAdmissionHandler = useCallback(() => {
    handleIndividualChange(false, "showEditAdmissionModal");
  }, [handleIndividualChange]);

  const onOpenAdmissionListHandler = useCallback(() => {
    if (!canEditAdmission && !canCreateAdmission)
      return;
    handleIndividualChange(true, "showAdmissionListModal");
  }, [
    handleIndividualChange,
    canEditAdmission,
    canCreateAdmission,
  ]);

  const onCloseAdmissionListHandler = useCallback(() => {
    handleIndividualChange(false, "showAdmissionListModal");
  }, [handleIndividualChange]);

  const onCloseConsentHistoryHandler = useCallback(() => {
      handleIndividualChange(false, 'showConsentHistoryModal');
    }, [handleIndividualChange]);
    
    const onOpenTimeEntryHandler = useCallback(() => {
      handleIndividualChange(true, 'showTimeEntryModal');
    }, [handleIndividualChange]);
  
  const onCloseTimeEntryHandler = useCallback(() => {
    handleIndividualChange(false, 'showTimeEntryModal');
  }, [handleIndividualChange]);

  const redirectToPatientChart = () => {
    if (!encounterPageHeader) return;
    const orgValuePair: KeyValuePair = {
      key: orgId ?? "",
      value: componentState.admission?.orgName ?? "",
    };
    RedirectToPatient(
      providedPatient?.id,
      orgValuePair,
      providedPatient?.firstname,
      providedPatient?.lastname,
      claims,
      globalInfo,
      "chart",
      "patient/Chart",
      "PatientChart"
    );
  };

  const getAcoOrg = async (patientId: string) => {
  const now = moment().local().startOf('day');
  const patientAcoService = new PatientAcoService();
  const acoHistory = await patientAcoService.getPatientAcoHistory(patientId, user.orgid);

  if (acoHistory && acoHistory.length > 0) {
    const activeAcos = acoHistory.filter(aco =>
      (!aco.effectiveDate || moment(aco.effectiveDate).isSameOrBefore(now)) &&
      (!aco.endDate || moment(aco.endDate).isSameOrAfter(now))
    );

    const groupedByType = activeAcos.reduce<Record<string, PatientValidAcoModel[]>>((acc, item) => {
      const type = item.acoType!;
      if (!acc[type]) acc[type] = [];
      acc[type].push(item);
      return acc;
    }, {});

    const selectedAcos = Object.values(groupedByType).map(group =>
      group.find(x => x.endDate === null) ?? group[0]
    );

    handleMultipleChange({
      patientAcos: selectedAcos,
      acoHistory: acoHistory,
    });
  }
    else  handleMultipleChange({
      patientAcos: [],
      acoHistory: [],
    });
};

  const getPatientTags = async (patientId: string) => {
    const patientTags = await tagService.getPatientTag(patientId);
    handleMultipleChange({
      patientTags: patientTags,
    })
  };

  useEffect(() => {
    if (providedPatientId) {
      getAcoOrg(providedPatientId);
      getPatientTags(providedPatientId);
    }
  }, [providedPatientId]);

  const showPatientTagModal = () => {
    handleIndividualChange(true, 'isEditTagsModel');
  };

  const handleDocumentSave = () => {
    dispatch(refreshPersonDocuments(providedPatientId) as any);
  };

  const onSyncPatientCodeStatus = async () => {
    if (orgId) {
      handleIndividualChange(true, "isSyncingPatientCodeStatus")
      const codeStatusResult = await personService.syncPatientCodeStatus(providedPatientId, orgId)
      if (codeStatusResult) {
        alert(Severity.Success, "Request to sync code status successful.");
      } else {
        alert(Severity.Error, "There was an error while requesting to sync code status.")
      }
      handleIndividualChange(false, "isSyncingPatientCodeStatus")
    }
  }

  return (
    <>
      <CRow>
          <CCol
            md={12}
            style={{
              paddingBottom: "0.5rem",
              width: `100%`,
            }}
          >
            <CCard
              style={{
                boxShadow: "none",
                borderRadius: 0,
                margin: 0,
                padding: 0,
              }}
            >
            <CCardBody style={{ padding: "0px 12px" }}>
              <ReloadButton
                className="reload-button-patient"
              />
              <div className="row-container" style={{ minHeight: '74px' }}>
                <div className="header-section-container">
                  <div className="no-wrap-row" style={{ display: 'flex', alignContent: 'center', justifyContent: 'space-between'}}>
                    <div style={{ display: 'flex', width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <PatientImage patientId={providedPatientId ?? ""} style={{ height: '74px', width: '74px' }}/>
                      </div>
                      <div style={{ padding: '0px 8px 0px 16px', flex: 1, minWidth: 0 }}>
                        <div className="header-row no-wrap-row" style={{ justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4}}>
                            <span
                              style={{
                                fontSize: "14px",
                                color: "#000000",
                                fontWeight: "bold",
                                whiteSpace: 'normal',
                              }}
                            >
                              <GreenToolTip
                                title={`MRN: ${providedPatient?.patientmrn}`}
                                placement="bottom"
                                arrow
                              >
                                <div style={{ width: "fit-content" }} data-test-id="patient-chart-patient-name-header">
                                  {providedPatient?.prefixrefid === null ? null : `${getReferrenceTypeValue(references, providedPatient?.prefixrefid)} `}
                                  {providedPatient?.lastname?.toUpperCase()}{", "}
                                  {providedPatient?.firstname?.toUpperCase()}{" "}
                                  {providedPatient?.middlename?.toUpperCase()}{" "}
                                  {getReferrenceTypeValue(references, providedPatient?.suffixrefid)}
                                </div>
                              </GreenToolTip>
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <PatientChatButton providedPatient={providedPatient} admission={componentState.admission}></PatientChatButton>
                            {hasTelehealth && <TeleHealthIcon variant="header-standard" className="resize-menu-icon" onClick={openTeleHealthAppointmentModal} />}
                            {
                              orgId &&
                              <PatientMobileSignUpModal
                                patientDataSource={providedPatient?.datasource ?? ""}
                                patientId={providedPatientId}
                                facilityId={orgId}
                              />
                            }
                          </div>
                        </div>
                        <PatientTag
                          patient={providedPatient}
                          admission={componentState.admission}
                          patientAcos={componentState.patientAcos}
                          patientTags={componentState.patientTags}
                          showPatientTagModal={showPatientTagModal}
                          tagHyperLinkDataTestId="patient-chart-header-tag-hyper-link"
                          orgId={orgId}
                          consentStatusReferences={consentStatusReferences.current}
                        />
                        <div className="d-flex">
                          {providedPatient?.id && <PatientCodeStatus patientId={providedPatient.id} />}
                          {
                            canSyncPatientCodeStatus && 
                            <div className="ms-1" style={{ cursor: "pointer" }} onClick={componentState.isSyncingPatientCodeStatus ? undefined : onSyncPatientCodeStatus}>
                              <CTooltip content="Sync Code Status">
                                <SyncIcon/>
                              </CTooltip>
                            </div>
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="header-section-container">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label style={{ fontWeight: "bold", fontSize: '14px', color: "#000000", marginBottom: "0.5rem" }}>
                      {t("patient.header.patientDetails")}
                    </label>
                    <div style={{ display: 'flex', gap: 8 }} data-test-id="patient-header-add-document-button">
                      <div 
                        style={{ 
                            cursor: "pointer", 
                            height: '18px', 
                            width: '18px', 
                            display: 'flex', 
                            justifyContent: 'center',
                        }} 
                        onClick={onOpenTimeEntryHandler}>
                            <CTooltip
                                content={t('patient.detail.timeentries.timespentmanagementbutton')}
                            >
                                <img 
                                    src={Scheduler} 
                                    style={{ 
                                        filter: 'invert(50%) sepia(3%) saturate(3165%) hue-rotate(183deg) brightness(93%) contrast(90%)' 
                                        }}
                                    />
                            </CTooltip>
                      </div>

                      {canEditPatient && (
                          <AddDocumentButton
                              patientId={providedPatientId}
                              onSave={handleDocumentSave}
                              variant="icon"
                              iconVariant="header"
                          />
                      )}
                      {encounterPageHeader && (
                          <div style={{ cursor: "pointer", height: '18px', width: '18px', display: 'flex', justifyContent: 'center'}} onClick={redirectToPatientChart}>
                            <img src={EditPencil} style={{ filter: 'invert(50%) sepia(3%) saturate(3165%) hue-rotate(183deg) brightness(93%) contrast(90%)' }}/>
                          </div>
                      )}
                      
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div className="header-col">
                      <div className="header-row">
                        <div className="patient-header-field">
                          {t("patient.detail.dateOfBirth")}:
                        </div>
                        <div className="patient-header-field-details">
                          <b>{moment(providedPatient?.dob).format(dateFormat)}</b>
                        </div>
                      </div>
                      {providedPatient && !encounterPageHeader && (
                        <div className="header-row">
                          <div style={{ fontSize: "0.75rem", paddingLeft: "0px" }}>
                            {
                              orgId ?
                                <ConsentHistoryModalButton
                                    onClose={onCloseConsentHistoryHandler}
                                    patientId={providedPatientId}
                                    patientFirstName={providedPatient?.firstname ?? ""}
                                    patientLastName={providedPatient?.lastname ?? ""}
                                    providerId={user.userid}
                                    facilityId={orgId}
                                /> :
                                <div className="fw-bold text-start pe-0">
                                    {t('patient.detail.consents.consentbutton')}
                                </div>
                            }
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="header-col">
                      <div className="header-row">
                        <div className="patient-header-field">
                          {t("patient.detail.age")}:
                        </div>
                        <div className="patient-header-field-details">
                          <b>{moment().diff(providedPatient?.dob, "years")}</b>
                        </div>
                      </div>
                      <div className="header-row">
                        <div className="patient-header-field">
                          {t("patient.detail.adminsitrativeGender").slice(-6)}:
                        </div>
                        <div className="patient-header-field-details">
                          <b>{getReferrenceTypeValue(references, providedPatient?.admingenderrefid)}</b>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="header-section-container">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label style={{ fontWeight: "bold", fontSize: '14px', color: "#000000", marginBottom: "0.5rem" }}>
                      {t("patient.header.admission")}
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      { (userCanEdit || canCreateAdmission) && (
                        <div style={{ cursor: "pointer", display: 'flex', justifyContent: 'center'}} data-test-id="patient-header-new-admission-icon" onClick={onOpenAdmissionListHandler}>
                          <HistoryIcon style={{ height: '16px', width: '16px', filter: 'invert(50%) sepia(3%) saturate(3165%) hue-rotate(183deg) brightness(93%) contrast(90%)' }}/>
                        </div>
                      )}
                      { (userCanEdit && componentState.admission && componentState.admission.careType) && (
                        <div style={{ cursor: "pointer", height: '16px', width: '16px', display: 'flex', justifyContent: 'center'}} data-test-id="patient-header-edit-admission-icon" onClick={onOpenAdmissionHandler}>
                          <img src={EditPencil} style={{ filter: 'invert(50%) sepia(3%) saturate(3165%) hue-rotate(183deg) brightness(93%) contrast(90%)' }}/>
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12}}>
                    <div className="header-col" style={{ flex: 1, maxWidth: 'max-content' }}>
                      <div className="header-row">
                        <div className="patient-header-field">
                          {t("admission.labels.facility")}:
                        </div>
                        <div className="patient-header-field-details">
                          <OverflowToolTip
                            title={componentState.admission?.orgName || ""}
                            placement="top"
                            arrow
                          >
                            <b className='text-truncate'>{componentState.admission && componentState.admission.orgName}</b>
                          </OverflowToolTip>
                        </div>
                      </div>
                      <div className="header-row">
                        <div className="text-start pe-0 patient-header-field">
                          {t("admission.labels.admissiondatetime")}:
                        </div>
                        <div className="patient-header-field-details">
                          <OverflowToolTip
                            title={componentState.admission?.admissionDate ? moment.utc(componentState.admission.admissionDate).local().format(`${dateFormat} ${timeFormat}`) : ""}
                            placement="top"
                            arrow
                          >
                            <b className='text-truncate'>
                              {componentState.admission &&
                              componentState.admission.admissionDate ? moment.utc(componentState.admission.admissionDate).local().format(`${dateFormat} ${timeFormat}`): ""}
                            </b>
                          </OverflowToolTip>
                        </div>
                      </div>
                    </div>
                    <div className="header-col">
                      <div className="header-row">
                        <div className="patient-header-field">
                          {t("admission.labels.patientLocation")}:
                        </div>
                        <div className="patient-header-field-details">
                          <OverflowToolTip
                            title={componentState.admission?.location || ""}
                            placement="top"
                            arrow
                          >
                            <b className='text-truncate'>
                              {componentState.admission && componentState.admission.location ? componentState.admission.location : ""}
                            </b>
                          </OverflowToolTip>
                        </div>
                      </div>
                      <div className="header-row">
                        <div className="patient-header-field">
                          {t("patient.detail.primaryPhysician")}:
                        </div>
                        <div className="patient-header-field-details">
                          {Boolean(providedPatient?.pcpname && providedPatient?.pcpname.length) ? (
                              <OverflowToolTip
                                title={providedPatient?.pcpname || ""}
                                placement="top"
                                arrow
                              >
                                <b className='text-truncate'>{providedPatient?.pcpname}</b>
                              </OverflowToolTip>
                            ) : (<b>-</b>)
                          }
                        </div>
                      </div>
                    </div>
                    <div className="header-col">
                      <div className="header-row">
                        <span className="patient-header-field" style={{ whiteSpace: "nowrap" }}>
                          {t("patient.admissioncard.caretype")}:
                        </span>
                        <div className="patient-header-field-details">
                          <OverflowToolTip
                            title={componentState.admission?.careType || ""}
                            placement="top"
                            arrow
                          >
                            <b className='text-truncate'>{componentState.admission && componentState.admission.careType ? componentState.admission.careType : ""}</b>
                          </OverflowToolTip>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {hasHealthGorillaAccess && providedPatientId && providedPatient ? (
                  <div className="header-section-container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: "0.5rem"  }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <img
                            className='hg-icon me-1'
                            src={InformationExchangeIcon}
                            alt="healthGorilla-exchange"
                        />
                        <label style={{ fontWeight: "bold", fontSize: '14px', color: "#000000", whiteSpace: "normal"}}>
                          {t("healthgorilla.titles.datatitle")}
                        </label>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {Boolean(canFetchHIE || (componentState.isHealthGorillaAdmissionFacility === 2 && canManualFetchHIE)) && (
                          <HealthGorillaCreateButton
                            patientId={providedPatientId}
                            getPatientDetail={getPatientDetail}
                            typeOfDisplay={HIEDisplayType.Image}
                            dataTestId="patient-header-health-gorilla-create-button"
                          />
                        )}
                        {canFetchHIE && (
                          <HealthGorillaImportButton
                            disabled={!providedPatient.healthGorillaId || !providedPatient.healthGorillaLastUpdatedDate}
                            healthGorillaId={providedPatient.healthGorillaId}
                            patientId={providedPatientId}
                            getPatientDetail={getPatientDetail}
                            resetPatientPageData={resetPatientPageData}
                            typeOfDisplay={HIEDisplayType.Image}
                            dataTestId="patient-header-health-gorilla-import-button"
                          />
                        )}
                      </div>
                    </div>
                    {Boolean(providedPatient.healthGorillaId) && (
                      <div style={{ display: 'flex', gap: 12}}>
                          <div className="header-row">
                            <div className="patient-header-field">
                              {t("healthgorilla.texts.lastretrieved")}:
                            </div>
                            <div className="patient-header-field-details">
                              <b>
                                {
                                  providedPatient.healthGorillaLastUpdatedDate
                                    ? `${formatDateTime(providedPatient.healthGorillaLastUpdatedDate, { join: ' - '})}`
                                    : `${t('healthgorilla.texts.inprogress')}`
                                }
                              </b>
                            </div>
                        </div>
                      </div>
                    )}
                    {componentState.isDataLookupEnabled && hasDataLookupPermission && Boolean(orgId && providedPatientId) ? (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', flex: '1 1 auto' }}>
                        <DataLookup patientId={providedPatientId} orgId={orgId!} resetPatientPageData={resetPatientPageData} />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
      {
        userCanEdit && componentState.showEditAdmissionModal &&
        <EditAdmission
          admission={componentState.admission!}
          fetchData={fetchAdmissions}
          orgId={orgId}
          typeOfDisplay={""}
          showModalOnLoad={componentState.showEditAdmissionModal}
          handleShowOnLoad={onCloseAdmissionHandler}
        />
      }
      {
        (userCanEdit || canCreateAdmission) && componentState.showAdmissionListModal &&
        <AdmissionListModal
          patient={providedPatient}
          fetchData={fetchAdmissions}
          showModal={componentState.showAdmissionListModal}
          patientId={providedPatientId}
          orgId={orgId}
          handleClose={onCloseAdmissionListHandler}
        />
      }
      
      {componentState.isEditTagsModel &&
        <PatientTagsModal
          patient={providedPatient}
          patientAcos={componentState.acoHistory}
          // ccmConsentSelectOptions={componentState.ccmConsentSelectOptions}
          visible={componentState.isEditTagsModel}
          patientTags={componentState.patientTags}
          onClose={() => handleIndividualChange(false, "isEditTagsModel")}
          getAcoOrg={getAcoOrg}
          getPatientTags={getPatientTags}
          orgId={orgId}
        />
      }
      {componentState.showConsentHistoryModal && orgId &&
        <ConsentHistoryModal
          showModal={componentState.showConsentHistoryModal}
          onClose={onCloseConsentHistoryHandler}
          patientId={providedPatientId}
          patientFirstName={providedPatient?.firstname ?? ""}
          patientLastName={providedPatient?.lastname ?? ""}
          providerId={user.userid}
          facilityId={orgId}
        />
      }
      {componentState.showTimeEntryModal &&
        <TimeEntryDialog
          show={true}
          onClose={onCloseTimeEntryHandler}
          patientId={providedPatientId}
          providerId={user.userid}
          facilityId={componentState.admission?.orgId ?? ""}
        />
      }
    </>
  );
};

export default memo(Header);