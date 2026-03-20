import { useSelector } from "react-redux";
import { t } from "i18next";
import moment from 'moment';
import { CCard, CCardBody, CCol, CModal, CModalBody, CRow, CFormLabel } from "@coreui/react-pro";
import { ModalHeader } from "components/modals/ModalHeader";
import { IPatientCodeStatus } from 'services/PersonService';
import { KeyValuePair, User } from "services/AdministrationService";
import configData from "config.json";
import { RootState } from "reducers";

type TPatientCodeStatusModalProps = {
  isVisible: boolean,
  handleClose: () => void,
  codeStatuses: IPatientCodeStatus[]
}

const userSelector = (state: RootState) => state.auth.user;

const PatientCodeStatusModal = ({
  isVisible,
  handleClose,
  codeStatuses
}: TPatientCodeStatusModalProps) => {
  const user: User = useSelector(userSelector);
  const claims = user?.claims;
  const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;

  return (
    <CModal scrollable id="patient-code-status-modal" size="xl" alignment="center" backdrop="static" visible={isVisible} onClose={handleClose}>
      <ModalHeader titleCode='patient.codeStatus.codeStatusModalHeadline' />
      <div style={{ overflowY: "scroll", backgroundColor: "#F3F4F6" }}>
        <CModalBody className="p-4">
          <CRow>
            <CCol xs={12}>
              {codeStatuses.map((codeStatus:IPatientCodeStatus) => {
                return (
                  <CCard key={codeStatus.code} className="mb-4 grid-item patient-detail-form-input">
                    <CCardBody>
                      <CRow>
                        <CCol xs={4}>
                          <CRow>
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.code')}:</CFormLabel><b>{codeStatus.code}</b>
                            </CCol>
                          </CRow>
                        </CCol>
                        <CCol xs={4}>
                          <CRow>
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.consent')}:</CFormLabel><b>{codeStatus.consent}</b>
                            </CCol>
                          </CRow>
                        </CCol>
                        <CCol xs={4}>
                          <CRow>
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.status')}:</CFormLabel><b className="text-capitalize">{codeStatus.status}</b>
                            </CCol>
                          </CRow>
                        </CCol>
                      </CRow>
                    
                      <CRow className="grid-header-line mt-1 mb-1 pt-2 pb-2">
                        <CCol xs={12}>
                          <ul className="nav nav-underline" role="navigation"></ul>
                        </CCol>
                      </CRow>

                      <CRow>
                        <CCol xs={4}>
                          <CRow className="pb-2">
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.recordedBy')}:</CFormLabel><b>{codeStatus.recordedBy}</b>
                            </CCol>
                          </CRow>
                          <CRow>
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.recordedDate')}:</CFormLabel>
                              <b>{codeStatus.recordedDate ? moment.utc(codeStatus.recordedDate).local().format(dateFormat) : "-"}</b>
                            </CCol>
                          </CRow>
                        </CCol>
                        <CCol xs={4}>
                          <CRow className="pb-2">
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.revisedBy')}:</CFormLabel><b>{codeStatus.revisedBy ?? "-"}</b>
                            </CCol>
                          </CRow>
                          <CRow>
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.revisedDate')}:</CFormLabel>
                              <b>{codeStatus.revisedDate ? moment.utc(codeStatus.revisedDate).local().format(dateFormat) : "-"}</b>
                            </CCol>
                          </CRow>
                        </CCol>
                        <CCol xs={4}>
                          <CRow className="pb-2">
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.discontinuedBy')}:</CFormLabel><b>{codeStatus.discontinuedBy ?? "-"}</b>
                            </CCol>
                          </CRow>
                          <CRow>
                            <CCol xs={12}>
                              <CFormLabel>{t('patient.codeStatus.discontinuedDate')}:</CFormLabel>
                              <b>{codeStatus.discontinuedDate ? moment.utc(codeStatus.discontinuedDate).local().format(dateFormat) : "-"}</b>
                            </CCol>
                          </CRow>
                        </CCol>
                      </CRow>

                    </CCardBody>
                  </CCard>
                )
              })}
            </CCol>
          </CRow>
        </CModalBody>
      </div>
    </CModal>
  )
}

export default PatientCodeStatusModal;