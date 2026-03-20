import { CButton, CCard, CCardBody, CCol, CFormLabel, CModal, CModalBody, CModalFooter, CModalHeader, CModalTitle, CRow } from "@coreui/react-pro";
import { Admission, getDispositionDescription } from "../../services/AdmissionService";
import { useState } from "react";
import moment from "moment";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../reducers";
import { KeyValuePair } from "../../services/AdministrationService";
import configData from "../../config.json";

const ViewDischarge = (props: {admission: Admission}) => {
  const admission = props.admission;
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.auth.user)
  const claims = user?.claims;
  const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
  const timeFormat = claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0]?.value ?? configData.DEFAULT_TIME_FORMAT;
  const [showModal, setShowModal] = useState(false);

  const getYesNoFromBoolean = (value: Boolean | null | undefined) => value ? t('global.labels.yes') : t('global.labels.no');
  
  return (
    <>
      {admission.dischargeDate &&
        <>
          <CButton style={{ float: 'right' }} className="app-edit-btn" color="primary" variant="outline" shape="square" size="sm" onClick={() => setShowModal(true)}>{t('global.buttons.text.details')}</CButton>
          <CModal size="xl" alignment="center" backdrop="static" visible={showModal} onClose={() => setShowModal(false) }>
            <CModalHeader>
              <CModalTitle>{t('admission.modals.dischargedetailstitle')}</CModalTitle>
            </CModalHeader>
            <CModalBody className="form-body">
              <CCard className="mb-4 grid-item app-form-input">
                <CCardBody>
                  <CRow className="grid-address-phone">
                    <CCol md={3}>
                      <CFormLabel>{t('admission.labels.dischargedate')}:</CFormLabel>
                      <span className="form-text">{moment.utc(admission.dischargeDate).local().format(`${dateFormat} ${timeFormat}`)}</span>
                    </CCol>
                    <CCol md={9}>                  
                      <CFormLabel>{t('admission.labels.dischargeActionCode')}:</CFormLabel>
                      <span className="form-text">{admission.dischargeActionCode}</span>
                    </CCol>
                  </CRow>
                  <CRow className="grid-address-phone">
                    <CCol md={3}>
                      <CFormLabel>{t('admission.labels.dischargedLocationType')}:</CFormLabel>
                      <span className="form-text">{admission.dischargeToLocationType}</span>
                    </CCol>
                    <CCol md={9}>                  
                      <CFormLabel>{t('admission.labels.dischargeToLocationName')}:</CFormLabel>
                      <span className="form-text">{admission.dischargeToLocationName}</span>
                    </CCol>
                  </CRow>
                  <div className={admission.dod ? "" : "hidden"}>
                    <CRow className="grid-address-phone">
                      <CCol>
                        <CFormLabel>{admission.dodType}:</CFormLabel>
                        <span className="form-text">{moment.utc(admission.dod).local().format(`${dateFormat} ${timeFormat}`)}</span>
                      </CCol>
                    </CRow>
                    {admission.immediateCod &&
                      <CRow className="grid-address-phone">
                        <CCol md={9}>                  
                          <CFormLabel>{t('admission.labels.immediatecod')}:</CFormLabel>
                          <span className="form-text">{admission.immediateCodDesc}</span>
                        </CCol>
                        <CCol md={3}>
                          <CFormLabel>{`${t('admission.labels.onset')}`}:</CFormLabel>
                          <span className="form-text">{`${admission.immediateCodOnset} ${admission.immediateCodOnsetUnit}`}</span>
                        </CCol>
                      </CRow>
                    }
                    {admission.underlyingCod1 &&
                      <CRow className="grid-address-phone">
                        <CCol md={9}>                  
                          <CFormLabel>{`${t('admission.labels.underlyingcod')} 1`}:</CFormLabel>
                          <span className="form-text">{admission.underlyingCod1Desc}</span>
                        </CCol>
                        <CCol md={3}>
                          <CFormLabel>{`${t('admission.labels.onset')}`}:</CFormLabel>
                          <span className="form-text">{`${admission.underlyingCod1Onset} ${admission.underlyingCod1OnsetUnit}`}</span>
                        </CCol>
                      </CRow>
                    }
                    {admission.underlyingCod2 &&
                      <CRow className="grid-address-phone">
                        <CCol md={9}>                  
                          <CFormLabel>{`${t('admission.labels.underlyingcod')} 2`}:</CFormLabel>
                          <span className="form-text">{admission.underlyingCod2Desc}</span>
                        </CCol>
                        <CCol md={3}>
                          <CFormLabel>{`${t('admission.labels.onset')}`}:</CFormLabel>
                          <span className="form-text">{`${admission.underlyingCod2Onset} ${admission.underlyingCod2OnsetUnit}`}</span>
                        </CCol>
                      </CRow>
                    }
                    {admission.underlyingCod3 &&
                      <CRow className="grid-address-phone">
                        <CCol md={9}>                  
                          <CFormLabel>{`${t('admission.labels.underlyingcod')} 3`}:</CFormLabel>
                          <span className="form-text">{admission.underlyingCod3Desc}</span>
                        </CCol>
                        <CCol md={3}>
                          <CFormLabel>{`${t('admission.labels.onset')}`}:</CFormLabel>
                          <span className="form-text">{`${admission.underlyingCod3Onset} ${admission.underlyingCod3OnsetUnit}`}</span>
                        </CCol>
                      </CRow>
                    }
                    <CRow className="mt-3">
                      <CCol md={6}>
                        <CFormLabel>{t('admission.labels.examinercontacted')}</CFormLabel>{getYesNoFromBoolean(admission.wasCoronerContacted)}
                      </CCol>
                      <CCol md={6}>
                        <CFormLabel>{t('admission.labels.autopsy')}</CFormLabel>{getYesNoFromBoolean(admission.wasAutopsyPerformed)}
                      </CCol>
                    </CRow>
                    <CRow className="mt-3">
                      <CCol md={6}>
                        <CFormLabel>{t('admission.labels.autopsyresults')}</CFormLabel>{getYesNoFromBoolean(admission.wasCauseOfDeathDetermined)}
                      </CCol>
                      <CCol md={6}>
                        <CFormLabel>{t('admission.labels.tobaccouse')}</CFormLabel>{admission.dischargeTobaccoUse}
                      </CCol>
                    </CRow>
                    <CRow className="mt-3">
                      <CCol md={6}>
                        <CFormLabel>{t('admission.labels.pregnancystatus')}:</CFormLabel>{admission.dischargePregnancyStatus}
                      </CCol>
                      <CCol md={6}>
                        <CFormLabel>{t('admission.labels.mannerofdeath')}:</CFormLabel>{admission.mannerOfDeath}
                      </CCol>
                    </CRow>
                  </div>
                  {admission.transferReason &&
                    <CRow className="grid-address-phone">
                      <CCol md={12}>
                        <CFormLabel>{t('admission.labels.transferreason')}:</CFormLabel>{admission.transferReason}
                      </CCol>
                    </CRow>  
                  }
                  <CRow className="grid-address-phone">
                    <CCol md={12}>
                      <CFormLabel>{t('admission.labels.significantconditions')}:</CFormLabel><span className="form-text">{admission.significantConditions}</span>
                    </CCol>
                  </CRow>
                  {admission.dischargeProviderSigDate &&
                     <CRow className="mt-5">
                      <CCol md={12}>                        
                        <h6>{t('global.labels.signedby')}: <strong>{admission.providerName}</strong> <em>{t('global.labels.on')} {moment.utc(admission.dischargeProviderSigDate).local().format(`${dateFormat} ${timeFormat}`)}</em></h6>
                      </CCol>
                    </CRow>
                  }
                </CCardBody>
              </CCard>
            </CModalBody>
            <CModalFooter>
              <CButton className="app-cancel-btn" onClick={() => setShowModal(false) }>
                {t('global.buttons.text.ok')}
              </CButton>
            </CModalFooter>
          </CModal>
        </>
      }
    </>
  );
}

export default ViewDischarge;