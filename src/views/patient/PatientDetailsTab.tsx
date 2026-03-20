import { memo, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { t } from "i18next";
import { CCard, CCardBody, CRow, CCol, CButton, CTabContent, CTabPane, CModal, CModalBody } from "@coreui/react-pro";
import PersonService, { Person, PersonDedupResult, PersonModel } from '../../services/PersonService';
import { Reference } from '../../services/ReferenceService';

import { AppTabs, NewTabs } from "../../components/tabs/AppTabs";
import Spinner from "../../components/loader/Spinner";
import PatientAddress from "./Address";
import Communication from "./Communication";
import Contact from "./Contact";
import Insurance from "./Insurance";
import Detail from "./Detail";
import { useMultiState } from "../../hooks/useMultiState";
import PatientPreviewModal from "./PatientPreviewModal";
import PatientMatchedRecordModal from './PatientMatchedRecordModal';
import { Severity } from 'components/notifications/GeneralSnackBar';
import { useGlobalContext } from 'hooks/useCustomContexts';
import EncounterService from 'services/EncounterService';
import { ModalHeader } from 'components/modals/ModalHeader';
import { ModalFooter } from 'components/modals/ModalFooter';
import { PatientMatchedSourceType } from 'constants/enums';
import { HasUserPermission } from 'helpers/GlobalHelper';
import configData from 'config.json';
import { DocumentManagerTab } from "./DocumentManagerTab/DocumentManagerTab";
interface PatientDetailsTabInterface {
  references: Reference[],
  patient: any,
  id?: string,
  admissionDate?: Date,
    getPatientDetail: (id: string) => Promise<PersonModel>,
    orgId: string | undefined
}

const PatientDetailsTab = ({
  references,
  patient,
  id,
  admissionDate,
  getPatientDetail,
  orgId
}: PatientDetailsTabInterface) => {
  const personService = new PersonService();
  const [activeTab, setActiveTab] = useState(1);
  const [contacts, setContacts] = useState<any[]>([]);
  const [isContactLoading, setContactLoading] = useState(false);

  const initialState = {
    showDocumentModal: false,
    matchedPatients: [] as PersonDedupResult[],
    matchingPatientsWindowVisible: false,
    copyProgressLoading: false,
    copyProgressSucceed: false,
    copyProgressFailed: false,
    copyShowHeaderColor: false,
    confirmCopyPatientRecords: false,
    selectedCopiedPatient: null as Person | null
  };
  const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
  const globalInfo = useGlobalContext();
  const encounterService = new EncounterService();
  const fetchContacts = useCallback(async (id) => {
    setContactLoading(true);
    const response = await personService.getContactByPerson(id)
    const data = response.data.filter((contact: any) => contact.isDeleted !== true);
    setContacts(data)
    setContactLoading(false);
  }, [])

  const loadCopyPatientRecordsModal = (): void => {
    handleMultipleChange({
      matchingPatientsWindowVisible: true,
      copyProgressLoading: true,
    })
    personService.findMatchingPatient({ ...patient, ssn: null }).then((response) => {
      const data: PersonDedupResult[] = response.data;
      handleMultipleChange({
        matchedPatients: data,
        copyProgressLoading: false,
      })
    }).catch(error => {
      handleIndividualChange(false, "copyProgressLoading")
    })
  }

  useEffect(() => {
    const contactTabActive = [4,5] //Contact && Insurance tab;
    if (id && contactTabActive.includes(activeTab)) {
      fetchContacts(id);
    }
  }, [fetchContacts, id, activeTab])

  const tabs = useMemo(() => {
    const tabLabels = [
      t('patient.tabs.demographics'),
      t('patient.tabs.address'),
      t('patient.tabs.communication'),
      t('patient.tabs.contact'),
      t('patient.tabs.insurance'),
      t('patient.tabs.documentManager'),
    ]
    const changeActiveTab = (index: number) => {
      setActiveTab(index);
    }
    return NewTabs(tabLabels, changeActiveTab);
  }, [])


  const title = useRef(t('patient.matching.foundmatcheswindowtitle'));

  const updateProgressState = (isSucceeded?: boolean) => {
    if (isSucceeded === undefined) {
      handleIndividualChange(false, 'copyShowHeaderColor');
      title.current = t('patient.matching.foundmatcheswindowtitle');
      handleMultipleChange({
        copyProgressLoading: false,
        copyProgressSucceed: false,
        copyProgressFailed: false,
      });
      return;
    }
    if (isSucceeded) {
      handleMultipleChange({
        copyProgressLoading: false,
        copyProgressSucceed: true,
        copyProgressFailed: false,
      });
    }
    else {
      handleMultipleChange({
        copyProgressLoading: false,
        copyProgressSucceed: false,
        copyProgressFailed: true,
      });
    }

  }

  const handleCopyPatientRecords = (fromPerson: Person): void => {
    const facilityId = fromPerson.organizationpair?.key;
    if (!facilityId) {
      updateProgressState();
      globalInfo?.setSeverityType(Severity.Warning);
      globalInfo?.setNotificationMessage(t('patient.detail.validation.facilityIdMustHaveValue'));
      return;
    }
    handleIndividualChange(true, "copyProgressLoading")
    encounterService.CloneEncounterFromPatient(facilityId, orgId!, fromPerson.id!, patient.id!).then((response) => {
      updateProgressState(response.succeeded);
      handleIndividualChange(null,"selectedCopiedPatient");
    }).catch(error => {
      updateProgressState(false);
      handleIndividualChange(null,"selectedCopiedPatient");
    })
  }

  const handleSelectMatchedPatient = (person: Person) => {
    handleMultipleChange({ confirmCopyPatientRecords: true, selectedCopiedPatient: person });
  }

  const handleConfirmCopyPatientRecords = () => {
    handleMultipleChange({ confirmCopyPatientRecords: false, copyShowHeaderColor: true });
    title.current = t('patient.detail.coppyingPatientRecords');
    if (componentState.selectedCopiedPatient){
      handleCopyPatientRecords(componentState.selectedCopiedPatient);
    }
  }

  useEffect(() => {
    if (componentState.matchingPatientsWindowVisible) {
      updateProgressState();
      handleIndividualChange(true, "copyProgressLoading");
    }
  }, [componentState.matchingPatientsWindowVisible])

  return (
    <CCard className="mh30rem">
      <CCardBody className="app-card-body">
        <CCard>
          <CCardBody className="patient-details-body">
            <div style={{marginRight: '3rem'}}>
              <AppTabs tabsClassName="inner-tabs" activeValue={activeTab} tabs={tabs} variant='scrollable' />
            </div>
            {isContactLoading ? <Spinner /> : <></>}
            <CCol xs={12} className='patient-details-body'>
              <CTabContent>
                <CTabPane role="tabpanel" aria-labelledby="general-tab" visible={activeTab === 1}>
                  {(patient && activeTab === 1) ? <Detail references={references} getPatientDetail={getPatientDetail} patient={patient} orgId={orgId} admissionDate={admissionDate}/> : null}
                </CTabPane>
                <CTabPane role="tabpanel" aria-labelledby="privacy-tab" visible={activeTab === 2}>
                  {(patient && id && activeTab === 2) ? <PatientAddress references={references} personId={id} /> : null}
                </CTabPane>
                <CTabPane role="tabpanel" aria-labelledby="preferences-tab" visible={activeTab === 3}>
                  {(patient && id && activeTab === 3) ? <Communication references={references} personId={id} patient={patient} /> : null}
                </CTabPane>
                <CTabPane role="tabpanel" aria-labelledby="password-tab" visible={activeTab === 4}>
                  {(patient && id && activeTab === 4) ? <Contact orgId={orgId} personContacts={contacts} references={references} personId={id} refreshContact={fetchContacts} patient={patient} /> : null}
                </CTabPane>
                <CTabPane role="tabpanel" aria-labelledby="languages-and-regions-tab" visible={activeTab === 5}>
                  {(patient && activeTab === 5) ? <Insurance patient={patient} orgId={orgId} personContacts={contacts} references={references} getPatientDetail={getPatientDetail}/> : null}
                </CTabPane>
                <CTabPane role="tabpanel" aria-labelledby="document-manager-tab" visible={activeTab === 6}>
                  {(patient && activeTab === 6) ? <DocumentManagerTab patient={patient} /> : null}
                </CTabPane>
              </CTabContent>
            </CCol>
            <CRow>
              <CCol xs={6} className="patient-details-left-container">
                {HasUserPermission(configData.PERMISSIONS.COPY_PATIENT_ENCOUNTERS, globalInfo?.Permissions) && 
                <CButton className="app-edit-btn bold-text"
                  onClick={loadCopyPatientRecordsModal}
                  id={"preview-detail-btn"}
                >
                  {t('patient.detail.copyPatientRecordsFrom')}
                </CButton>}
                <PatientMatchedRecordModal
                  type={PatientMatchedSourceType.CopyProgressNoteFromPatient}
                  matchedPatients={componentState.matchedPatients}
                  showModal={componentState.matchingPatientsWindowVisible}
                  setShowModal={() => handleIndividualChange(false, "matchingPatientsWindowVisible")}
                  patient={patient}
                  progressLoading={componentState.copyProgressLoading}
                  progressFailed={componentState.copyProgressFailed}
                  progressSucceed={componentState.copyProgressSucceed}
                  showHeaderColor={componentState.copyShowHeaderColor}
                  title={title.current}
                  selectPatientCallback={handleSelectMatchedPatient}
                  orgId={orgId}
                />
                <CModal
                  className="show d-block"
                  alignment="center"
                  backdrop="static"
                  keyboard={false}
                  portal
                  visible={componentState.confirmCopyPatientRecords}
                  onClose={() => handleIndividualChange(false, "confirmCopyPatientRecords")}
                >
                  <ModalHeader titleCode={t('patient.detail.confirmation.confirmCopyPatientRecords')} />
                  <CModalBody className="text-center mt-2">
                    <b>
                      {t('patient.detail.confirmation.copyConfirmationMessage')}
                    </b>
                  </CModalBody>
                  <ModalFooter>
                    <>
                      <CButton className="app-cancel-btn me-2" onClick={() => handleMultipleChange({confirmCopyPatientRecords: false, selectedCopiedPatient: null})}>
                        {t('global.buttons.text.no')}
                      </CButton>
                      <CButton className="btn-main ms-2" onClick={handleConfirmCopyPatientRecords}>
                        {t('global.buttons.text.yes')}
                      </CButton>
                    </>
                  </ModalFooter>
                </CModal>
              </CCol>
              <CCol xs={6} className="patient-details-right-container">
                <CButton className="app-edit-btn"
                  tabIndex={-1}
                  onClick={() => handleIndividualChange(true, 'showDocumentModal')}
                  id={"preview-detail-btn"}
                >
                  {t('global.buttons.text.preview')}
                </CButton>
                <PatientPreviewModal
                  showModal={componentState.showDocumentModal}
                  patient={patient}
                  references={references}
                  setShowModal={() => handleIndividualChange(false, 'showDocumentModal')}
                />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>
      </CCardBody>
    </CCard>
  )
}

export default memo(PatientDetailsTab)