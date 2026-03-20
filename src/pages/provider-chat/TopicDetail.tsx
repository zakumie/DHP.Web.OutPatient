import { useEffect, useMemo, useRef, } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { ChatItem, ChatMessage, getBadgeContributor, providerChatService } from 'services/ProviderChatService';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { CCardBody, CCol, CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle, CRow } from '@coreui/react-pro';
import { useMultiState } from 'hooks/useMultiState';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import configData from '../../config.json'
import AvatarParticipant from './AvatarParticipant';
import { messagingHelper } from 'views/messaging/MessagingHelper';
import { ProviderChatType, ProviderChatView } from 'constants/enums';
import ChatConversationInput from './ChatConversationInput';
import ChatConversationMessage from './ChatConversationMessage';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import AddParticipantButton from './AddParticipantButton';
import debounce from "@mui/material/utils/debounce";
import { Reference } from 'services/ReferenceService';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { HasUserPermission } from 'helpers/GlobalHelper';
import EditDiscussionModal from 'views/messaging/stickyNote/EditDiscussionModal';
import { DeleteModal } from 'components/modals/DeleteModal';
import { useTranslation } from 'react-i18next';
import OverflowToolTip from 'components/tooltip/OverflowTooltip';
interface TopicDetailProps {
    topicDetail?: ChatItem,
    goBack: () => void,
    topicMessageReceived: ChatMessage[],
    updateTime: number,
    users?: any[],
    view: ProviderChatView,
    loadMoreMessage: (id: string, isResetData: boolean, isScroll: boolean) => Promise<void>,
    refSuffix: Reference[]
}

const avatarProps = { width: 35, height: 35, color: 'black', backgroundColor: '#d5d8de', fontSize: 14, className: "text-truncate" };
const avatarContributorProps = { width: 20, height: 20, color: 'black', backgroundColor: '#d5d8de', fontSize: 10, className: "text-truncate" };

