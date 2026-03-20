import { useEffect, useCallback, useMemo, memo } from "react";
import { useSelector } from "react-redux";
import { t } from "i18next";
import moment from "moment";
import {
    CBadge,
    CCard,
    CCardBody,
    CCol,
    CContainer,
    CDropdown,
    CDropdownItem,
    CDropdownMenu,
    CDropdownToggle,
    CFormCheck,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableRow
} from "@coreui/react-pro";
import { cisCheckCircle, cilCheckCircle, cilHamburgerMenu } from "@coreui/icons-pro";
import { PatientCard } from "./PatientCard";
import CIcon from "@coreui/icons-react";

import { useMultiState } from "hooks/useMultiState";
import { useGlobalContext } from "hooks/useCustomContexts";

import configData from 'config.json';
import { RootState } from "reducers";

import AdmissionService, { Admission, AdmissionFilter } from "services/AdmissionService";
import EncounterService, { Encounter, EncounterFilter } from "services/EncounterService";
import ReferenceService, { Reference } from "services/ReferenceService";
import PersonService from "services/PersonService";
import { KeyValuePair } from "services/AdministrationService";
import OrganizationService from "services/OrganizationService";
import { User } from "services/AdministrationService";

import { getReferrenceTypeText, getReferrenceTypeValue, getSafeString, HasUserPermission } from "helpers/GlobalHelper";
import { RedirectToPatient, RedirectToNote } from "helpers/MenuHelper";

import { CreateAdmission } from "views/admission/CreateAdmission";
import CreateDischarge from "views/admission/CreateDischarge";
import { EditAdmission } from "views/admission/EditAdmission";

import PatientImage from "./PatientImage";
import PatientOptions from "./PatientOptions";
import OverflowToolTip from "components/tooltip/OverflowTooltip";


interface PatientHeaderProps {
    currentTab: "Admission" | "Encounter" | "Profile" | "Chart";
    orgId: string | undefined;
    providedPatientId: string;
    providedPatient?: any;
    providedEncounters?: Encounter[];
}

interface EncounterOptionsProps {
    encounter: Encounter | undefined;
}

interface AdmissionOptionsProps {
    admission: Admission | undefined;
}

const userSelector = (state: RootState): User => state.auth.user;

