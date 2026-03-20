import moment from "moment"
import configData from '../../../config.json';
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import { KeyValuePair } from "services/AdministrationService";
import ProviderChatService, { ProviderPatientSignOutResponse, ProviderSignOutSummaryResponse } from "services/ProviderChatService";
import { useEffect, useMemo } from "react";
import { useService } from "contexts/ServicesContext";
import ReferenceService, { Reference } from "services/ReferenceService";
import { useMultiState } from "hooks/useMultiState";
import { CCol, CRow, CSpinner } from "@coreui/react-pro";
import { RedirectToPatient } from "helpers/MenuHelper";
import { useGlobalContext } from "hooks/useCustomContexts";


interface SignoutReport {
  selectedSignoutDate: Date,
  facilityId: string,
  signoutSummary: ProviderSignOutSummaryResponse[],
}

function SignoutReport({selectedSignoutDate, signoutSummary, facilityId}: SignoutReport) {
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const user = useSelector((state: RootState) => state.auth.user);
  const claims = user?.claims;
  const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT;
  const globalInfo = useGlobalContext();

  const refService = useService(ReferenceService)
  const providerChatService = useService(ProviderChatService)

  const initialState = {
    stateRef: [] as Reference[],
    isLoading: false,
    signoutReports: [] as ProviderPatientSignOutResponse[]
  }

  const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState)

  const state = useMemo(() => {
    return signoutSummary.find((state) => state.facilityResponses.some(facId => facId.facilityId === facilityId));
  }, [facilityId])

  const facility = useMemo(() => {
    return state?.facilityResponses?.find(f => f.facilityId === facilityId);
  }, [facilityId])

  const fetchData = async() => {
    handleIndividualChange(true, 'isLoading')
    const res = await providerChatService.getSignoutReportByDate(facilityId, selectedSignoutDate, userTimeZone)
    handleMultipleChange({
      signoutReports: res,
      isLoading: false
    })
  }

  useEffect(()=> {
    fetchData()
  },[selectedSignoutDate, facilityId, signoutSummary])

  useEffect(() => {
    (async () => {
      const ref = await refService.GetReferences()
      const stateRef = ref.filter(x => x.type === 'STATES')
      handleIndividualChange(stateRef, 'stateRef')
    })()
  }, [])

  const organizationpair: KeyValuePair = {
    key: facility?.facilityId!,
    value: facility?.facilityName!
  }

  return (
    <div className="ps-2 pe-2">
      <div className='signout-report-header mt-2'>
        <h5 className="fw-semibold mb-3">Call Report - {moment.utc(selectedSignoutDate).local().format(dateFormat)}</h5>
        <h5 className="fw-semibold mb-3" style={{ color: '#2484E8' }}>{componentState.stateRef.find(x => x.id === Number(state?.state))?.text}</h5>
        <h5 className="fw-semibold mb-3">{facility?.facilityName}</h5>
      </div>
      {!componentState.isLoading ? <div className="mt-2 signout-report-content">
        {componentState.signoutReports && componentState.signoutReports.map((report) => (
          <div key={report.onCallPatientId}>
            <CRow>
              <CCol md={4} className="d-flex align-items-center">
                {report.isUnread && <div
                  className="me-2"
                  style={{
                    width: '8px',
                    height: '8px',
                    backgroundColor: '#FF0000',
                    borderRadius: '50%',
                    flexShrink: 0,
                  }}
                />}
                <span onClick={() => {
                  RedirectToPatient(
                    report.patientId!,
                    organizationpair,
                    report.firstName!,
                    report.lastName!,
                    claims,
                    globalInfo,
                    "chart",
                    "patient/Chart",
                    "PatientChart"
                  );
                }} className="fw-semibold" style={{ textDecoration: 'underline', color: 'blue', cursor: 'pointer', fontSize: '14px' }}>{report.firstName}, {report.lastName}</span>
              </CCol>
              <CCol md={5} className="align-items-center">
                <CRow>
                  <CCol><span className="text-secondary">Room #: {report.room ?? ""}</span></CCol>
                  <CCol><span className="text-secondary">DOB: {moment.utc(report.dob).local().format(dateFormat)}</span></CCol>
                  <CCol><span className="text-secondary d-flex justify-content-end">Follow Up: {report.isFollowUp ? 'Yes' : 'No'}</span></CCol>
                </CRow>
              </CCol>
              <CCol md={3}>
                <div className="d-flex justify-content-end">
                  <span className="fw-semibold">{moment.utc(report.signOutDate).local().format('HH:mm A')}</span>
                </div>
              </CCol>
            </CRow>
            <p style={{ fontSize: '12px', opacity: '0.75', marginTop: 5 }}>Sign Out: <span style={{ color: '#000' }}>{report.signOutSummary}</span></p>
            <hr style={{ margin: '8px 0', opacity: 0.25 }} />
          </div>
        ))}
      </div> : <div className='d-flex justify-content-center mt-5'>
        <CSpinner color="primary" variant="grow" />
        <CSpinner color="secondary" variant="grow" />
        <CSpinner color="success" variant="grow" />
      </div>}
    </div>
  )
}

export default SignoutReport