function TopicDetail({ topicDetail, goBack, topicMessageReceived, updateTime, users, view, loadMoreMessage, refSuffix }: TopicDetailProps) {
    const { t } = useTranslation();
    const globalInfo = useGlobalContext();
    const user = useSelector((state: RootState) => state.auth.user);
    const containerRef = useRef<HTMLDivElement>(null);
    const initialState = {
        inputRawMessage: '',
        facilityId: sessionStorage.getItem("sorgid") ?? undefined,
        sendingMessage: null as ChatMessage | null,
        isResolved: topicDetail?.isResolved ?? false,
        isMute: topicDetail?.isMute ?? false,
        showEditModal: false,
        deleteConfirmVisible: false,
    }

    const canDeletePermission = useMemo(() => {
        return HasUserPermission(configData.PERMISSIONS.DELETE_TOPIC_OR_STICKYNOTE, globalInfo?.Permissions);
    }, [globalInfo?.Permissions])

    const canAction = () => {
        return (canDeletePermission && topicDetail?.physicianGroupId === user.orgid) || topicDetail?.contacts.some(x => x.id === user?.userid && x.isDelete !== true)
    }

    const canDelete = () => {
        return (canDeletePermission && topicDetail?.physicianGroupId === user.orgid) || topicDetail?.contacts.find(x => x.id === user?.userid)?.isOwner
    }

    const canEdit = () => {
        return topicDetail?.contacts.find(x => x.id === user?.userid)?.isOwner
    }

    const manualUnreadRef = useRef(false);

    useEffect(() => {
        manualUnreadRef.current = false;
    }, [topicDetail?.id])

    useEffect(() => {
        handleIndividualChange(topicDetail?.isMute, "isMute");
    }, [topicDetail?.isMute])

    const { componentState, handleIndividualChange } = useMultiState(initialState)

    const dateFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
        [user]
    );
    const timeFormat = useMemo(
        () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
        [user]
    );

    const getTimeDisplay = (createdDate: string) => {
        return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, true, updateTime);
    };

    const getProviderInfo = (providerId: string) => {
        const provider = users && users.find(x => x.userid === providerId);
        if (!provider) return "";
        return `${provider.firstname} ${provider.lastname}`;
    }

    useEffect(() => {
        if (topicDetail && topicDetail.unreadCount > 0 && !manualUnreadRef.current) {
            const data = {
                id: topicDetail?.id,
                isRead: true
            }
            providerChatService.markReadChat(data).then();
        }
        if (manualUnreadRef.current) {
            manualUnreadRef.current = false;
        }
    }, [topicDetail?.id, topicDetail?.unreadCount])

    const author = useMemo(() => {
        const author = topicDetail?.contacts.find(x => x.id === topicDetail.createdBy)
        return `${author.firstName} ${author.lastName}`
    }, [topicDetail])

    const handleResolved = async () => {
        if (!topicDetail) return;
        const data = {
            isResolved: !componentState.isResolved,
            providerChatId: topicDetail?.id
        }
        const result = await providerChatService.resolvedTopic(data);
        if (result?.succeeded === true)
            handleIndividualChange(data.isResolved, 'isResolved');
    }
    const handleMute = async () => {
        if (!topicDetail) return;
        const data = {
            isMute: !componentState.isMute,
            providerChatId: topicDetail?.id,
            type: ProviderChatType.TOPIC
        }
        const result = await providerChatService.muteConversation(data);
    }

    const handleToggleRead = async () => {
        if (!topicDetail) return;
        const isCurrentlyRead = (topicDetail.unreadCount ?? 0) === 0;
        if (isCurrentlyRead) {
            manualUnreadRef.current = true;
        }
        const data = {
            id: topicDetail.id,
            isRead: !isCurrentlyRead
        }
        await providerChatService.markReadChat(data);
    }
    const handleScroll = debounce(async () => {
        const container = containerRef.current;
        if (container) {
            const { scrollTop, scrollHeight, clientHeight } = container;
            const isBottom = scrollTop + clientHeight >= scrollHeight - 10;
            if (isBottom) {
                await loadMoreMessage(topicDetail?.id ?? '', false, true);
            }
        }
    }, 100);


    const { visibleContributors, hiddenContributors } = useMemo(() => {
        const allContributors = topicDetail?.contacts.filter((x) => x.isContributor && x.isDelete !== true) || [];
        const MAX_VISIBLE_CONTRIBUTORS = 5;

        if (allContributors.length <= MAX_VISIBLE_CONTRIBUTORS) {
            return {
                visibleContributors: allContributors,
                hiddenContributors: []
            };
        }

        return {
            visibleContributors: allContributors.slice(0, MAX_VISIBLE_CONTRIBUTORS),
            hiddenContributors: allContributors.slice(MAX_VISIBLE_CONTRIBUTORS)
        };
    }, [topicDetail?.contacts]);

    const contributorNameTooltip = () => {
        return <div className='topic-contributors-tooltip'>
            {hiddenContributors.map((contributor) => (
                <div>{`${contributor.firstName} ${contributor.lastName}`}</div>
            ))}
        </div> 
    }

    const replies = useMemo(() =>
        topicMessageReceived?.slice(1).map(r => ({ ...r, isRenderFile: true })) ?? []
    , [topicMessageReceived]);

    const viewSelected = view === ProviderChatView.CHAT ? 'chat-card-topic' : 'patient-detail-card-topic';

    return (
        <div className='mt-2'>
            <div style={{ backgroundColor: "#051923" }} className='d-flex justify-content-between align-items-center p-3 topic-detail-header'>
                <div className='d-flex align-items-center'>
                    {view === ProviderChatView.CHAT &&
                        <span style={{ cursor: 'pointer' }} onClick={() => goBack()}>
                            <ArrowBackIcon style={{ color: '#fff' }} />
                        </span>
                    }
                    <h5 className='text-white mx-2 fw-semibold mt-2'>{topicDetail?.title}</h5>
                </div>
                <CRow className='align-items-center'>
                    <CCol md={3}>
                        <div style={{ visibility: topicDetail?.isMute ? 'visible' : 'hidden' }}>
                            <NotificationsOffIcon style={{ width: 30, height: 30, marginLeft: topicDetail?.isResolved ? 33 : 17, color: 'white' }} />
                        </div>
                    </CCol>

                    <CCol md={2}>
                        {topicDetail?.contacts.some(c => c.id === user.userid && !c.isDelete) && <AddParticipantButton className='topic-add-participant' chatItem={topicDetail} providerResponse={users} type={ProviderChatType.TOPIC} refSuffix={refSuffix} />}
                    </CCol>

                    <CCol md={5} className='d-flex justify-content-center'>
                        {getBadgeContributor(topicDetail?.contacts.find(x => x.id === user?.userid && x.isDelete !== true)?.isContributor, topicDetail?.contacts.find(x => x.id === user?.userid)?.isOwner)}
                        {topicDetail?.isResolved && <span
                            className='ms-2'
                            style={{
                                border: '1px solid transparent',
                                padding: '3px 5px',
                                fontWeight: '600',
                                borderRadius: '10px',
                                backgroundColor: '#E9FFF0',
                                color: '#279500'
                            }}
                        >
                            Resolved
                        </span>}
                    </CCol>
                    <CCol md={2}>
                        {canAction() &&
                            <CDropdown variant="btn-group">
                                <CDropdownToggle
                                    className="custom-dropdown-toggle"
                                    aria-label="options"
                                    variant="ghost"
                                    caret={false}
                                >
                                    <MoreVertIcon style={{ fontSize: "18px", color: '#fff' }} />
                                </CDropdownToggle>
                                <CDropdownMenu>
                                    {topicDetail?.contacts.find(x => x.id === user?.userid)?.isOwner && (
                                        <CDropdownItem style={{ width: 'auto' }} onClick={handleResolved}>
                                            {!componentState.isResolved ? 'Mark as Resolved' : 'Mark as Unresolved'}
                                        </CDropdownItem>
                                    )}
                                    {topicDetail?.contacts.some(x => x.id === user?.userid && x.isDelete !== true) &&
                                        <>
                                            <CDropdownItem style={{ width: 'auto' }} onClick={handleToggleRead}>
                                                {(topicDetail?.unreadCount ?? 0) > 0 ? 'Mark as Read' : 'Mark as Unread'}
                                            </CDropdownItem>
                                            <CDropdownItem style={{ width: 'auto' }} onClick={handleMute}>
                                                {!componentState.isMute ? 'Mute' : 'Unmute'}
                                            </CDropdownItem>
                                        </>
                                    }
                                    {canEdit() && 
                                        <CDropdownItem
                                            style={{ width: 'auto' }}
                                            onClick={() => handleIndividualChange(true, 'showEditModal')}>
                                            Edit
                                        </CDropdownItem>
                                    }
                                    {canDelete() && 
                                        <CDropdownItem
                                            style={{ width: 'auto' }}
                                            onClick={() => handleIndividualChange(true, 'deleteConfirmVisible')}>
                                            Delete
                                        </CDropdownItem>
                                    }
                                </CDropdownMenu>
                            </CDropdown>
                        }
                    </CCol>
                </CRow>
            </div>
            <CCardBody className={topicDetail?.type === ProviderChatType.TOPIC && !topicDetail?.contacts?.filter(p => !p.isDelete).map(p => p.id)?.includes(user.userid) ? 'chat-not-contributor-card-topic' : viewSelected} ref={containerRef} onScroll={handleScroll}>
                <div className='topic-detail-post'>
                    <div className='d-flex align-items-center justify-content-between'>
                        <div className='d-flex align-items-center'>
                            <AvatarParticipant contact={messagingHelper.getContact(user, topicDetail, topicDetail?.createdBy)?.at(0)} {...avatarProps} />
                            <h5 className='fw-semibold mx-2 mt-2'>{author}</h5>
                        </div>
                        <span style={{ fontSize: '12px', color: '#6B7A99' }} >{getTimeDisplay(topicDetail?.createdDate as string)}</span>
                    </div>
                    <div className='mt-2 topic-post-container'>
                        <span style={{ whiteSpace: 'pre-line' }}>{topicDetail?.description}</span>
                        <div className='mt-3'>
                            {(visibleContributors.length > 0 || hiddenContributors.length > 0) && (
                                <span style={{ color: '#6B7A99', fontSize: '12px' }}>Contributors</span>
                            )}
                            <div className='d-flex mt-2 align-items-center' style={{
                                maxWidth: '40vw',
                                whiteSpace: 'nowrap'
                            }}>
                                {visibleContributors.map((contact) => (
                                    <div key={contact.id} className='topic-contributor-avatar d-flex align-items-center me-3'>
                                        <AvatarParticipant contact={messagingHelper.getContact(contact.id, topicDetail, contact.id)?.at(0)} {...avatarContributorProps} />
                                        <span style={{ fontSize: "12px" }} className='ms-1 fw-semibold'>{contact.firstName} {contact.lastName}</span>
                                    </div>
                                ))}
                                {hiddenContributors.length > 0 && (
                                    <OverflowToolTip title={contributorNameTooltip()}>
                                        <span style={{ fontSize: "12px" }} className='fw-semibold'>+ {hiddenContributors.length} more</span>
                                    </OverflowToolTip>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                <div className='my-2'>
                    <h5 className='fw-semibold'>Replies ({replies.length})</h5>
                </div>
                <div className='topic-replies-container'>
                    {replies.map((reply) => {
                        return <div className='topic-reply-item mb-3' key={reply.id}>
                            <div className='d-flex align-items-center justify-content-between'>
                                <div className='d-flex align-items-center'>
                                    <AvatarParticipant contact={messagingHelper.getContact(reply.providerChatMessagesRecipients, topicDetail, reply.createdBy)?.at(0)} {...avatarProps} />
                                    <h5 className='ms-2 mt-2 fw-semibold'>{getProviderInfo(reply.createdBy)}</h5>
                                </div>
                                <span style={{ fontSize: '12px', color: '#6B7A99' }}>{getTimeDisplay(reply.createdDate as string)}</span>
                            </div>
                            <div className='topic-detail-replies pt-2'>
                                <ChatConversationMessage message={reply} chatItem={topicDetail} isQuote={false} level={0} updateTime={updateTime} users={users} />
                            </div>
                        </div>
                    })}
                </div>
            </CCardBody>
            <ChatConversationInput
                getTimeDisplay={getTimeDisplay}
                chatItem={topicDetail}
                title={topicDetail?.title ?? ""}
                selectedProvider={[]}
                type={ProviderChatType.TOPIC}
                updateSendingMessage={(chatMessage: ChatMessage | null) => handleIndividualChange(chatMessage, 'sendingMessage')}
                users={users ?? []}
                refSuffix={refSuffix}
            />
            {componentState.showEditModal && <EditDiscussionModal item={topicDetail} visible={componentState.showEditModal} setVisible={(value) => handleIndividualChange(value, "showEditModal")} description={topicDetail?.description}/>}
            <DeleteModal
                visible={componentState.deleteConfirmVisible}
                notificationMessage={t('directMessaging.notifications.deleteTopicSuccess')}
                deleteFunction={providerChatService.deleteProviderChat}
                itemToDelete={topicDetail?.conversationId}
                callback={async () => goBack?.()}
                deleteText={t('directMessaging.texts.confirmDeleteTopic')}
                deleteTitle={t('directMessaging.modals.confirmDeleteTopicTitle')}
                handleVisible={(bool: boolean) => handleIndividualChange(bool, "deleteConfirmVisible")}
            />
        </div>
    )
}

export default TopicDetail