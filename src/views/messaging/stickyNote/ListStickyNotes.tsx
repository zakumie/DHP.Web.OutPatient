import { ChangeEvent, useCallback, useEffect, useMemo, useRef } from 'react'
import { SecondaryIconButton } from 'components/buttons/SecondaryIconButton'
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CFormInput, CRow } from '@coreui/react-pro';
import { ChatItem, providerChatService } from 'services/ProviderChatService';
import { ProviderChatView } from 'constants/enums';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { messagingHelper } from 'views/messaging/MessagingHelper';
import configData from '../../../config.json'
import TuneIcon from '@mui/icons-material/Tune';
import AddIcon from '@mui/icons-material/Add';
import NewStickyNoteModal from './NewStickyNoteModal';
import { useMultiState } from 'hooks/useMultiState';
import AvatarParticipant from 'pages/provider-chat/AvatarParticipant';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditStickyNoteModal from './EditDiscussionModal';
import { HasUserPermission } from 'helpers/GlobalHelper';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { DeleteModal } from 'components/modals/DeleteModal';
import { useTranslation } from 'react-i18next';

interface ListTopicsProps {
    topics?: ChatItem[]
    handleClickTopic?: (topicId: string) => void,
    view?: ProviderChatView,
    selectedStickyNoteId?: string
    patientId?: string,
    facilityId?: string,
    forceRefresh?: () => void,
    redirectStickyNote?: (id: string | null, isViewAll: boolean, type: number | null, patientId?: string | null) => void
}
const avatarProps = { width: 35, height: 35, color: 'black', backgroundColor: '#d5d8de', fontSize: 14, className: "text-truncate" };
function ListStickyNotes({ topics, view, patientId, facilityId, forceRefresh, redirectStickyNote }: ListTopicsProps) {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const dateFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
        [user]
    );
    const timeFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
        [user]
    );

    const canDeletePermission = useMemo(() => {
        return HasUserPermission(configData.PERMISSIONS.DELETE_TOPIC_OR_STICKYNOTE, globalInfo?.Permissions);
    }, [globalInfo?.Permissions])

    const canDelete = (topic: ChatItem) => {
        return user.userid === topic?.createdBy || (canDeletePermission && topic.physicianGroupId === user.orgid)
    }
    const isPatientChartView = view === ProviderChatView.PATIENT_CHART;

    const containerStyle = isPatientChartView
        ? { width: 300 }
        : undefined;

    const messageStyle = isPatientChartView
        ? {
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'block'
        }
        : {
            whiteSpace: 'pre-line'
        };
    const initialState = {
        showModal: false,
        updateTime: Date.now(),
        searchQuery: '' as string,
        showEdit: false,
        selectedNote: {} as ChatItem,
        filteredStickyNote: [] as ChatItem[],
        deleteConfirmVisible: false,
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const renderNavigateIcon = () => {
        return <NavigateNextIcon fontSize="small" style={{ color: '#000', width: '0.75em', height: '0.75em' }} />
    }

    const getTimeDisplay = (createdDate: string) => {
        return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, true, componentState.updateTime);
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
            const searchLower = componentState.searchQuery.trim().toLowerCase();

            const filtered = topics.filter((topic: ChatItem) => {
                const basicMatch =
                    topic.title?.toLowerCase().includes(searchLower) ||
                    topic.lastMessage?.toLowerCase().includes(searchLower);
                const contactMatch = topic.contacts?.filter(p => p.isOwner === true).some((c: any) => {
                    const fullName = `${c.firstName ?? ""} ${c.lastName ?? ""}`.toLowerCase();
                    return fullName.includes(searchLower);
                });
                return basicMatch || contactMatch;
            });
            handleIndividualChange(filtered, 'filteredStickyNote');
        } else {
            handleIndividualChange(topics, 'filteredStickyNote');
        }
    }, [topics, topics?.length, componentState.searchQuery]);

    useEffect(() => {
        const interval = setInterval(() => {
            handleIndividualChange(Date.now(), 'updateTime');
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (isPatientChartView) return;
        if (!containerRef.current) return;

        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(async entry => {
                    if (entry.isIntersecting) {
                        const topicId = entry.target.getAttribute('data-topic-id');
                        const topic = componentState.filteredStickyNote.find(t => t.id === topicId);
                        if (topic && !topic.recipientIds.includes(user.userid)) {
                            const data = {
                                id: topic?.id,
                                isRead: true
                            }
                            await providerChatService.markReadStikyNote(data);
                        }
                    }
                });
            },
            {
                root: containerRef.current,
                threshold: 0.3
            }
        );

        Object.values(itemRefs.current).forEach(el => {
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, [componentState.filteredStickyNote]);


    const getAuthor = useCallback((topic: ChatItem) => {
        const author = topic.contacts.find(x => x.id === topic.createdBy)
        return `${author.firstName} ${author.lastName}`
    }, [])

    const handleMarkRead = (topic: ChatItem) => {
        if (topic && !topic.recipientIds.includes(user.userid)) {
            const data = {
                id: topic?.id,
                isRead: true
            }
            providerChatService.markReadStikyNote(data).then();
        }
    }

    const handleDelete = (topic: ChatItem) => {
        handleMultipleChange({
            deleteConfirmVisible: true,
            selectedNote: topic
        })
    }

    const viewHeight = view === ProviderChatView.CHAT ? '74vh' : view === ProviderChatView.PATIENT_DETAIL ? '60vh' : '100%';

    return (
        <>
            {
                view !== ProviderChatView.PATIENT_CHART &&
                <>
                    <CRow className='mt-3'>
                        <CCol xs={view === ProviderChatView.CHAT ? 12 : 11}>
                            <CFormInput style={{ marginLeft: 2 }}
                                placeholder="Search"
                                type="text"
                                value={componentState.searchQuery}
                                onChange={handleSearchChange}
                            />
                        </CCol>
                        {/* <CCol xs={1} className="p-0 me-3">
                            <SecondaryIconButton
                                tooltipContent={""}
                                icon={renderFilterIcon()}
                                callback={() => { }}
                                showTooltip={false}
                            />
                        </CCol> */}
                        {
                            view === ProviderChatView.PATIENT_DETAIL && <CCol xs={1} className="p-0">
                                <SecondaryIconButton
                                    tooltipContent={""}
                                    icon={renderAddIcon()}
                                    callback={() => handleIndividualChange(true, 'showModal')}
                                    showTooltip={false}
                                />
                            </CCol>
                        }
                    </CRow>
                </>
            }
            <div ref={containerRef} style={{ height: '100%', overflow: 'scroll', overflowX: 'hidden', maxHeight: viewHeight }}>
                {componentState.filteredStickyNote && componentState.filteredStickyNote.sort((a, b) => {
                    return new Date(b.createdDate ?? 0).getTime() -
                        new Date(a.createdDate ?? 0).getTime();
                }).map((topic, index) => (
                    <>
                        <div className='topic-detail-post mb-2 mt-3' 
                            ref={el => (itemRefs.current[topic.id] = el)} 
                            key={`topic_${topic.id}_${index}`} 
                            style={{cursor: 'pointer'}}
                            onClick={() => {
                                handleMarkRead(topic)
                                redirectStickyNote && redirectStickyNote(topic.id, false, topic.type, patientId)
                                }}
                            data-topic-id={topic.id}
                        >
                            <div className='d-flex align-items-center justify-content-between'>
                                {!topic.recipientIds.includes(user.userid) && <div className='me-2' style={{
                                    width: '8px',
                                    height: '8px',
                                    backgroundColor: '#FF0000',
                                    borderRadius: '50%',
                                    zIndex: 1,
                                }} />
                                }
                                <div style={{ flex: 1 }} className='d-flex align-items-center'>
                                    <AvatarParticipant contact={messagingHelper.getContact(user, topic, topic?.createdBy)?.at(0)} {...avatarProps} />
                                    <h5 className='fw-semibold mx-2 mt-2'>{getAuthor(topic)}</h5>
                                </div>
                                <div className='d-flex align-items-center'>
                                    <span style={{ fontSize: '12px', marginRight: 5 }} >{getTimeDisplay(topic?.createdDate as string)}</span>
                                    {canDelete(topic) &&
                                        <div onClick={(event) => event.stopPropagation()}>
                                            <CDropdown variant="btn-group">
                                                <CDropdownToggle className="custom-dropdown-toggle" aria-label="options" variant="ghost" caret={false}>
                                                    <MoreVertIcon style={{ fontSize: "18px" }} />
                                                </CDropdownToggle>
                                                <CDropdownMenu>
                                                    {user.userid === topic?.createdBy && <CDropdownItem style={{ width: 'auto' }} onClick={() => {
                                                        handleMultipleChange({
                                                            showEdit: true,
                                                            selectedNote: topic
                                                        })
                                                    }}
                                                    >
                                                        Edit
                                                    </CDropdownItem>}
                                                    <CDropdownItem style={{ width: 'auto' }} onClick={() => handleDelete(topic)}>
                                                        Delete
                                                    </CDropdownItem>
                                                </CDropdownMenu>
                                            </CDropdown>
                                        </div>
                                    }
                                </div>
                            </div>
                            <div className='mt-2 topic-post-container' style={containerStyle}>
                                <h5 className='fw-semibold mt-2'>{topic.title}</h5>
                                <span style={messageStyle}>
                                    {topic.lastMessage}
                                </span>
                            </div>
                        </div>
                    </>
                ))}
            </div>
            {componentState.showEdit &&
                <EditStickyNoteModal
                    item={componentState.selectedNote}
                    visible={componentState.showEdit}
                    setVisible={(value) => handleIndividualChange(value, "showEdit")}
                    description={componentState.selectedNote?.lastMessage}
                />
            }
            <DeleteModal
                visible={componentState.deleteConfirmVisible}
                notificationMessage={t('directMessaging.notifications.deleteStickyNoteSuccess')}
                deleteFunction={providerChatService.deleteProviderChat}
                itemToDelete={componentState.selectedNote?.conversationId}
                callback={async () => forceRefresh?.()}
                deleteText={t('directMessaging.texts.confirmDeleteStickyNote')}
                deleteTitle={t('directMessaging.modals.confirmDeleteStickyNoteTitle')}
                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteConfirmVisible")}
            />
            <NewStickyNoteModal
                visible={componentState.showModal}
                setVisible={(value) => handleIndividualChange(value, 'showModal')}
                patientId={patientId}
                facilityId={facilityId}
                forceRefresh={forceRefresh}
            />
        </>
    )
}

export default ListStickyNotes