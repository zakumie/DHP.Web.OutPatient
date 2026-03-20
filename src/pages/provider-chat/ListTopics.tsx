import { ChangeEvent, useEffect, useMemo } from 'react'
import { SecondaryIconButton } from 'components/buttons/SecondaryIconButton'
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import BubbleChartOutlinedIcon from '@mui/icons-material/BubbleChartOutlined';
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CFormInput, CListGroup, CListGroupItem, CRow, CSpinner, CTooltip } from '@coreui/react-pro';
import { ChatItem, getBadgeContributor, providerChatService } from 'services/ProviderChatService';
import { ProviderChatView } from 'constants/enums';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import configData from '../../config.json'
import { messagingHelper } from 'views/messaging/MessagingHelper';
import TuneIcon from '@mui/icons-material/Tune';
import AddIcon from '@mui/icons-material/Add';
import NewTopicModal from './NewTopicModal';
import CheckIcon from '@mui/icons-material/Check';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import { useMultiState } from 'hooks/useMultiState';
import { GridMoreVertIcon } from '@mui/x-data-grid';
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useGlobalContext } from 'hooks/useCustomContexts';
import EditDiscussionModal from 'views/messaging/stickyNote/EditDiscussionModal';
import { DeleteModal } from 'components/modals/DeleteModal';
import { useTranslation } from 'react-i18next';

