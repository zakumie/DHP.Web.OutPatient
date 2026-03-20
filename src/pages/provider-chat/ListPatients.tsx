import { CCol, CFormInput, CListGroup, CListGroupItem, CRow, CSpinner } from '@coreui/react-pro'
import { useMultiState } from 'hooks/useMultiState';
import { PatientTopicItem } from 'services/ProviderChatService';
import appsettings from 'appsettings';
import endpoints from '../../services/endpoints.json';
import { messagingHelper } from 'views/messaging/MessagingHelper';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { ChangeEvent, useEffect, useMemo, useRef } from 'react';
import configData from '../../config.json'
import person from '../../assets/images/avatars/default-person.png'
import { SelectOption } from 'components/form/SelectControl';

interface ListPatientsProps {
    selectedPatient: (patientId: string) => void,
    topicPatientItem: PatientTopicItem[],
    selectedPatientId: string,
    loadTopicPatientList: (pageNumber?: number, searchPhrase?: string, isResetData?: boolean, type?: string) => Promise<void>;
    type: string,
    currentPosition: number,
    setCurrentScrollPosition: (currentPosition: number) => void,
    isLoad: boolean
}
let userInputTimeout: number | undefined = undefined; 

function ListPatients({ selectedPatient, topicPatientItem, selectedPatientId, loadTopicPatientList, type, currentPosition, setCurrentScrollPosition, isLoad}: ListPatientsProps) {
    const avatarSize = 40;
    const initialState = {
        selectedId: selectedPatientId,
        updateTime: Date.now(),
        searchQuery: '' as string,
        searchPhrase: undefined as string | undefined,
        showFilter: false,
        facilityOptions: [] as SelectOption[],
        selectedFacilityId: '' as string,
        filteredTopicPatientItem: topicPatientItem as PatientTopicItem[], 
        selectedSortOption: '' as string
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
   
    const listContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        handleIndividualChange(topicPatientItem, 'filteredTopicPatientItem');
    }, [topicPatientItem]);
    useEffect(()=>{
        handleIndividualChange(selectedPatientId, 'selectedId');
    }, [selectedPatientId])
    const user = useSelector((state: RootState) => state.auth.user);
    const dateFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
        [user]
    );
    const timeFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
        [user]
    );


    const handleClick = (selectedId: string) => {
        handleIndividualChange(selectedId, 'selectedId')
        selectedPatient(selectedId)
    }

    useEffect(() => {
        const interval = setInterval(() => {
            handleIndividualChange(Date.now(), 'updateTime');
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const getTimeDisplay = (createdDate: string) => {
        return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, false, componentState.updateTime);
    };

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
            await loadTopicPatientList(1, searchPhrase, true, type);
        }, 500);
    };

    useEffect(() => {
        const facilityOptions = user.organizationpairs
            ? user.organizationpairs.map((org: any) => ({
                label: org.value,
                value: org.key,
            })) : [];
        handleIndividualChange(facilityOptions, "facilityOptions");
    },[user])

    const handleScroll = async () => {
        const container = listContainerRef.current;
        if (container) {
            const { scrollTop, scrollHeight, clientHeight } = container;
            if (scrollTop + clientHeight >= scrollHeight - 10) {
                setCurrentScrollPosition(scrollTop + clientHeight);
                await loadTopicPatientList(undefined, componentState.searchPhrase, undefined, type);
            }
        }
    };

    useEffect(() => {
        if (listContainerRef.current) {
            listContainerRef.current.scrollTop = currentPosition;
        }
    }, [topicPatientItem.length])

    useEffect(() => {
        const interval = setInterval(() => {
            handleIndividualChange(Date.now(), 'updateTime');
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const renderLastMessage = (item: PatientTopicItem, user: any) => {
        if (item.topics.filter(p => p.unreadCount > 0).length > 0) {
            return `${(item.topics.filter(p => p.unreadCount > 0).length).toString() + ' new notifications'}`
        }
        const lastTopic = item.topics.sort((a, b) => {
            return new Date(b.lastestDateMessage ?? 0).getTime() -
                new Date(a.lastestDateMessage ?? 0).getTime();
        })[0];

        return <>
            <span>{messagingHelper.getProvider(lastTopic?.senderId, lastTopic?.contacts, user.userid)}</span><span>{messagingHelper.renderText(lastTopic?.lastMessage, lastTopic?.contacts, user)}</span>
        </>
    }
    

    return (
        <div className='topic-list-patient-container'>
            <CRow>
                <CCol>
                    <CFormInput
                        placeholder="Search"
                        type="text"
                        value={componentState.searchQuery}
                        onChange={handleSearchChange}
                    />
                </CCol>
            </CRow>
            <div style={{ height: '80vh', overflowY: 'scroll', marginTop: 5 }} ref={listContainerRef} onScroll={handleScroll}>
                {!isLoad ?  <CListGroup className='provider-chat-topic-container'>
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
                                    <div
                                        style={{
                                            position: 'absolute',
                                            top: '50%',
                                            left: 4,
                                            transform: 'translateY(-50%)',
                                            backgroundColor: 'red',
                                            borderRadius: '50%',
                                            width: 8,
                                            height: 8,
                                        }}
                                        hidden={!item.topics.some(p => p.unreadCount > 0)}
                                    ></div>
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
                                        onError={(e: any) => {
                                            e.target.src = person;
                                            e.target.classList.add('patient-avatar-topic');
                                        }}
                                        alt={item.patientId}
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
                                            style={{ fontSize: '15px', color: componentState.selectedId === item.patientId  ? '#0070e4' : 'black' }}
                                        >
                                            {item.patientFirstName}, {item.patientLastName}
                                        </span>
                                        <span style={{ fontSize: '12px'}}>
                                            {getTimeDisplay(item.topics?.[0]?.lastestDateMessage ?? Date.now())}
                                        </span>
                                    </div>
                                    <div
                                        className='topic-facility-card mt-1 mb-1'
                                    >
                                        <span>{item.facilityName}</span>
                                    </div>
                                    <span>{renderLastMessage(item, user)}</span>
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

export default ListPatients