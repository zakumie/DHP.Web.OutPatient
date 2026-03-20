import { VFC, memo, useEffect, useState } from "react";
import { CButton, CModal, CModalBody, CModalFooter, CModalHeader, CModalTitle } from "@coreui/react-pro";
import Grid from "components/grid/Grid";
import { t } from "i18next";
import { Person, PersonDedupResult } from "services/PersonService";
import Spinner from "components/loader/Spinner";
import { RedirectToPatient } from "helpers/MenuHelper";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { useGlobalContext } from "hooks/useCustomContexts";
import { PatientMatchedSourceType } from "constants/enums";
import AlertsContainer from "components/containers/AlertsContainer";
import { useService } from "contexts/ServicesContext";
import AdmissionService from "services/AdmissionService";
import { KeyValuePair } from "services/AdministrationService";
import moment from "moment";
import configData from '../../config.json';
const PatientMatchedRecordModal: VFC<{
  matchedPatients?: PersonDedupResult[] | undefined,
  type?: PatientMatchedSourceType,
  patient?: any
  showModal: boolean,
  setShowModal: (showModal: boolean) => void,
  selectPatientCallback?: any,
  addPatientCallback?: any,
  progressLoading?: boolean,
  progressSucceed?: boolean,
  progressFailed?: boolean
  showHeaderColor?: boolean,
  title?: string,
  orgId?: string
}>
  = ({ matchedPatients, type, patient, showModal, setShowModal, selectPatientCallback, addPatientCallback, progressLoading, progressSucceed, progressFailed, showHeaderColor, title, orgId }) => {

    const user = useSelector((state: RootState) => state.auth.user)
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
    const globalInfo = useGlobalContext();
    const [showNoAdmitModal, setShowNoAdmitModal] = useState(false);
    const [admitted, setAdmitted] = useState(false);
    const [visible, setVisible] = useState(false);
    const admissionService = useService(AdmissionService);
    useEffect(() => {
      const initializeModal = async () => {
        let isAdmitted = false;
        if (type === PatientMatchedSourceType.CopyProgressNoteFromPatient) {
          isAdmitted = await admissionService.IsUserAdmitted(patient.id);
          setAdmitted(isAdmitted);
          if (!isAdmitted) {
            setShowNoAdmitModal(true);
          }
        }
        setVisible((showModal && isAdmitted && type === PatientMatchedSourceType.CopyProgressNoteFromPatient)
          || (showModal && type !== PatientMatchedSourceType.CopyProgressNoteFromPatient));
      }
      if (showModal) {
        initializeModal();
      }
    }, [showModal])

    const handleCloseProgress = () => {
      setShowModal(false);
      if (type === PatientMatchedSourceType.CopyProgressNoteFromPatient) {
        const organizationPair: KeyValuePair = {
          value: '',
          key: orgId!
        }
        RedirectToPatient(patient.id, organizationPair, patient.firstname, patient.lastname, claims, globalInfo, "patient", "Physician/PatientProfile", "PatientDetail");
      }
    }

    const handleCloseAdmitModal = () => {
      setShowNoAdmitModal(false);
      setShowModal(false);
    }

    const columns = [
      { key: 'name', label: t('search.labels.name'), filter: false },
      { key: 'dob', label: t('search.labels.dob'), filter: false },
      { key: 'sex', label: t('search.labels.sex'), filter: false },
      { key: 'facility', label: t('search.labels.facility'), filter: false },
      { key: 'pcp', label: t('search.labels.pcp'), filter: false },
      { key: 'score', label: t('patient.detail.score'), filter: false },
      { key: 'admissionDate', label: t('patient.detail.admissionDate'), filter: false },
      { key: 'zipCode', label: t('patient.detail.zipCode'), filter: false },
      { key: 'phoneNumber', label: t('patient.detail.phoneNumber'), filter: false },
      { key: 'email', label: t('patient.detail.email'), filter: false },
      ... (type !== PatientMatchedSourceType.ImportPatient ? [{ key: 'select', label: '', filter: false, sorter: false }] : []),
    ]

    const scopedColumns = {
      name: (item: PersonDedupResult) => { return <td>{(item.patient.firstname) + " " + (item.patient.middlename || " ") + " " + (item.patient.lastname || " ")}</td> },
      dob: (item: PersonDedupResult) => { return <td>{(new Date(item.patient.dob)).toLocaleDateString("en-US")}</td> },
      sex: (item: PersonDedupResult) => { return <td>{(item.patient.admingender)}</td> },
      facility: (item: PersonDedupResult) => { return <td>{(item.patient.organizationpair?.value)}</td> },
      pcp: (item: PersonDedupResult) => { return <td>{(item.patient.pcpname || " ")}</td> },
      score: (item: PersonDedupResult) => { return <td>{(item.score * 100).toFixed(2)}</td> },
      admissionDate: (item: PersonDedupResult) => { return <td>{item.admissionDate ? moment.utc(item.admissionDate).local().format(dateFormat) : ''}</td> },
      zipCode: (item: PersonDedupResult) => { return <td>{item.zipcode}</td> },
      phoneNumber: (item: PersonDedupResult) => { return <td>{item.phone}</td> },
      email: (item: PersonDedupResult) => { return <td>{item.email}</td> },
      select: (item: PersonDedupResult) => { return QuickAccess(item) }
    };

    const QuickAccess = (item: PersonDedupResult) => {
      return (
        <td className="py-2">
          <table>
            <tbody>
              <tr>
                <td>
                  <CButton color='primary' type="button" onClick={() => selectPatientCallback(item.patient)}
                    disabled={progressLoading || (type === PatientMatchedSourceType.CopyProgressNoteFromPatient && item.score < 0.8)}>
                    {t('patient.matching.select')}
                  </CButton>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      )
    }

    return showModal ?
      <div>
        <CModal size="xl" alignment="center" backdrop="static" onClose={() => setShowModal(false)} visible={visible}>
          <CModalHeader style={showHeaderColor ? { backgroundColor: "#13B1DC" } : {}}>
            <CModalTitle>{(progressFailed || progressSucceed) ? t('patient.detail.coppyPatientRecordsResult') : title}</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              {progressLoading && <Spinner className="window-spinner-popup" />}
              {!progressSucceed && !progressFailed &&
                <Grid sortingColumn="score" sortingDirection="desc" columns={columns} scopedColumns={scopedColumns} items={matchedPatients} />
              }
            </div>
            {
              progressSucceed &&
              <div className="text-center bold-text">
                {t('patient.detail.copyPatientRecordsSuccess')}
              </div>
            }
            {
              progressFailed &&
              <div className="text-center bold-text">
                {t('patient.detail.copyPatientRecordsFailed')}
              </div>
            }
          </CModalBody>
          {
            !progressLoading &&
            <CModalFooter>
              {
                (progressSucceed || progressFailed) &&
                <CButton color={"primary"} onClick={handleCloseProgress}>
                  {t('global.buttons.text.ok')}
                </CButton>
              }
              {
                !(progressSucceed || progressFailed) && <CButton color={"secondary"} onClick={() => setShowModal(false)}>
                  {t('global.buttons.text.close')}
                </CButton>
              }
              {
                type === PatientMatchedSourceType.AddPatient &&
                <CButton color="danger" onClick={addPatientCallback}>
                  {t('patient.matching.forcecreatepatient')}
                </CButton>
              }
            </CModalFooter>
          }
        </CModal>
        <CModal size="xl" alignment="center" backdrop="static" visible={showNoAdmitModal} onClose={handleCloseAdmitModal}>
          <CModalHeader>
            <CModalTitle>{t('patient.detail.copyPatientTitle')}</CModalTitle>
          </CModalHeader>
          <CModalBody className="form-body">
            <AlertsContainer type="Info" defaultMessage={t('patient.detail.notifications.notadmitted')} />
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={handleCloseAdmitModal}>
              {t('global.buttons.text.close')}
            </CButton>
          </CModalFooter>
        </CModal>
      </div>
      : null;

  };

export default memo(PatientMatchedRecordModal);
