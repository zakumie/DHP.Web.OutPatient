import { CLoadingButton } from '@coreui/react-pro'
import TopicDetail from './TopicDetail';
import { useMultiState } from 'hooks/useMultiState';
import NewTopicModal from './NewTopicModal';
import ListTopics from './ListTopics';
import { ProviderChatType, ProviderChatView } from 'constants/enums';
import ProviderChatService, { ChatItem, ChatMessage, MessagesPagingModel, PatientTopicItem } from 'services/ProviderChatService';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import debounce from "@mui/material/utils/debounce";
import { useService } from 'contexts/ServicesContext';
import { RedirectToPatient } from 'helpers/MenuHelper';
import { KeyValuePair } from 'services/AdministrationService';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { useProviderChatContext } from './ProviderChatContext';
import { Reference } from 'services/ReferenceService';

interface PatientTopicsProps {
    patientTopicItem?: PatientTopicItem
    handleClickTopic: (topicId: string) => void
    topicDetail: ChatItem | null
    isTopicDetail: boolean,
    goBack: () => void
    forceRefresh: () => void,
    topicMessageReceived: ChatMessage | null,
    view: ProviderChatView,
    refSuffix: Reference[]
}

function PatientTopics({ patientTopicItem, isTopicDetail, handleClickTopic, topicDetail, goBack, forceRefresh, topicMessageReceived, view, refSuffix }: PatientTopicsProps) {
    const pageSize = 50;
    const user = useSelector((state: RootState) => state.auth.user);
    const claims = user?.claims;
    const globalInfo = useGlobalContext();
    const { signalRconnection } = useProviderChatContext();
    const [users, setUsers] = useState<any[]>([]);

    const initialState = {
        showModal: false,
        secureTopicMessages: [] as ChatMessage[],
        messagesPaging: { nextPage: 1, pageSize: pageSize, hasMoreData: true } as MessagesPagingModel,
        isLoadMore: false,
        topicMarkRead: null as any | null | undefined,
        updateTime: Date.now()
    }
    const { componentState, handleIndividualChange } = useMultiState(initialState);
    const providersCache = useRef<Record<string, any[]>>({});
    const providerChatService = useService(ProviderChatService);

    useEffect(() => {
        if (topicDetail?.id) {
            handleIndividualChange([], 'secureTopicMessages')
            loadTopicMessages(topicDetail.id, true, true);
        }
    }, [topicDetail?.id])

    useEffect(() => {
        if (topicMessageReceived && topicMessageReceived.providerChatId === topicDetail?.id) {
            const messages = [...componentState.secureTopicMessages];
            const index = messages.findIndex(m => m.id === topicMessageReceived.id);

            if (index >= 0) {
                messages[index] = topicMessageReceived;
            } else {
                messages.push(topicMessageReceived);
            }
            handleIndividualChange(messages, 'secureTopicMessages');
        }
    }, [topicMessageReceived]);

    useEffect(() => {
        if (patientTopicItem?.facilityId) {
            if (providersCache.current[patientTopicItem?.facilityId]?.length > 0) {
                setUsers(providersCache.current[patientTopicItem?.facilityId]);
                return;
            }
            setUsers([]);
            providerChatService.getProvidersByFacility(patientTopicItem?.facilityId, ProviderChatType.TOPIC).then((providers) => {
                providersCache.current[patientTopicItem?.facilityId] = providers;
                setUsers(providers)
            });
        }
    }, [patientTopicItem?.facilityId])


    const loadTopicMessages = async (topicId: string, isResetData: boolean, isScroll: boolean) => {
        if(!topicId) return;
        if (componentState.messagesPaging.hasMoreData || isResetData) {
            handleIndividualChange(true, 'isLoadMore')
            const pageNumber = isResetData ? 1 : componentState.messagesPaging.nextPage;
            const response = await providerChatService.getChatMessages(topicId, pageNumber, pageSize, topicDetail?.type);
            handleIndividualChange(false, 'isLoadMore')
            if (response) {
                if (!isResetData) {
                    handleIndividualChange([...componentState.secureTopicMessages, ...response.data], 'secureTopicMessages');
                } else {
                    handleIndividualChange(response.data, 'secureTopicMessages');
                }
                handleIndividualChange(response, 'messagesPaging');
            }
        }
    }
    useEffect(() => {
        const interval = setInterval(() => {
            handleIndividualChange(Date.now(), 'updateTime');
        }, 60000);
        if (!signalRconnection) return;
        const handleMarkRead = (message: string) => {
            try {
                const obj = JSON.parse(message);
                if (obj) handleIndividualChange(obj, 'topicMarkRead');
            } catch (err) {
                console.error("Invalid MarkReadChatMessage payload", err);
            }
        };
        signalRconnection?.on("MarkReadChatMessage", handleMarkRead);
        return () => {
            clearInterval(interval);
            signalRconnection?.off("MarkReadChatMessage", handleMarkRead);
        };
    }, [signalRconnection]);

    useEffect(() => {
        if (componentState.topicMarkRead) {
            const updatedMessages = componentState.secureTopicMessages ? [...componentState.secureTopicMessages] : [];

            const indexMessage = updatedMessages.findIndex(
                (message) => message.id === componentState.topicMarkRead.messageId
            );

            if (indexMessage !== -1) {
                const recipients = updatedMessages[indexMessage]?.providerChatMessagesRecipients;
                if (Array.isArray(recipients)) {
                    const indexRecipient = recipients.findIndex(
                        (recipient) =>
                            recipient.recipientId === componentState.topicMarkRead.recipientRead && !recipient.isRead
                    );

                    if (indexRecipient !== -1) {
                        updatedMessages[indexMessage].providerChatMessagesRecipients = recipients.map(
                            (recipient, idx) =>
                                idx === indexRecipient ? { ...recipient, isRead: true } : recipient
                        );
                        handleIndividualChange(updatedMessages, 'secureTopicMessages');
                    }
                }
            }
        }
    }, [componentState.topicMarkRead, componentState.secureTopicMessages]);

    const organizationpair: KeyValuePair = {
        key: patientTopicItem?.facilityId!,
        value: patientTopicItem?.facilityName!
    }

    return (
        <div className='list-topic-container p-1'>
            {view === ProviderChatView.CHAT &&
                <div className='d-flex align-items-center justify-content-between'>
                    <span onClick={() => {
                        RedirectToPatient(
                            patientTopicItem?.patientId!,
                            organizationpair,
                            patientTopicItem?.patientFirstName!,
                            patientTopicItem?.patientLastName!,
                            claims,
                            globalInfo,
                            "chart",
                            "patient/Chart",
                            "PatientChart"
                        );
                    }} className='fw-semibold' style={{ textDecoration: 'underline', color: '#0000EE', fontSize: '16px', cursor: 'pointer' }}>{patientTopicItem?.patientFirstName}, {patientTopicItem?.patientLastName}</span>
                    <div className='topic-facility-card mt-1'>
                        <span>{patientTopicItem?.facilityName}</span>
                    </div>
                    <CLoadingButton
                        className="btn-main ms-2"
                        type="submit"
                        onClick={() => handleIndividualChange(true, 'showModal')}
                    >
                        New Topic
                    </CLoadingButton>
                </div>
            }
            {
                topicDetail && isTopicDetail &&
                <TopicDetail topicDetail={topicDetail} goBack={goBack} topicMessageReceived={componentState.secureTopicMessages} updateTime={componentState.updateTime} users={users} view={view} loadMoreMessage={loadTopicMessages} refSuffix={refSuffix}/>
            }
            {
                !isTopicDetail && view === ProviderChatView.CHAT &&
                <ListTopics view={ProviderChatView.CHAT} topics={patientTopicItem?.topics ?? []} handleClickTopic={handleClickTopic} users={users} />
            }

            <NewTopicModal
                visible={componentState.showModal}
                setVisible={(value) => handleIndividualChange(value, 'showModal')}
                patientId={patientTopicItem?.patientId}
                facilityId={patientTopicItem?.facilityId}
                forceRefresh={forceRefresh}
            />

        </div>
    )
}

export default PatientTopics