export const PatientHeader = memo(({ orgId, currentTab, providedPatientId, providedPatient, providedEncounters }: PatientHeaderProps) => {
    const globalInfo = useGlobalContext();
    const initialPatientHeaderState = {
        admission: undefined as Admission | undefined,
        encounters: [] as Encounter[],
        references: [] as Reference[],
        selectedEncounterId: undefined as string | undefined,
        selectedOrganization: undefined as KeyValuePair | undefined,
        showDischargeModal: false,
        showCreateAdmissionModal: false,
        showEditAdmissionModal: false,
        showCreateEncounterModal: false,
        totalAdmission: 0,
        totalEncounters: 0,
        patient: undefined as any | undefined,
        previewEncounter: undefined as Encounter | undefined,
    };

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialPatientHeaderState);

    const user = useSelector(userSelector);
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;

    const fetchAdmissions = useCallback(async () => {
        const filter: AdmissionFilter = {
            patientId: providedPatientId,
            orgId: orgId,
            maxReturnedRecords: configData.HEADER_MAX_ADMISSIONS
        };
        const admissionService = new AdmissionService();
        const [admissions, admissionCount] = await Promise.all([
            admissionService.GetAdmissions(filter),
            admissionService.GetAdmissionCount(filter)
        ]);
        handleMultipleChange({
            admission: admissions && admissions.length > 0 ? admissions[0] : undefined,
            totalAdmission: admissionCount.totalAdmissions
        });
    }, [handleMultipleChange, providedPatientId, orgId]);

    const fetchData = useCallback(async () => {
        const referencesService = new ReferenceService();
        const personService = new PersonService();
        const [patient, references] = await Promise.all([
            personService.getPatientDetail(providedPatientId!),
            referencesService.GetReferences()
        ]);

        handleMultipleChange({
            patient: patient.data,
            references
        });
    }, [handleMultipleChange, providedPatientId]);

    const fetchEncounters = useCallback(async () => {
        const filter: EncounterFilter = {
            patientId: providedPatientId,
            orgId: orgId
        };
        const encounterService = new EncounterService();
        const encounters = await encounterService.GetEncounters(filter);
        if (encounters) {
            const encountersData = encounters
                .sort((a, b) => a?.admissionDate! < b?.admissionDate! ? 1 : -1)
                .filter((encounter, index, data) => index === 0 || data[index - 1].encounterId !== encounter.encounterId)
                .sort((a, b) => a.dos < b.dos ? 1 : -1);

            handleMultipleChange({
                encounters: encountersData.slice(0, 3),
                totalEncounters: encountersData.length
            });
        }
    }, [handleMultipleChange, providedPatientId, orgId]);

    const handleEncounterLink = (encounter: Encounter) => {
        encounter.signedDate ?
            handleIndividualChange(encounter, 'previewEncounter') :
            RedirectToNote(
                claims,
                encounter.encounterId,
                encounter.encounterTypeRefId.toString(),
                encounter.patientName,
                '',
                encounter.patientId,
                globalInfo
            );
    };

    useEffect(() => {
        if (providedPatient) {
            handleIndividualChange(providedPatient, "patient");
        } else {
            fetchData();
        }
    }, [providedPatientId, providedPatient, fetchData, handleIndividualChange]);

    useEffect(() => {
        if (providedEncounters) {
            handleIndividualChange(providedEncounters.length, "totalEncounters");
        } else {
            fetchEncounters();
        }
    }, [providedEncounters, orgId, handleIndividualChange, fetchEncounters]);

    useEffect(() => {
        const fetchOrganizationKeyValue = async (id: string) => {
            const organizationService = new OrganizationService();
            await organizationService.GetOrganizationById(id).then((response) => {
                handleIndividualChange({
                    key: response.id,
                    value: response.name
                }, "selectedOrganization");
            });
        };
        if (orgId) {
            fetchOrganizationKeyValue(orgId);
            fetchAdmissions();
        }
    }, [orgId, handleIndividualChange, fetchAdmissions]);

    const getPatientName = (): string => {
        return getSafeString(getReferrenceTypeValue(componentState.references, componentState.patient.prefixrefid), null, ' ')
            + getSafeString(componentState.patient.firstname, null, ' ')
            + getSafeString(componentState.patient.middlename, null, ' ')
            + getSafeString(componentState.patient.lastname, null, ' ')
            + getSafeString(getReferrenceTypeValue(componentState.references, componentState.patient.suffixrefid));
    };

    const AdmissionOptions = ({ admission }: AdmissionOptionsProps) => {
        const canDischarge = HasUserPermission(configData.PERMISSIONS.EDIT_ADMISSION, globalInfo?.Permissions) && !admission?.dischargeDate;
        return (
            <>
                <CDropdown>
                    <CDropdownToggle className="hamburger-toggle admission">
                        <CIcon icon={cilHamburgerMenu} />
                    </CDropdownToggle>
                    <CDropdownMenu>
                        {HasUserPermission(configData.PERMISSIONS.VIEW_ADMISSION, globalInfo?.Permissions) && (componentState.totalAdmission !== 0 ?
                            <CDropdownItem href="#" onClick={() => RedirectToPatient(componentState.patient.id, componentState.selectedOrganization!, componentState.patient.firstname, componentState.patient.lastname, claims, globalInfo, "admissions", "patient/Admissions", "PatientAdmission")}>
                                {t("patient.admissionoptions.alladmissions")}
                            </CDropdownItem> :
                            <CDropdownItem href="#" disabled>{t("patient.admissionoptions.alladmissions")}</CDropdownItem>)
                        }
                        {
                            (HasUserPermission(configData.PERMISSIONS.CREATE_ADMISSION, globalInfo?.Permissions)) &&
                            <CDropdownItem href="#" onClick={() => handleIndividualChange(true, "showCreateAdmissionModal")}>
                                {t('admission.modals.newadmissiontitle')}
                            </CDropdownItem>
                        }
                        {
                            (HasUserPermission(configData.PERMISSIONS.EDIT_ADMISSION, globalInfo?.Permissions)) && admission &&
                            <CDropdownItem href="#" onClick={() => handleIndividualChange(true, "showEditAdmissionModal")}>
                                {t('admission.modals.editadmissiontitle')}
                            </CDropdownItem>
                        }
                        {
                            canDischarge && componentState.totalAdmission !== 0 &&
                            <CDropdownItem href="#" onClick={() => handleIndividualChange(true, "showDischargeModal")}>
                                {t("patient.admissionoptions.dischargepatient")}
                            </CDropdownItem>
                        }
                    </CDropdownMenu>
                </CDropdown>
                {
                    (HasUserPermission(configData.PERMISSIONS.CREATE_ADMISSION, globalInfo?.Permissions)) &&
                    <CreateAdmission admissionData={admission!} patient={componentState.patient} orgId={orgId} fetchData={fetchAdmissions} showModalOnLoad={componentState.showCreateAdmissionModal} handleShowOnLoad={() => handleIndividualChange(false, "showCreateAdmissionModal")} />
                }
                {
                    (HasUserPermission(configData.PERMISSIONS.EDIT_ADMISSION, globalInfo?.Permissions)) && admission &&
                    <EditAdmission admission={admission!} fetchData={fetchAdmissions} orgId={orgId} typeOfDisplay={''} showModalOnLoad={componentState.showEditAdmissionModal} handleShowOnLoad={() => handleIndividualChange(false, "showEditAdmissionModal")} />
                }
                <CreateDischarge admission={admission!} callBack={fetchAdmissions} user={user} showModalOnLoad={componentState.showDischargeModal} handleShowModal={() => handleIndividualChange(false, "showDischargeModal")} />
            </>
        );
    };

    const EncounterOptions = ({ encounter }: EncounterOptionsProps) => {
        if (encounter) {
            return (
                <CDropdown>
                    <CDropdownToggle className="hamburger-toggle encounter">
                        <CIcon icon={cilHamburgerMenu} />
                    </CDropdownToggle>
                    <CDropdownMenu>
                        <CDropdownItem
                            href="#"
                            onClick={() => RedirectToNote(
                                claims,
                                encounter.encounterId,
                                encounter.encounterTypeRefId.toString(),
                                componentState.patient.firstname,
                                componentState.patient.lastname,
                                providedPatientId,
                                globalInfo
                            )}
                        >
                            {t("patient.encounteroptions.progressnote")}
                        </CDropdownItem>
                    </CDropdownMenu>
                </CDropdown>
            );
        }

        return (
            <>
                <CDropdown>
                    <CDropdownToggle className="hamburger-toggle encounter">
                        <CIcon icon={cilHamburgerMenu} />
                    </CDropdownToggle>
                    <CDropdownMenu>
                        {
                            componentState.totalEncounters !== 0 ?
                                <CDropdownItem href="#" disabled={currentTab === "Encounter"} onClick={() => RedirectToPatient(componentState.patient.id, componentState.selectedOrganization!, componentState.patient.firstname, componentState.patient.lastname, claims, globalInfo, "encounters", "patient/Encounters", "PatientEncounter", componentState.patient)}>
                                    {t("patient.encounteroptions.allencounters")}
                                </CDropdownItem>
                                :
                                <CDropdownItem href="#" disabled>{t("patient.encounteroptions.allencounters")}</CDropdownItem>
                        }

                        {
                            (HasUserPermission(configData.PERMISSIONS.CREATE_ENCOUNTER, globalInfo?.Permissions)) && componentState.patient &&
                            <CDropdownItem href="#" onClick={() => handleIndividualChange(true, "showCreateEncounterModal")}>
                                {t('encountermanager.buttons.text.newencounter')}
                            </CDropdownItem>
                        }
                    </CDropdownMenu>
                </CDropdown>
            </>
        );
    };

    const handleCloseCreateEncounterModal = useCallback(
        () => handleIndividualChange(false, "showCreateEncounterModal"),
        [handleIndividualChange]);

    const handleCloseCreateAdmissionModal = useCallback(
        () => handleIndividualChange(false, "showCreateAdmissionModal"),
        [handleIndividualChange]);

    const handleCloseEditAdmissionModal = useCallback(
        () => handleIndividualChange(false, "showEditAdmissionModal"),
        [handleIndividualChange]);

    const handleCloseCreateDischargeModal = useCallback(
        () => handleIndividualChange(false, "showDischargeModal"),
        [handleIndividualChange]);

    return (
        <>
            <CCard>
                <CCardBody>
                    <CRow>
                        <CCol className="patient-header-image d-flex align-items-center justify-content-start flex-column">
                            <CRow>
                                <PatientImage patientId={providedPatientId} />
                            </CRow>
                            <CRow>
                                {
                                    componentState.patient?.dod ?
                                        <div style={{ marginTop: '20px' }}>
                                            <CBadge color="danger" style={{ padding: '10px', width: '150px' }} shape="rounded-pill">{t('patient.detail.deceased')} - {moment(componentState.patient.dod).format(dateFormat)}</CBadge>
                                        </div> :
                                        null
                                }
                            </CRow>
                        </CCol>
                        <CCol className="patient-header-cards">
                            <CRow>
                                {
                                    (HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)) && componentState.patient ?
                                        <PatientCard color="#0f8bad" textColor="white" title={getPatientName().toUpperCase()} hamburgerBar={<PatientOptions patient={componentState.patient} currentTab={currentTab} selectedOrganization={componentState.selectedOrganization!} />}>
                                            <CContainer>
                                                <CRow>
                                                    <CCol className="text-start">{t('patient.detail.mrn')}:</CCol>
                                                    <CCol className="text-start">{componentState.patient.patientmrn}</CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol className="text-start">
                                                        {t('patient.detail.preferredName')}:
                                                    </CCol>
                                                    <CCol className="text-start">
                                                        {componentState.patient.preferredname ?? ""}
                                                    </CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol className="text-start">
                                                        {t('patient.detail.dateOfBirth')}:
                                                    </CCol>
                                                    <CCol className="text-start">
                                                        {moment(componentState.patient.dob).format(dateFormat)}
                                                    </CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol className="text-start">
                                                        {t('patient.detail.age')}:
                                                    </CCol>
                                                    <CCol className="text-start">
                                                        {componentState.patient.dob && moment().diff(componentState.patient.dob, 'years')}
                                                    </CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol className="text-start">
                                                        {t('patient.detail.adminsitrativeGender').slice(-6)}:
                                                    </CCol>
                                                    <CCol className="text-start">
                                                        {getReferrenceTypeValue(componentState.references, componentState.patient.admingenderrefid)}
                                                    </CCol>
                                                </CRow>
                                                <CRow>
                                                    <CCol className="text-start">
                                                        {t('patient.patientcard.labels.language')}:
                                                    </CCol>
                                                    <CCol className="text-start">
                                                        {getReferrenceTypeText(componentState.references, componentState.patient.languagepreferredrefid)}
                                                    </CCol>
                                                </CRow>
                                            </CContainer>
                                        </PatientCard> :
                                        null
                                }
                                {(HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)) && componentState.admission ?
                                    <PatientCard color="#9da5b1" textColor="white" title={`${t('patient.patientcard.header.latestadmission').toUpperCase()} (${t('patient.patientcard.header.total')}: ${componentState.totalAdmission})`}
                                        hamburgerBar={<AdmissionOptions admission={componentState.admission} />}>
                                        <CContainer style={{ paddingLeft: '1rem' }}>
                                            <CRow>
                                                <CCol xs={3}>
                                                    {t('patient.admissioncard.facility')}:
                                                </CCol>
                                                <CCol xs={9} className="patient-admission-card-facility">
                                                    {componentState.admission && componentState.admission.orgName}
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={3}>
                                                    {t('patient.admissioncard.admissiondate')}:
                                                </CCol>
                                                <CCol xs={9}>
                                                    {componentState.admission && componentState.admission.admissionDate ? moment.utc(componentState.admission.admissionDate).local().format(`${dateFormat} ${timeFormat}`) : ""}
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={3}>
                                                    {t('patient.admissioncard.caretype')}:
                                                </CCol>
                                                <CCol xs={9}>
                                                    {componentState.admission && componentState.admission.careType ? componentState.admission.careType : ""}
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={3}>
                                                    {t('admission.labels.patientLocation')}:
                                                </CCol>
                                                <CCol xs={9}>
                                                    {componentState.admission && componentState.admission.location ? componentState.admission.location : ""}
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={7} style={{ display: 'inherit' }}>
                                                    <CCol xs={6} style={{ display: 'inherit' }}>
                                                        <CCol xs={3} className="me-1" style={{ width: '15%' }}>
                                                            <CFormCheck defaultChecked={componentState.admission && componentState.admission.isReadmission} readOnly disabled />
                                                        </CCol>
                                                        <CCol xs={9}>
                                                            {t('patient.admissioncard.readmission')}
                                                        </CCol>
                                                    </CCol>
                                                    <CCol xs={6} style={{ display: 'inherit' }}>
                                                        <CCol className="me-1" xs={3} style={{ width: '15%' }}>
                                                            <CFormCheck defaultChecked={componentState.admission && componentState.admission.isRespiteCareAdmission} readOnly disabled />
                                                        </CCol>
                                                        <CCol xs={9}>
                                                            {t('patient.admissioncard.respitecare')}
                                                        </CCol>
                                                    </CCol>
                                                </CCol>
                                                <CCol xs={5}>
                                                    {t('patient.admissioncard.approxdays')}: {componentState.admission?.respiteCareApproxDays ?? 0}
                                                </CCol>
                                            </CRow>
                                            <CRow>
                                                <CCol xs={3}>
                                                    {t('patient.admissioncard.dischargedate')}:
                                                </CCol>
                                                <CCol xs={9}>
                                                    {componentState.admission && componentState.admission.dischargeDate ? moment.utc(componentState.admission.dischargeDate).local().format(`${dateFormat} ${timeFormat}`) : ""}
                                                </CCol>
                                            </CRow>
                                        </CContainer>
                                    </PatientCard> :
                                    <PatientCard color="#9da5b1" textColor="white" title={`${t('patient.patientcard.header.latestadmission').toUpperCase()} (${t('patient.patientcard.header.total')}: ${componentState.totalAdmission})`}
                                    hamburgerBar={<AdmissionOptions admission={componentState.admission} />} children={undefined} />
                                }
                                {(HasUserPermission(configData.PERMISSIONS.VIEW_PATIENT_DETAILS, globalInfo?.Permissions) || HasUserPermission(configData.PERMISSIONS.EDIT_PATIENT, globalInfo?.Permissions)) && componentState.encounters ?
                                    <PatientCard
                                        hamburgerBar={<EncounterOptions encounter={undefined} />}
                                        borderColor="#a6a6a6"
                                        color="#eaedee"
                                        title={`${t('patient.patientcard.header.recentencounters').toUpperCase()} (${t('patient.patientcard.header.total')}: ${componentState.totalEncounters})`}
                                    >
                                        <CTable style={{ marginBottom: 0 }}>
                                            <CTableBody>
                                                {
                                                    componentState.encounters.slice(0, configData.HEADER_MAX_ENCOUNTERS).map((encounter) => {
                                                        return (
                                                            <CTableRow key={encounter.encounterId} style={{ borderBottomStyle: 'hidden', paddingRight: 0 }}>
                                                                <CTableDataCell style={{ paddingTop: 0 }} scope="col">
                                                                    <OverflowToolTip
                                                                        title={<div style={{ textAlign: "center" }}>EncounterNum<br />{encounter.encounterNum}</div>}
                                                                        placement="bottom"
                                                                        arrow
                                                                    >
                                                                        <span>{moment(encounter.dos).format(dateFormat)}</span>
                                                                    </OverflowToolTip>
                                                                </CTableDataCell>
                                                                <CTableDataCell style={{ paddingTop: 0 }} scope="col">
                                                                    <span onClick={() => handleEncounterLink(encounter)}>
                                                                        <CIcon
                                                                            size="sm"
                                                                            icon={((encounter.signedDate ?? null) !== null) ? cisCheckCircle : cilCheckCircle}
                                                                            style={{ color: "#33d9b3", cursor: "pointer" }}
                                                                        />
                                                                        <span className="header-link">{encounter.encounterType}</span>
                                                                    </span>
                                                                </CTableDataCell>
                                                                <CTableDataCell style={{ paddingRight: '0', float: 'right', borderBottom: '0', paddingTop: 0 }}>
                                                                    <EncounterOptions encounter={encounter} />
                                                                </CTableDataCell>
                                                            </CTableRow>
                                                        );
                                                    })
                                                }
                                            </CTableBody>
                                        </CTable>
                                    </PatientCard> :
                                    <PatientCard
                                        hamburgerBar={<EncounterOptions encounter={undefined} />}
                                        borderColor="#a6a6a6"
                                        color="#eaedee"
                                        title={`${t('patient.patientcard.header.recentencounters').toUpperCase()} (${t('patient.patientcard.header.total')}: ${componentState.totalEncounters})`} children={undefined}                                    />
                                }
                            </CRow>
                        </CCol>
                    </CRow>
                </CCardBody>
            </CCard>
            {
                HasUserPermission(configData.PERMISSIONS.CREATE_ADMISSION, globalInfo?.Permissions) && (
                    <CreateAdmission
                        admissionData={componentState.admission!}
                        patient={componentState.patient}
                        orgId={orgId}
                        fetchData={fetchAdmissions}
                        showModalOnLoad={componentState.showCreateAdmissionModal}
                        handleShowOnLoad={handleCloseCreateAdmissionModal}
                    />
                )
            }
            {
                HasUserPermission(configData.PERMISSIONS.EDIT_ADMISSION, globalInfo?.Permissions) && componentState.admission && (
                    <EditAdmission
                        admission={componentState.admission!}
                        fetchData={fetchAdmissions}
                        orgId={orgId}
                        typeOfDisplay={''}
                        showModalOnLoad={componentState.showEditAdmissionModal}
                        handleShowOnLoad={handleCloseEditAdmissionModal}
                    />
                )
            }
            <CreateDischarge
                admission={componentState.admission!}
                callBack={fetchAdmissions}
                user={user}
                showModalOnLoad={componentState.showDischargeModal}
                handleShowModal={handleCloseCreateDischargeModal}
            />
        </>
    );
});
