import { AppTabs, NewTabs } from 'components/tabs/AppTabs'
import { useMultiState } from 'hooks/useMultiState'
import { useEffect, useMemo } from 'react'
import { CCollapse, CFormCheck, CFormInput, CLoadingButton, CSpinner } from '@coreui/react-pro';
import { ProviderSignOutFacilityResponse, ProviderSignOutSummaryResponse } from 'services/ProviderChatService';
import { useService } from 'contexts/ServicesContext';
import ReferenceService, { Reference } from 'services/ReferenceService';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Badge } from '@mui/material';
import { ConfirmModal } from 'components/modals/ConfirmModal';
import { t } from 'i18next';

interface SignoutStatesProps {
    signoutSummary: ProviderSignOutSummaryResponse[],
    setFacilityId: (facilityId: string) => void,
    facilityId: string | null,
    clearNotifications: (selectedFacilities: string[]) => Promise<void>
    isLoading: boolean,
    isClearing: boolean
}

function SignoutStates({ signoutSummary, setFacilityId, facilityId, clearNotifications, isLoading, isClearing }: SignoutStatesProps) {
    const initialState = {
        activeTab: 2,
        count: 1,
        searchText: '',
        stateRef: [] as Reference[],
        expanded: [] as string[],
        selectedFacilities: [] as string[],
        selectedSignoutSummary: signoutSummary,
        selectedStates: [] as string[],
        clearNotificationVisible: false
    }

    const { componentState, handleIndividualChange } = useMultiState(initialState)

    const refService = useService(ReferenceService)

    const unreadCount = useMemo(() => {
        return componentState.count > 9 ? '9+' : componentState.count.toString();
    }, [componentState.count])

    const tabs = useMemo(() => {
        const tabLabels = [`Unread (${unreadCount})`, "All"]
        const changeActiveTab = (index: number) => {
            handleIndividualChange(index, 'activeTab');
        }
        return NewTabs(tabLabels, changeActiveTab);
    }, [unreadCount])

    useEffect(() => {
        (async () => {
            const ref = await refService.GetReferences()
            const stateRef = ref.filter(x => x.type === 'STATES')
            handleIndividualChange(stateRef, 'stateRef')
        })()
    }, [])

    const handleExpand = (stateId: string, currentIndex: number) => {
        const currentExpanded = [...componentState.expanded];
        const existingIndex = currentExpanded.findIndex(x => x === stateId);

        if (existingIndex > -1) {
            currentExpanded.splice(existingIndex, 1);
        } else {
            currentExpanded.push(stateId);
        }

        handleIndividualChange(currentExpanded, 'expanded');
    }

    const isExpanded = (stateId: string) => {
        return componentState.expanded.includes(stateId);
    }
    const getUnreadNotification = (signOutSummary: ProviderSignOutSummaryResponse) => {
        let count = signOutSummary.facilityResponses.reduce((acc, facility) => acc + facility.unreadCount, 0);

        if (count === 0) return null;

        return (
            <div style={{marginLeft: 20}}>
                <Badge badgeContent={count <= 99 ? count : '99+'} color="error"/>
            </div>
        );
    };
    const getUnreadNotificationFacility = (facility: ProviderSignOutFacilityResponse) => {
        let count = facility.unreadCount;

        if (count === 0) return null;

        return (
            <div style={{marginLeft: 20}}>
                <Badge badgeContent={count <= 99 ? count : '99+'} color="error"/>
            </div>
        );
    };
    useEffect(() => {
        let totalUnread = 0;
        signoutSummary.forEach(state => {
            state.facilityResponses.forEach(facility => {
                totalUnread += facility.unreadCount;
            });
        });
        handleIndividualChange(totalUnread, 'count');
    }, [signoutSummary])

    useEffect(() => {
        const search = componentState.searchText.toLowerCase();

        let filteredSummary = signoutSummary
            .map(state => {
                const stateName = componentState.stateRef.find(x => x.id === Number(state.state))?.text.toLowerCase() ?? "";
                const facilities = state.facilityResponses.filter(facility => {
                    const matchSearch =
                        !search ||
                        stateName.includes(search) ||
                        facility.facilityName.toLowerCase().includes(search);

                    const matchUnread =
                        componentState.activeTab !== 1 ||
                        facility.unreadCount > 0;

                    return matchSearch && matchUnread;
                });

                return {
                    ...state,
                    facilityResponses: facilities,
                };
            })
            .filter(state => state.facilityResponses.length > 0);

        handleIndividualChange(filteredSummary, 'selectedSignoutSummary');
        handleIndividualChange([], 'selectedStates');
    }, [
        componentState.activeTab,
        signoutSummary,
        handleIndividualChange,
    ]);
    useEffect(() => {
        const search = componentState.searchText.toLowerCase();
        let filteredSummary = signoutSummary
            .map(state => {
                const stateName = componentState.stateRef.find(x => x.id === Number(state.state))?.text.toLowerCase() ?? "";
                const facilities = state.facilityResponses.filter(facility => {
                    const matchSearch =
                        !search ||
                        stateName.includes(search) ||
                        facility.facilityName.toLowerCase().includes(search);

                    const matchUnread =
                        componentState.activeTab !== 1 ||
                        facility.unreadCount > 0;

                    return matchSearch && matchUnread;
                });

                return {
                    ...state,
                    facilityResponses: facilities,
                };
            })
            .filter(state => state.facilityResponses.length > 0);

        handleIndividualChange(filteredSummary, 'selectedSignoutSummary');
    }, [componentState.searchText])

    const handleSelectAll = () => {
        if (componentState.selectedStates.length === componentState.selectedSignoutSummary.length) {
            handleIndividualChange([], 'selectedStates');
            return;
        }
        const selectedState = componentState.selectedSignoutSummary.map(state => state.state);
        handleIndividualChange(selectedState, 'selectedStates');
    }
    const onCheckChange = (state: string, isChecked: boolean) => {
        let updatedSelectedStates = [...componentState.selectedStates];
        if (isChecked) {
            updatedSelectedStates.push(state);
        } else {
            updatedSelectedStates = updatedSelectedStates.filter(s => s !== state);
        }
        handleIndividualChange(updatedSelectedStates, 'selectedStates');
    }
    useEffect(() => {
        let selectedFacilities: string[] = [];
        componentState.selectedStates.forEach(state => {
            const facilities = signoutSummary.find(s => s.state === state)?.facilityResponses.map(f => f.facilityId) ?? [];
            selectedFacilities = [...selectedFacilities, ...facilities];
        });
        handleIndividualChange(selectedFacilities, 'selectedFacilities');
    }, [componentState.selectedStates])
    return (
        <>
            <AppTabs tabs={tabs} activeValue={componentState.activeTab} tabsClassName="modal-tabs" centered />
            <CFormInput
                className="app-form-input mt-2"
                type="text"
                placeholder='Search'
                value={componentState.searchText}
                onChange={(e) => handleIndividualChange(e.target.value, 'searchText')}
            />
            <div className='mt-3 d-flex align-items-center justify-content-between'>
                <div className='mr-2' onClick={() => { }} style={{ cursor: 'pointer' }}>
                    <span style={{ textDecoration: 'underline', color: '#2020F0' }} onClick={handleSelectAll}>{componentState.selectedStates.length === componentState.selectedSignoutSummary.length && componentState.selectedSignoutSummary.length > 0 ? 'Deselect All' : 'Select All'}</span>
                </div>
                <CLoadingButton
                    className="primary-button"
                    type="button"
                    loading={isClearing}
                    disabled={componentState.selectedFacilities.length === 0 || isClearing}
                    onClick={() => handleIndividualChange(true, "clearNotificationVisible")}
                >
                    {'Clear Notifications'}
                </CLoadingButton>
            </div>
            {!isLoading ? <div className='signout-states-containter mt-2'>
                {componentState.selectedSignoutSummary && componentState.selectedSignoutSummary.map((state, index) => (
                    <div key={state.state}>
                        <div className="signout-state-summary d-flex align-items-center justify-content-between ms-1"
                            style={{ cursor: "pointer", height:'4vh' }}
                            onClick={() => handleExpand(state.state, index)}
                        >
                            <div className="d-flex align-items-center">
                                <span onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                >
                                    <CFormCheck
                                        style={{ marginRight: '10px', fontSize: '14px', marginTop: 0 }}
                                        checked={componentState.selectedStates.includes(state.state)}
                                        onChange={(e) => { onCheckChange(state.state, e.target.checked); }}
                                    />
                                </span>
                                <h5
                                    className="fw-semibold mb-0"
                                    style={{ fontSize: '14px', lineHeight: '1' }}
                                >
                                    {componentState.stateRef.find(x => x.id === Number(state.state))?.text}
                                </h5>
                                {getUnreadNotification(state)}
                            </div>
                            <div
                                className="d-flex align-items-center"
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleExpand(state.state, index)}
                            >
                                {!isExpanded(state.state) ? <ArrowDropDownIcon /> : <ArrowDropUpIcon />}
                            </div>
                        </div>
                        <CCollapse visible={isExpanded(state.state)}>
                            <div className='facilities-list ps-2'>
                                {state.facilityResponses && state.facilityResponses.map((facility, facilityIndex) => (
                                    <div key={facility.facilityId} className={`d-flex card-category${facility.facilityId === facilityId ? "-current" : ""}`} onClick={() => setFacilityId(facility.facilityId)}>
                                        <span>{facility.facilityName}</span>
                                        {getUnreadNotificationFacility(facility)}
                                    </div>
                                ))}
                            </div>
                        </CCollapse>
                    </div>
                ))}
            </div> : <div className='d-flex justify-content-center mt-5'>
                <CSpinner color="primary" variant="grow" />
                <CSpinner color="secondary" variant="grow" />
                <CSpinner color="success" variant="grow" />
            </div>}
            <ConfirmModal
                confirmTitle={t("progressnote.modals.clearnotificationtitle")}
                confirmMessage={"Are you sure you want to clear notifications?"}
                handleVisible={(visible: boolean) => handleIndividualChange(visible, "clearNotificationVisible")}
                visible={componentState.clearNotificationVisible}
                cancelLabel={t("global.buttons.text.close")}
                okLabel={t("global.buttons.text.ok")}
                confirmFunction={() => clearNotifications?.(componentState.selectedFacilities)}
                okClassName="acknowledge-button"
            />
        </>
    )
}

export default SignoutStates