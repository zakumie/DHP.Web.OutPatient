import { CCol, CFormInput, CListGroup, CListGroupItem, CRow, CSpinner } from '@coreui/react-pro'
import appsettings from 'appsettings';
import { useMultiState } from 'hooks/useMultiState';
import { PatientTopicItem } from 'services/ProviderChatService';
import endpoints from '../../../services/endpoints.json';
import person from '../../../assets/images/avatars/default-person.png'
import { ChangeEvent, useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { userSelector } from 'selectors/rootSelectors';
import { SelectOption } from 'components/form/SelectControl';
import { SxProps } from '@mui/material';
import { messagingHelper } from '../MessagingHelper';
import configData from '../../../config.json'

interface ListPatientsProps {
    selectedPatient: (patientId: string) => void,
    topicPatientItem: PatientTopicItem[],
    loadStickyNotePatientList: (pageNumber?: number, searchPhrase?: string, isResetData?: boolean, type?: string) => Promise<void>;
    type: string,
    currentSelectedPatientId?: string | null,
    currentPosition: number,
    setCurrentScrollPosition: (currentPosition: number) => void,
    isLoad: boolean,
}
let userInputTimeout: number | undefined = undefined;
function ListStickyNotePatients({selectedPatient, topicPatientItem, loadStickyNotePatientList, type, currentSelectedPatientId, currentPosition, setCurrentScrollPosition, isLoad }: ListPatientsProps) {
    const user = useSelector(userSelector)
    const avatarSize = 40
    const initialState = {
        selectedId: currentSelectedPatientId,
        searchQuery: '' as string,
        searchPhrase: undefined as string | undefined,
        showFilter: false,
        facilityOptions: [] as SelectOption[],
        selectedFacilityId: '' as string,
        selectedSortOption: '' as string,
        filteredTopicPatientItem: topicPatientItem as PatientTopicItem[],
        updateTime: Date.now(),
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const listContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        handleIndividualChange(topicPatientItem, 'filteredTopicPatientItem');
    }, [topicPatientItem]);

    const dateFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
        [user]
    );

    const timeFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
        [user]
    );

    useEffect(() => {
        const interval = setInterval(() => {
            handleIndividualChange(Date.now(), 'updateTime');
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const facilityOptions = user.organizationpairs
            ? user.organizationpairs.map((org: any) => ({
                label: org.value,
                value: org.key,
            })) : [];
        handleIndividualChange(facilityOptions, "facilityOptions");
    }, [user])
    useEffect(()=>{
            handleIndividualChange(currentSelectedPatientId, 'selectedId');
        }, [currentSelectedPatientId])
    const handleClick = (selectedId: string) => {
        handleIndividualChange(selectedId, 'selectedId')
        selectedPatient(selectedId)
    }

    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleMultipleChange({
            searchQuery: e.target.value,
            searchPhrase: e.target.value,
        })
        searchChange(e.target.value)
    };

    const searchChange = async (searchPhrase?: string): Promise<void> => {
        if (userInputTimeout) {
            clearTimeout(userInputTimeout);
            userInputTimeout = undefined;
        }
        userInputTimeout = window.setTimeout(async () => {
            await loadStickyNotePatientList(1, searchPhrase, true, type);
        }, 500);
    };
    const handleResetFilter = () => {
        handleMultipleChange({
            selectedFacilityId: '',
            filteredTopicPatientItem: topicPatientItem,
            showFilter: false
        });
    }

    const sortPatients = (patients: PatientTopicItem[], sortOption: string): PatientTopicItem[] => {
        const sorted = [...patients];

        switch (sortOption) {
            case 'unread':
                return sorted.sort((a, b) => {
                    const aHasUnread = a.topics.some(t => t.unreadCount > 0);
                    const bHasUnread = b.topics.some(t => t.unreadCount > 0);
                    if (aHasUnread && !bHasUnread) return -1;
                    if (!aHasUnread && bHasUnread) return 1;
                    return 0;
                });

            case 'asc':
                return sorted.sort((a, b) => {
                    const nameA = `${a.patientLastName}, ${a.patientFirstName}`.toLowerCase();
                    const nameB = `${b.patientLastName}, ${b.patientFirstName}`.toLowerCase();
                    return nameB.localeCompare(nameA);
                });

            case 'desc':
                return sorted.sort((a, b) => {
                    const nameA = `${a.patientLastName}, ${a.patientFirstName}`.toLowerCase();
                    const nameB = `${b.patientLastName}, ${b.patientFirstName}`.toLowerCase();
                    return nameA.localeCompare(nameB);
                });

            default:
                return sorted;
        }
    };
    
    const handleScroll = async () => {
        const container = listContainerRef.current;
        if (container) {
            const { scrollTop, scrollHeight, clientHeight } = container;
            if (scrollTop + clientHeight >= scrollHeight - 10) {
                setCurrentScrollPosition(scrollTop + clientHeight);
                await loadStickyNotePatientList(undefined, componentState.searchPhrase, undefined, type);
            }
        }
    };

    useEffect(() => {
        if (listContainerRef.current) {
            listContainerRef.current.scrollTop = currentPosition;
        }
    }, [topicPatientItem.length])

    const renderLastMessage = (item: PatientTopicItem, user: any) => {
        if (item.topics.filter(p => !p.recipientIds.includes(user.userid)).length > 0) {
            return `${(item.topics.filter(p => !p.recipientIds.includes(user.userid)).length).toString() + ' new notifications'}`
        }
        const lastStickyNote = item.topics.sort((a, b) => {
            return new Date(b.lastestDateMessage ?? 0).getTime() -
                new Date(a.lastestDateMessage ?? 0).getTime()
        })[0];

        return <>
             <span>{messagingHelper.getProvider(lastStickyNote?.senderId, lastStickyNote?.contacts, user.userid)}</span><span>{messagingHelper.renderText(lastStickyNote?.lastMessage, lastStickyNote?.contacts, user)}</span>
        </>
    }

      const getTimeDisplay = (createdDate: string) => {
            return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, false, componentState.updateTime);
    };

    return (
        <div className='topic-list-patient-container'>
            <CRow>
                <CCol>
                    <CFormInput //style={{ marginLeft: 2 }}
                        placeholder="Search"
                        type="text"
                        value={componentState.searchQuery}
                        onChange={handleSearchChange}
                    />
                </CCol>
            </CRow>
            <div style={{ height: '80vh', overflowY: 'scroll', marginTop: 5 }} ref={listContainerRef} onScroll={handleScroll}>
                {!isLoad ? <CListGroup className='provider-chat-topic-container'>
                    {topicPatientItem.sort((a, b) => {
                        const aLatestDate = Math.max(...a.topics.map(t => new Date(t.lastestDateMessage || 0).getTime()));
                        const bLatestDate = Math.max(...b.topics.map(t => new Date(t.lastestDateMessage || 0).getTime()));
                        return bLatestDate - aLatestDate;
                    }).map((item, index) => (
                        <CListGroupItem
                            key={index}
                            style={{ marginLeft: 2, border: 'none' }}
                            onClick={() => handleClick(item.patientId)}
                            className={`justify-content-between 
                                        align-items-center 
                                        email-item ${componentState.selectedId === item.patientId ? 'direct-message-selected' : ''}`}
                        >
                            <CRow>
                                <CCol md={2} style={{ display: 'flex', alignItems: 'center' }}>
                                    {item.topics.filter(p => !p.recipientIds.includes(user.userid)).length > 0 && <div style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: 4,
                                        transform: 'translateY(-50%)',
                                        backgroundColor: 'red',
                                        borderRadius: '50%',
                                        width: 8,
                                        height: 8,
                                    }} />
                                    }
                                    <img style={{
                                        position: 'relative',
                                        width: avatarSize,
                                        height: avatarSize,
                                        minHeight: avatarSize,
                                        minWidth: avatarSize,
                                        borderRadius: '50%',
                                        padding: '2px',
                                        backgroundColor: '#d5d8de',
                                        display: 'flex',
                                        alignItems: 'center',
                                        overflow: 'hidden',
                                        justifyContent: 'center',
                                    }}
                                        src={`${appsettings.API_URL}${endpoints.GETPERSONPHOTO_URL}/${item.patientId}`}
                                        alt={`${item.patientId}`}
                                        onError={(e: any) => {
                                            e.target.src = person;
                                            e.target.classList.add('patient-avatar-topic');
                                        }}
                                    ></img>
                                </CCol>
                                <CCol
                                    md={10}
                                    style={{
                                        display: 'block',
                                        paddingLeft: '0px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    <div className='d-flex justify-content-between'>
                                        <span
                                            className="bold"
                                            style={{ fontSize: '15px', color: componentState.selectedId === item.patientId ? '#0070e4' : 'black' }}
                                        >
                                            {item.patientFirstName}, {item.patientLastName}
                                        </span>
                                        <span style={{ fontSize: '12px' }}>
                                            {getTimeDisplay(item.topics?.[0]?.lastestDateMessage ?? Date.now())}
                                        </span>
                                    </div>
                                    <div
                                        className='topic-facility-card mt-1 mb-1'
                                    >
                                        <span>{item.facilityName}</span>
                                    </div>
                                    <span>{renderLastMessage(item, user)}
                                    </span>
                                </CCol>
                            </CRow>
                        </CListGroupItem>
                    ))}

                </CListGroup> 
                :
                    <div style={{ alignContent: "center" }}>
                        <CSpinner color="primary" variant="grow" />
                        <CSpinner color="secondary" variant="grow" />
                        <CSpinner color="success" variant="grow" />
                    </div>
                }
                
            </div>
        </div>
    )
}

export default ListStickyNotePatients