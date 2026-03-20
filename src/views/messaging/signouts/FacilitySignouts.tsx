import { CCol, CFormSelect, CRow, CSpinner } from "@coreui/react-pro"
import { useService } from "contexts/ServicesContext"
import { getRecentYears } from "helpers/OrganizationHelper"
import { useMultiState } from "hooks/useMultiState"
import moment from "moment"
import { useEffect, useMemo } from "react"
import ProviderChatService, { getRecentMonths, ProviderSignOutByMonthResponse, ProviderSignOutSummaryResponse } from "services/ProviderChatService"
import ReferenceService, { Reference } from "services/ReferenceService"
import configData from '../../../config.json';
import { KeyValuePair } from "services/AdministrationService"
import { useSelector } from "react-redux"
import { RootState } from "reducers"
import Spinner from "components/loader/Spinner"

interface FacilitySignoutsProps {
    facilityId: string,
    signoutSummary: ProviderSignOutSummaryResponse[],
    selectedSignoutDate: (date: Date| null) => void,
    signoutDate: Date | null,
}
function FacilitySignouts({facilityId, signoutSummary, selectedSignoutDate, signoutDate}:FacilitySignoutsProps) {
    
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const dateFormat = claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0]?.value ?? configData.DEFAULT_DATE_FORMAT; 

    const initialState = {
        stateRef: [] as Reference[],
        selectedYear: new Date().getFullYear().toString(),
        selectedMonth: (new Date().getMonth() + 1).toString(),
        isLoading: false,
        signoutByMonth: [] as ProviderSignOutByMonthResponse[]
    }

    const {componentState, handleIndividualChange, handleMultipleChange} = useMultiState(initialState)

    const refService = useService(ReferenceService)
    const providerChatService = useService(ProviderChatService)

    const state = useMemo(()=>{
        return signoutSummary.find((state) => state.facilityResponses.some(facId => facId.facilityId === facilityId));
    },[facilityId])

    const facility = useMemo(()=>{
        return state?.facilityResponses?.find(f => f.facilityId === facilityId);
    },[facilityId])

    const fetchData = async() => {
        handleIndividualChange(true, 'isLoading')
        
        const res = await providerChatService.getSignoutByFacilityId(
            facilityId, 
            Number(componentState.selectedMonth), 
            Number(componentState.selectedYear), 
            userTimeZone);

        handleMultipleChange({
            signoutByMonth: res,
            isLoading: false
        })
    }

    useEffect(() => {
        fetchData()
    },[facilityId, componentState.selectedMonth, componentState.selectedYear, signoutSummary])

    useEffect(() => {
        (async () => {
            const ref = await refService.GetReferences()
            const stateRef = ref.filter(x => x.type === 'STATES')
            handleIndividualChange(stateRef, 'stateRef')
        })()
    }, [])

    return (
        <>
            <div className="facility-signout-header mt-2 d-flex justify-content-between ps-1 pe-1">
                <h5 className="fw-semibold">{facility?.facilityName}</h5>
                <h5 className="fw-semibold" style={{ color: '#2484E8' }}>{componentState.stateRef.find(x => x.id === Number(state?.state))?.text}</h5>
            </div>
            <CRow>
                <CCol>
                    <CFormSelect
                        onChange={(e) => {
                            handleIndividualChange(e.target.value, 'selectedMonth')
                            selectedSignoutDate(null)
                        }}
                        value={componentState.selectedMonth}
                        options={getRecentMonths()}
                    />
                </CCol>
                <CCol>
                    <CFormSelect
                        onChange={(e) => {
                            handleIndividualChange(e.target.value, 'selectedYear')
                            selectedSignoutDate(null)
                        }}
                        value={componentState.selectedYear}
                        options={getRecentYears()}
                    />
                </CCol>
            </CRow>
            {!componentState.isLoading ? <div className="mt-3 ps-2 pe-2 signout-facility-list">
                {componentState.signoutByMonth && componentState.signoutByMonth.length > 0 ? componentState.signoutByMonth.map((signout) => (
                    <div
                        className={`mb-2 card-category${signout.signOutDate === signoutDate ? "-current" : ""}`}
                        onClick={() => selectedSignoutDate(signout.signOutDate)}
                        key={moment.utc(signout.signOutDate).local().format(dateFormat)}
                    >
                        <CRow>
                            <CCol>
                                <div className="d-flex align-items-center">
                                    <div
                                        className="me-2"
                                        style={{
                                            width: '8px',
                                            height: '8px',
                                            backgroundColor: '#FF0000',
                                            borderRadius: '50%',
                                            flexShrink: 0,
                                            visibility: signout.totalUnread > 0 ? 'visible' : 'hidden'
                                        }}
                                    />
                                    <span className="fw-semibold">
                                        {moment.utc(signout.signOutDate).local().format(dateFormat)}
                                    </span>
                                </div>
                            </CCol>
                            <CCol>
                                <div className="d-flex justify-content-end">
                                    <span style={{ fontSize: '14px', opacity: '0.75' }}>{`(${signout.total})`}</span>
                                </div>
                            </CCol>
                        </CRow>
                    </div>
                )): <div>No items found</div>}
            </div> : <div className='d-flex justify-content-center mt-5'>
                <CSpinner color="primary" variant="grow" />
                <CSpinner color="secondary" variant="grow" />
                <CSpinner color="success" variant="grow" />
            </div>
            }
        </>
  )
}

export default FacilitySignouts