interface ListTopicsProps {
    topics?: ChatItem[]
    handleClickTopic?: (topicId: string) => void,
    view?: ProviderChatView,
    users?: any[],
    patientId?: string
    facilityId?: string,
    selectedTopicId?: string
    forceRefresh?: () => void,
    redirectTopic?: (id: string | null, isViewAll: boolean, type: number | null, patientId?: string | null) => void
    isLoad?: boolean
}
function ListTopics({ topics, handleClickTopic, view, users, patientId, facilityId, selectedTopicId, forceRefresh, redirectTopic, isLoad }: ListTopicsProps) {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);
    const dateFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
        [user]
    );
    const timeFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
        [user]
    );

    const initialState = {
        showModal: false,
        updateTime: Date.now(),
        searchQuery: '' as string,
        filteredTopic: [] as ChatItem[],
        selectedTopic: undefined as ChatItem | undefined,
        showEdit: false,
        deleteConfirmVisible: false
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const canDeletePermission = useMemo(() => {
        return HasUserPermission(configData.PERMISSIONS.DELETE_TOPIC_OR_STICKYNOTE, globalInfo?.Permissions);
    },[globalInfo?.Permissions])

    const canDelete = (topic: ChatItem) => {
        return (canDeletePermission && topic.physicianGroupId === user.orgid) || topic.createdBy === user.userid
    }

    const renderNavigateIcon = () => {
        return <NavigateNextIcon fontSize="small" style={{ color: '#000', width: '0.75em', height: '0.75em' }} />
    }

    const getTimeDisplay = (createdDate: string) => {
        return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, false, componentState.updateTime);
    };

    const renderFilterIcon = () => {
        return <TuneIcon fontSize="small" style={{ color: '#000', width: '0.75em', height: '0.75em' }} />
    }

    const renderAddIcon = () => {
        return <AddIcon fontSize="small" style={{ color: '#249304', width: '0.75em', height: '0.75em' }} />
    }

    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
       handleIndividualChange(e.target.value, 'searchQuery')
    };

    useEffect(() => {
        if (!topics) return;
        if (componentState.searchQuery.trim()) {
            const filtered = topics.filter((topic: ChatItem) => {
                const searchLower = componentState.searchQuery.toLowerCase();
                return topic.title?.toLowerCase().includes(searchLower);
            });
            handleIndividualChange(filtered, 'filteredTopic');
        } else {
            handleIndividualChange(topics, 'filteredTopic');
        }
    }, [topics, topics?.length, componentState.searchQuery]);
 

    useEffect(() => {
        const interval = setInterval(() => {
            handleIndividualChange(Date.now(), 'updateTime');
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const listViewTopic = useMemo(()=> {
        switch(view) {
            case ProviderChatView.PATIENT_CHART: return 8;
            case ProviderChatView.PATIENT_DETAIL: return 10;
            default: return 11;
        }
    },[view])

    const handleDelete = (topic: ChatItem) => {
        handleMultipleChange({
            deleteConfirmVisible: true,
            selectedTopic: topic
        })
    }

    const viewSelected = view === ProviderChatView.CHAT ? 'chat-list-topic' : view === ProviderChatView.PATIENT_DETAIL ? 'patient-detail-list-topic' : '' ;

    return (
        <>
            {
                view === ProviderChatView.PATIENT_DETAIL &&
                <>
                    <CRow className='mb-3'>
                        <CCol md={12} className='d-flex justify-content-between'>
                            <CFormInput style={{ marginLeft: 2 }}
                                placeholder="Search"
                                type="text"
                                value={componentState.searchQuery}
                                onChange={handleSearchChange}
                            />
                            <div className='ms-1'>
                                <SecondaryIconButton
                                    tooltipContent={""}
                                    icon={renderAddIcon()}
                                    callback={() => handleIndividualChange(true, 'showModal')}
                                    showTooltip={false}
                                />
                            </div>
                        </CCol>
                    </CRow>
                </>
            }
            {!isLoad ? <div className={viewSelected}>
                {componentState.filteredTopic.sort((a, b) => {
                    return new Date(b.lastestDateMessage ?? 0).getTime() -
                        new Date(a.lastestDateMessage ?? 0).getTime();
                }).map((topic, index) => {
                    return <CRow key={topic.id} className='align-items-center topic-item mb-1'>
                        <CCol md={view !== ProviderChatView.CHAT ? 12 : 10}>
                            <CListGroup>
                                <CListGroupItem
                                    key={index}
                                    style={{
                                        marginLeft: view === ProviderChatView.PATIENT_CHART ? 0 : 2,
                                        border: 'none',
                                        padding: 10,
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => {
                                        handleClickTopic && handleClickTopic(topic.id)
                                        redirectTopic && redirectTopic(selectedTopicId ?? topic.id, false, topic.type, patientId)
                                    }}
                                    className={`justify-content-between align-items-center 
                                    ${view === ProviderChatView.PATIENT_DETAIL ? 'email-item' : ''} 
                                    ${selectedTopicId === topic.id && view === ProviderChatView.PATIENT_DETAIL ? 'direct-message-selected' : ''}`}
                                >
                                    <CRow>
                                        <CCol md={view !== ProviderChatView.CHAT ? 2 : 1}>
                                            {topic.unreadCount > 0 && <div className={`topic-notification-node ${view !== ProviderChatView.CHAT && 'ms-2'} ${topic.isResolved ? 'has-both' : ''}`}></div>}
                                            {topic.isResolved && <div className={`topic-resolved ${topic.unreadCount > 0 ? 'has-both' : ''}`}>
                                                <CheckIcon style={{ color: '#279500' }} />
                                            </div>}
                                            <div className='chat-icon-containter ms-3'>
                                                <div className='chat-icon-inner'>
                                                    {topic.isMute ? <NotificationsOffIcon style={{ width: 30, height: 30, opacity: 0.5 }} /> : <BubbleChartOutlinedIcon />}
                                                </div>
                                            </div>
                                        </CCol>
                                        <CCol md={listViewTopic}>
                                            <div className='ms-2' style={{ flex: 1 }}>
                                                <div className={`list-topic-name d-flex align-items-center justify-content-between`}>
                                                    <div>
                                                        <CTooltip content={topic.title}>
                                                            <span className='fw-semibold topic-review-title' style={{ maxWidth: view === ProviderChatView.PATIENT_CHART ? '4vw' : view === ProviderChatView.PATIENT_DETAIL ? '6vw' : '28vw' }}>{topic.title}</span>
                                                        </CTooltip>
                                                        {getBadgeContributor(topic.contacts.find(x => x.id === user?.userid && x.isDelete !== true)?.isContributor, topic?.contacts.find(x => x.id === user?.userid)?.isOwner, view)}

                                                    </div>
                                                    <div>
                                                        <span style={{ fontSize: '12px' }}>
                                                            {getTimeDisplay(topic.lastestDateMessage)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className='topic-review-message' style={{ maxWidth: view === ProviderChatView.CHAT ? "35vw" : view === ProviderChatView.PATIENT_CHART ? "14vw" : "100%" }}>
                                                    <span>{messagingHelper.getProvider(topic.senderId, topic.contacts, user.userid)}</span>{users && messagingHelper.renderText(topic.lastMessage, users, user)}
                                                </span>
                                            </div>
                                        </CCol>
                                        {(canDelete(topic) && view === ProviderChatView.PATIENT_CHART) && <CCol md={2}>
                                            <div onClick={(event) => event.stopPropagation()}>
                                                <CDropdown variant="btn-group">
                                                    <CDropdownToggle
                                                        className="custom-dropdown-toggle"
                                                        aria-label="options"
                                                        variant="ghost"
                                                        caret={false}
                                                    >
                                                        <GridMoreVertIcon style={{ fontSize: "18px" }} />
                                                    </CDropdownToggle>
                                                    <CDropdownMenu>
                                                        {topic?.contacts.find(x => x.id === user?.userid)?.isOwner && <CDropdownItem
                                                            style={{ width: 'auto' }}
                                                            onClick={() => handleMultipleChange({
                                                                showEdit: true,
                                                                selectedTopic: topic
                                                            })}
                                                        >
                                                            Edit
                                                        </CDropdownItem>}
                                                        <CDropdownItem
                                                            style={{ width: 'auto' }}
                                                            onClick={() => handleDelete(topic)}
                                                        >
                                                            Delete
                                                        </CDropdownItem>
                                                    </CDropdownMenu>
                                                </CDropdown>
                                            </div>
                                        </CCol>}
                                    </CRow>
                                </CListGroupItem>
                            </CListGroup>
                        </CCol>
                        {
                            view === ProviderChatView.CHAT && <CCol md={2}>
                                <SecondaryIconButton
                                    tooltipContent={`View Topic`}
                                    icon={renderNavigateIcon()}
                                    callback={() => handleClickTopic && handleClickTopic(topic.id)}
                                    showTooltip={false}
                                />
                            </CCol>
                        }
                    </CRow>
                })}
            </div> : <div style={{ alignContent: "center" }}>
                <CSpinner color="primary" variant="grow" />
                <CSpinner color="secondary" variant="grow" />
                <CSpinner color="success" variant="grow" />
            </div>
            }
            
            {componentState.showEdit && <EditDiscussionModal item={componentState.selectedTopic} visible={componentState.showEdit} setVisible={(value) => handleIndividualChange(value, "showEdit")} description={componentState.selectedTopic?.description}/>}

            {view === ProviderChatView.PATIENT_DETAIL &&
                <NewTopicModal
                    visible={componentState.showModal}
                    setVisible={(value) => handleIndividualChange(value, 'showModal')}
                    patientId={patientId}
                    facilityId={facilityId}
                    forceRefresh={forceRefresh}
                />
            }
            
            <DeleteModal
                visible={componentState.deleteConfirmVisible}
                notificationMessage={t('directMessaging.notifications.deleteTopicSuccess')}
                deleteFunction={providerChatService.deleteProviderChat}
                itemToDelete={componentState.selectedTopic?.conversationId}
                callback={async () => forceRefresh?.()}
                deleteText={t('directMessaging.texts.confirmDeleteTopic')}
                deleteTitle={t('directMessaging.modals.confirmDeleteTopicTitle')}
                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteConfirmVisible")}
            />
        </>
    )
}

export default ListTopics