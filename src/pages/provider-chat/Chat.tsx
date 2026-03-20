import { CCard, CCardBody, CCol, CRow } from "@coreui/react-pro"
import { useMultiState } from "hooks/useMultiState";
import { t } from "i18next";
import { useCallback, useEffect, useRef } from "react";
import { Badge, Grid } from "@mui/material";
import { ChatItem, ChatMessage, NavigateContainer, NavigateTabs, PatientTopicItem, providerChatService, ProviderSignOutSummaryResponse } from "../../services/ProviderChatService";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import secureMessage from "../../assets/images/provider-chat/secure-message.png"
import { IMenuItem } from "helpers/MenuHelper";
import { chatProviderItemId } from "constants/globalConstants";
import ChatConversation from "./ChatConversation";
import ListChatConversation from "./ListChatConversation";
import { ProviderResponse } from "services/ProviderService";
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import BubbleChartOutlinedIcon from '@mui/icons-material/BubbleChartOutlined';
import ListPatients from "./ListPatients";
import PatientTopics from "./PatientTopics";
import { ProviderChatType, ProviderChatView } from "constants/enums";
import ListStickyNotePatients from "views/messaging/stickyNote/ListStickyNotePatients";
import PatientStickyNotes from "views/messaging/stickyNote/PatientStickyNotes";
import ListTopics from "./ListTopics";
import ListStickyNotes from "views/messaging/stickyNote/ListStickyNotes";
import { useProviderChatContext } from "./ProviderChatContext";
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import { KeyValuePair } from "services/AdministrationService";
import ReferenceService, { Reference } from "services/ReferenceService";
import { useService } from "contexts/ServicesContext";
import configData from '../../config.json'
import SignoutStates from "views/messaging/signouts/SignoutStates";
import axios, { CancelTokenSource } from "axios";
import FacilitySignouts from "views/messaging/signouts/FacilitySignouts";
import SignoutReport from "views/messaging/signouts/SignoutReport";

export const EMAIL_CONTACT_LIST = "email_contact_list";
export const RECIPIENT_LIST = "recipient_list";
interface ProviderChatProps {
    view: ProviderChatView,
    patientId?: string,
    orgId?: string
}

export default function ProviderChatPage({ view = ProviderChatView.CHAT, patientId, orgId }: ProviderChatProps) {
    const pageSize = 20;
    const directMessageSelector = (state: RootState) => state.auth.activeTabs[state.auth.activeTabs.map((item: IMenuItem) => item.item.entityid).indexOf(chatProviderItemId)];
    const directMessageTab: IMenuItem = useSelector(directMessageSelector);
    const defaultPaging = {
        hasMoreData: true as boolean,
        pageNumber: 1 as number,
        pageSize: pageSize as number,
    }

    const defaultTopicPaging = {
        hasMoreData: true as boolean,
        pageNumber: 1 as number,
        pageSize: pageSize as number,
    }

    const defaultStickyPaging = {
        hasMoreData: true as boolean,
        pageNumber: 1 as number,
        pageSize: pageSize as number,
    }

    const { signalRconnection } = useProviderChatContext();

    const ignoreCacheKey = `__ignoreCache_PatientDetail_${patientId}_${orgId}`

    const cancelTokenRef = useRef<CancelTokenSource>();

    const initialState = {
        activeTab: view === ProviderChatView.PATIENT_DETAIL ? 2 : null,
        //CHAT
        searchPhrase: '' as string,
        newChat: false as boolean,
        isLoadProviderChat: false as boolean,
        chats: [] as ChatItem[],
        totalChats: 0 as number,
        providerChatId: null as string | null,
        chatCreateReturn: null as any | ChatItem,
        providerChatMessageReceived: null as ChatMessage | null,
        createProviderChat: {} as ChatItem,
        providerChatPaging: defaultPaging,
        currentProviderChatScrollPosition: 0 as number,
        itemChatUpdate: {} as any,
        removeChatId: null as string | null,
        addChatId: null as string | null,
        conversationCreateReturn: null as any | ChatItem,
        providerResponse: [] as ProviderResponse[],
        orgId: (sessionStorage.getItem("sorgid") ?? '') as string,
        notificationRecieved: {} as any,
        chatUnreadCount: 0 as number,
        //TOPIC
        selectedPatientId: "",
        selectedTopic: null as ChatItem | null,
        isTopicDetail: false,
        selectedStickyNote: null as ChatItem | null,
        isLoadTopic: false,
        isLoadStickyNote: false,
        topicPatientItems: [] as PatientTopicItem[],
        topicUnreadCount: 0 as number,
        stickyNotePatientItems: [] as PatientTopicItem[],
        forceRefresh: false,
        totalTopic: 0 as number,
        muteConversationReceived: null as any,
        notificationDeletedReceived: {} as any,
        createTopicReceived: null as any,
        messageMarkRead: null as any,
        selectedTopicId: "",
        selectedStickyNoteId: "",
        updateTopicReceived: null as any,
        resolvedTopicReceived: null as any,
        updateContributorReceived: null as any,
        removeContributorRecieved: null as any,
        addContributorRecieved: null as any,
        ignoreCache: Boolean(sessionStorage.getItem(ignoreCacheKey)) ?? false,
        currentTopicPosition: 0 as number,
        topicPaging: defaultTopicPaging,
        stickyNotePaging: defaultStickyPaging,
        stickyNoteUnreadCount: 0 as number,
        currentStickyNotePosition: 0 as number,
        isRedirect: false,
        refSuffix: [] as Reference[],
        //Signout
        signoutSummary: [] as ProviderSignOutSummaryResponse[],
        isSignoutLoading: false,
        selectedFacilityId: null as string | null,
        selectedSignoutDate: null as Date | null,
        isClearingNotifications: false,
    }

    const messageNavigate = [
        {
            id: NavigateContainer.PROVIDER_BASED,
            label: 'Provider-Based',
            excludeFromViews: [ProviderChatView.PATIENT_DETAIL],
            item: [
                { id: NavigateTabs.CHAT, label: 'Chats', icon: <ChatOutlinedIcon /> }
            ]
        },
        {
            id: NavigateContainer.PATIENT_DISCUSSIONS,
            label: view === ProviderChatView.PATIENT_DETAIL ? t('patient.tabs.discussions') : 'Patient Discussions', item: [
                { id: NavigateTabs.TOPIC, label: 'Topics', icon: <BubbleChartOutlinedIcon /> },
                { id: NavigateTabs.STICKY_NOTE, label: 'Sticky Notes', icon: <EventNoteOutlinedIcon /> }
            ]
        },
        {
            id: NavigateContainer.SIGNOUTS,
            label: 'Sign Outs',
            excludeFromViews: [ProviderChatView.PATIENT_DETAIL],
            item: [{
                id: NavigateTabs.SIGNOUTS, label: null, icon: null
            }]
        },
    ]

    const filteredMessageNavigate = messageNavigate.filter(nav =>
        !nav.excludeFromViews || !nav.excludeFromViews.includes(view)
    );

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);
    const userSelector = (state: RootState) => state.auth.user;
    const refService = useService(ReferenceService)
    const user = useSelector(userSelector);
    // #region PROVIDER CHAT
    const handleStorageOrgId = useCallback(() => {
        const orgId = sessionStorage.getItem("sorgid")
        if (orgId) {
            handleIndividualChange(orgId, 'orgId')
        }
    }, [])
    useEffect(() => {
        if (view !== ProviderChatView.PATIENT_DETAIL) {
            providerChatService.searchProvider('').then((providers) => {
                handleIndividualChange(providers, 'providerResponse')
            });
        }

        if (view === ProviderChatView.PATIENT_DETAIL) {
            if(!orgId) return;
            providerChatService.getProvidersByFacility(orgId, ProviderChatType.TOPIC).then((providers) => {
                handleIndividualChange(providers, 'providerResponse')
            });
        }
    }, [view, orgId])

    useEffect(() => {
        window.addEventListener('storage', handleStorageOrgId)
        return () => {
            window.removeEventListener('storage', handleStorageOrgId)
        }
    }, [handleStorageOrgId])

    useEffect(() => {
        if(!componentState.isRedirect){
            handleMultipleChange({
                isTopicDetail: false,
                selectedTopic : null,
                selectedStickyNote: null,
            })
        } else{
            handleMultipleChange({
                isRedirect: false,
            })
        }        
    }, [componentState.activeTab, componentState.forceRefresh])
    useEffect(() => {
        const fetchData = async () => {
            const promises: Promise<any>[] = [];

            if (view === ProviderChatView.CHAT) {
                promises.push(fetchProviderChat());
            }

            promises.push(
                fetchTopicPatientItem(ProviderChatType.TOPIC.toString()),
                fetchTopicPatientItem(ProviderChatType.STICKY_NOTE.toString())
            );

            await Promise.all(promises);
            await fetchSignOutSummary()
        };

        fetchData();
    }, []);
    useEffect(() => {
        initChatByProb();
    }, [
        componentState.topicPatientItems,
        componentState.stickyNotePatientItems,
        directMessageTab
    ]);
    useEffect(() => {
        if (componentState.providerChatMessageReceived) {
            switch (componentState.providerChatMessageReceived.type) {
                case ProviderChatType.CHAT:
                    let currentChats = [...componentState.chats];
                    const lastestChat = currentChats.find(p => p.id === componentState.providerChatMessageReceived?.providerChatId);
                    if (lastestChat) {
                        currentChats.forEach(item => {
                            if (item.id === componentState.providerChatMessageReceived?.providerChatId) {
                                if (componentState.providerChatMessageReceived.createdBy !== user.userid && !componentState.providerChatMessageReceived.isSystemGenerate) {
                                    item.unreadCount += 1;
                                }
                            }
                            if (item.id === componentState.providerChatMessageReceived?.providerChatId) {
                                lastestChat.lastMessage = componentState.providerChatMessageReceived.message ?? 'Sent a file';
                                lastestChat.lastestDateMessage = componentState.providerChatMessageReceived.createdDate ?? '';
                                lastestChat.senderId = componentState.providerChatMessageReceived.createdBy;
                            }
                        });
                        currentChats = currentChats.filter(p => p.id !== componentState.providerChatMessageReceived?.providerChatId);
                        currentChats = [lastestChat, ...currentChats];
                        handleIndividualChange(currentChats, "chats");
                    } else {
                        providerChatService.getProviderChat(componentState.providerChatMessageReceived.providerChatId ?? '').then(response => {
                            if (response.data) {
                                currentChats = [...response.data, ...currentChats];
                                handleIndividualChange(currentChats, "chats");
                            }
                        });
                    }
                    if (componentState.providerChatMessageReceived.createdBy === user.userid) {
                        handleIndividualChange(componentState.providerChatMessageReceived.providerChatId, 'providerChatId');
                    }
                    let chatUnreadCount = componentState.chatUnreadCount;
                    const msg = componentState.providerChatMessageReceived; 
                    if (!msg?.ignoreUnreadCount && msg.createdBy !== user.userid && !msg.isSystemGenerate){
                        chatUnreadCount++;
                        handleIndividualChange(chatUnreadCount, "chatUnreadCount");
                    }
                    break;
                case ProviderChatType.TOPIC:
                    if(!user?.organizationpairs?.map((x: KeyValuePair) => x.key)?.includes(componentState.providerChatMessageReceived?.providerChatFacilityId)){
                        return;
                    }
                    {
                        let unreadTopic = componentState.topicUnreadCount;
                        const msg = componentState.providerChatMessageReceived; 
                        if (!msg?.ignoreUnreadCount && msg.createdBy !== user.userid){
                            unreadTopic++;
                            handleIndividualChange(unreadTopic, "topicUnreadCount");
                        }
                        const updatedTopicPatientItems = componentState.topicPatientItems.map(item => ({
                            ...item,
                            topics: item.topics.map(topic => {
                                if (topic.conversationId !== componentState.providerChatMessageReceived?.providerChatId) {
                                    return topic;
                                }
                                return {
                                    ...topic,
                                    unreadCount:
                                        msg?.createdBy !== user.userid && msg?.ignoreUnreadCount !== true
                                            ? topic.unreadCount + 1
                                            : topic.unreadCount,
                                    lastMessage: msg?.message,
                                    lastestDateMessage: msg?.createdDate,
                                    senderId: msg?.createdBy,
                                };
                            })
                        }));
                        handleIndividualChange(updatedTopicPatientItems, "topicPatientItems");                        
                    }
                    if (componentState.selectedTopic?.conversationId === componentState.providerChatMessageReceived?.providerChatId) {
                        const data = {
                            id: componentState.providerChatMessageReceived?.providerChatId,
                            isRead: true
                        }
                        providerChatService.markReadChat(data).then();
                    }
            }

        }
    }, [componentState.providerChatMessageReceived])
    useEffect(() => {
        if (componentState.itemChatUpdate) {
            switch (componentState.itemChatUpdate.type) {
                case ProviderChatType.CHAT:
                    let currentChats = [...componentState.chats];
                    const chatIndex = currentChats.findIndex(p => p.id === componentState.itemChatUpdate.id);

                    if (chatIndex !== -1) {
                        const { unreadCount, ...updatedChat } = componentState.itemChatUpdate;
                        currentChats[chatIndex] = { ...currentChats[chatIndex], ...updatedChat };
                        handleIndividualChange(currentChats.filter(p => p.recipientIds.includes(user.userid)), "chats");
                        if (componentState.itemChatUpdate.unreadCount > 0){
                            let chatUnread = componentState.chatUnreadCount + 1;
                            handleIndividualChange(chatUnread, "chatUnreadCount");
                        }
                    }
                    break;
                case ProviderChatType.TOPIC:
                    const updatedTopics = componentState.topicPatientItems.map((item) => {
                        const topics = item.topics.map(topic => {
                            if (topic.conversationId === componentState.itemChatUpdate.conversationId) {
                                return { ...componentState.itemChatUpdate }
                            }
                            return { ...topic }
                        })
                        item.topics = topics;
                        return item;
                    });
                    if (componentState.selectedTopic?.conversationId === componentState.itemChatUpdate.id) {
                        handleIndividualChange(componentState.itemChatUpdate, "selectedTopic");
                    }
                    handleIndividualChange(updatedTopics, "topicPatientItems");
                    break;
            }

        }
    }, [componentState.itemChatUpdate]);
    useEffect(() => {
        if (componentState.addChatId) {
            providerChatService.getProviderChat(componentState.addChatId ?? '').then(response => {
                if (response.data) {
                    let currentChats = [...componentState.chats];
                    currentChats = [...response.data, ...currentChats];
                    handleIndividualChange(currentChats, "chats");


                    handleIndividualChange(null, "addChatId");
                }
            });
        }
    }, [componentState.addChatId])
    useEffect(() => {
        if (componentState.removeChatId) {
            let currentChats = [...componentState.chats];
            const chatItem = currentChats.find(p=>p.id === componentState.removeChatId);
            if (chatItem && chatItem.unreadCount > 0){
                let chatUnreadCount = componentState.chatUnreadCount;
                chatUnreadCount--;
                if(chatUnreadCount < 0){
                    chatUnreadCount = 0;
                }
                handleIndividualChange(chatUnreadCount, "chatUnreadCount");
            }
            handleIndividualChange(currentChats.filter(p => p.id !== componentState.removeChatId), "chats");
            handleIndividualChange(null, "removeChatId");
        }
    }, [componentState.removeChatId])
    useEffect(() => {
        if (componentState.muteConversationReceived) {
            const participant = componentState.muteConversationReceived.participant;
            switch (componentState.muteConversationReceived.type) {
                case ProviderChatType.CHAT:
                    const updatedChats = componentState.chats.map((chat) =>
                        chat.id === participant?.ProviderChatId
                            ? { ...chat, isMute: participant?.IsMute }
                            : chat
                    );
                    handleIndividualChange(updatedChats, "chats");
                    break;
                case ProviderChatType.TOPIC:
                    const updatedTopics = componentState.topicPatientItems.map((item) => {
                        const topics = item.topics.map(topic => {
                            if (topic.conversationId === participant?.ProviderChatId) {
                                return { ...topic, isMute: participant?.IsMute }
                            }
                            return { ...topic }
                        })
                        item.topics = topics;
                        return item;
                    });
                    handleIndividualChange(updatedTopics, "topicPatientItems");
                    if (componentState.selectedTopic?.conversationId === participant?.ProviderChatId) {
                        const selectedTopic = { ...componentState.selectedTopic, isMute: participant?.IsMute }
                        handleIndividualChange(selectedTopic, "selectedTopic");
                    }
                    break;
            }
        }

    }, [componentState.muteConversationReceived])

    useEffect(() => {
        if (componentState.resolvedTopicReceived) {
            const updatedTopics = componentState.topicPatientItems.map((item) => {
                return {
                    ...item,
                    topics: item.topics.map((topic) => {
                        if (topic.conversationId === componentState.resolvedTopicReceived.Id) {
                            return { ...topic, isResolved: componentState.resolvedTopicReceived?.IsResolved }
                        }
                        return topic;
                    })
                }
            }
            );
            handleIndividualChange(updatedTopics, "topicPatientItems");
            if (componentState.selectedTopic?.conversationId === componentState.resolvedTopicReceived.Id) {
                const updatedSelectedTopic = {
                    ...componentState.selectedTopic,
                    isResolved: componentState.resolvedTopicReceived?.IsResolved
                };
                handleIndividualChange(updatedSelectedTopic, "selectedTopic");
            }
        }
    }, [componentState.resolvedTopicReceived])

    useEffect(() => {
        if (componentState.notificationDeletedReceived) {
            switch (componentState.notificationDeletedReceived.type) {
                case ProviderChatType.CHAT:
                    let chatUnreadCount = componentState.chatUnreadCount;
                    if (!componentState.notificationDeletedReceived?.ignoreUnreadCount){
                        chatUnreadCount--;
                        if(chatUnreadCount < 0){
                            chatUnreadCount = 0;
                        }
                        handleIndividualChange(chatUnreadCount, "chatUnreadCount");
                    }
                    break;
                case ProviderChatType.TOPIC:
                    if (componentState.selectedTopic?.conversationId === componentState.notificationDeletedReceived.id) {
                        handleMultipleChange({
                            selectedTopic: null,
                            isTopicDetail: false
                        })
                    }
                    const topicPatientItems = componentState.topicPatientItems.map(item => {
                        return {
                            ...item,
                            topics: item.topics.filter(
                                p => p.conversationId !== componentState.notificationDeletedReceived.id
                            )
                        }
                    });
                    if (componentState.notificationDeletedReceived.calUnreadAndMention && componentState.notificationDeletedReceived.calUnreadAndMention[user.userid]?.UnreadCount > 0){
                        let topicUnreadCount = componentState.topicUnreadCount;
                        topicUnreadCount--;
                        if(topicUnreadCount < 0){
                            topicUnreadCount = 0;
                        }
                        handleIndividualChange(topicUnreadCount, "topicUnreadCount");
                    }
                    handleIndividualChange(topicPatientItems, "topicPatientItems");
                    break;
                case ProviderChatType.STICKY_NOTE:
                    if (componentState.selectedStickyNote?.conversationId === componentState.notificationDeletedReceived.id) {
                        handleMultipleChange({
                            selectedStickyNote: null,
                        })
                    }
                    const stickyNotePatientItems = componentState.stickyNotePatientItems.map(item => {
                        return {
                            ...item,
                            topics: item.topics.filter(
                                p => p.conversationId !== componentState.notificationDeletedReceived.id
                            )
                        }
                    });
                    if (!componentState.notificationDeletedReceived.recipientIds.includes(user.userid)){
                        let stickyNoteUnreadCount = componentState.stickyNoteUnreadCount;
                        stickyNoteUnreadCount--;
                        if(stickyNoteUnreadCount < 0){
                            stickyNoteUnreadCount = 0;
                        }
                        handleIndividualChange(stickyNoteUnreadCount, "stickyNoteUnreadCount");
                    }

                    handleIndividualChange(stickyNotePatientItems, "stickyNotePatientItems");
                    break;

            }
        }
    }, [componentState.notificationDeletedReceived])

    useEffect(() => {
        if (componentState.createTopicReceived) { // && componentState.createTopicReceived.facilityId === componentState.orgId) {
            let index = -1;
            switch (componentState.createTopicReceived.Topic.type) {
                case 1:
                    const topicPatientItems = componentState.topicPatientItems;
                    let topicUnreadCount =componentState.topicUnreadCount;
                    index = topicPatientItems.findIndex(p => p.patientId === componentState.createTopicReceived.patientId && p.facilityId === componentState.createTopicReceived.facilityId);
                    if (componentState.createTopicReceived.Topic.recipientIds.includes(user.userid) && componentState.createTopicReceived.Topic.createdBy !== user.userid) {
                        componentState.createTopicReceived.Topic.unreadCount = 1;
                        topicUnreadCount++;
                    } else {
                        componentState.createTopicReceived.Topic.unreadCount = 0;
                    }
                    if (index >= 0) {
                        topicPatientItems[index].topics = [componentState.createTopicReceived.Topic, ...topicPatientItems[index].topics];
                    } else {
                        const newItem = {
                            patientId: componentState.createTopicReceived.patientId,
                            patientFirstName: componentState.createTopicReceived.patientFirstName,
                            patientLastName: componentState.createTopicReceived.patientLastName,
                            facilityId: componentState.createTopicReceived.facilityId,
                            facilityName: componentState.createTopicReceived.facilityName,
                            topics: [componentState.createTopicReceived.Topic]
                        }
                        topicPatientItems.unshift(newItem)
                    }
                    handleIndividualChange(topicPatientItems, "topicPatientItems");
                    handleIndividualChange(topicUnreadCount, "topicUnreadCount");
                    break;
                case 2:
                    const stickyNotePatientItems = componentState.stickyNotePatientItems;
                    index = stickyNotePatientItems.findIndex(p => p.patientId === componentState.createTopicReceived.patientId && p.facilityId === componentState.createTopicReceived.facilityId);
                    if (index >= 0) {
                        stickyNotePatientItems[index].topics = [componentState.createTopicReceived.Topic, ...stickyNotePatientItems[index].topics];
                    } else {
                        const newItem = {
                            patientId: componentState.createTopicReceived.patientId,
                            patientFirstName: componentState.createTopicReceived.patientFirstName,
                            patientLastName: componentState.createTopicReceived.patientLastName,
                            facilityId: componentState.createTopicReceived.facilityId,
                            facilityName: componentState.createTopicReceived.facilityName,
                            topics: [componentState.createTopicReceived.Topic]
                        }
                        stickyNotePatientItems.unshift(newItem)
                    }
                    let stickyNoteUnreadCount =componentState.stickyNoteUnreadCount;
                    if (componentState.createTopicReceived.Topic.createdBy !== user.userid) {
                        stickyNoteUnreadCount++;
                    }
                    handleIndividualChange(stickyNoteUnreadCount, "stickyNoteUnreadCount");
                    handleIndividualChange(stickyNotePatientItems, "stickyNotePatientItems");
                    break;
            }
        }
    }, [componentState.createTopicReceived])

    useEffect(() => {
        if (componentState.updateTopicReceived) { // && componentState.updateTopicReceived.facilityId === componentState.orgId) {
            let index = -1;
            switch (componentState.updateTopicReceived.Topic.type) {
                case 1:
                    const topicPatientItems = componentState.topicPatientItems;
                    index = topicPatientItems.findIndex(p => p.patientId === componentState.updateTopicReceived.patientId && p.facilityId === componentState.updateTopicReceived.facilityId);
                    if (index >= 0) {
                        const topics = [...topicPatientItems[index].topics];
                        const topicIndex = topics.findIndex(t => t.id === componentState.updateTopicReceived.Topic.id);

                        if (topicIndex >= 0) {
                            topics[topicIndex] = {...componentState.updateTopicReceived.Topic, unreadCount: topics[topicIndex].unreadCount };
                        }
                        topicPatientItems[index].topics = topics;
                    }
                    handleIndividualChange(topicPatientItems, "topicPatientItems");
                    handleIndividualChange({...componentState.updateTopicReceived.Topic.messageDetail, ignoreUnreadCount: true}, "providerChatMessageReceived");
                    if (componentState.selectedTopic?.conversationId === componentState.updateTopicReceived.Topic.id) {
                        handleIndividualChange(componentState.updateTopicReceived.Topic, "selectedTopic");
                    }
                    break;
                case 2:
                    const stickyNotePatientItems = componentState.stickyNotePatientItems;
                    index = stickyNotePatientItems.findIndex(p => p.patientId === componentState.updateTopicReceived.patientId && p.facilityId === componentState.updateTopicReceived.facilityId);
                    if (index >= 0) {
                        const topics = [...stickyNotePatientItems[index].topics];
                        const topicIndex = topics.findIndex(t => t.id === componentState.updateTopicReceived.Topic.id);

                        if (topicIndex >= 0) {
                            topics[topicIndex] = componentState.updateTopicReceived.Topic;
                        }
                        stickyNotePatientItems[index].topics = topics;
                    }
                    handleIndividualChange(stickyNotePatientItems, "stickyNotePatientItems");
                    handleIndividualChange(componentState.updateTopicReceived.Topic.messageDetail, "providerChatMessageReceived");
                    if (componentState.selectedStickyNote?.conversationId === componentState.updateTopicReceived.Topic.id) {
                        handleIndividualChange(componentState.updateTopicReceived.Topic, "selectedStickyNote");
                    }
                    break;
            }
        }
    }, [componentState.updateTopicReceived])

    useEffect(() => {
        if (componentState.messageMarkRead) {
            switch (componentState.messageMarkRead.type) {
                case ProviderChatType.CHAT:
                    break;
                case ProviderChatType.TOPIC:
                    if (componentState.messageMarkRead.recipientRead === user.userid) {
                        const updatedTopicPatientItems = componentState.topicPatientItems.map(item => ({
                            ...item,
                            topics: item.topics.map(topic => ({
                                ...topic,
                                unreadCount: topic.conversationId === componentState.messageMarkRead?.id
                                    ? (componentState.messageMarkRead.isRead ? 0 : topic.unreadCount + 1)
                                    : topic.unreadCount
                            }))
                        }));
                        handleIndividualChange(updatedTopicPatientItems, "topicPatientItems");
                        if (componentState.selectedTopic?.conversationId === componentState.messageMarkRead.id) {
                            const updatedSelectedTopic = {
                                ...componentState.selectedTopic,
                                unreadCount: componentState.messageMarkRead.isRead ? 0 : (componentState.selectedTopic?.unreadCount ?? 0) + 1
                            };
                            handleIndividualChange(updatedSelectedTopic, "selectedTopic");
                        }
                        const delta = componentState.messageMarkRead.isRead ? -1 : 1;
                        let topicUnreadCount =componentState.topicUnreadCount + delta;
                        if(topicUnreadCount < 0){
                            topicUnreadCount = 0;
                        }
                        handleIndividualChange(topicUnreadCount, "topicUnreadCount");
                    }
                    break;
                case ProviderChatType.STICKY_NOTE:
                    if (componentState.messageMarkRead.recipientRead === user.userid) {
                        const updatedTopicPatientItems = componentState.stickyNotePatientItems.map(item => ({
                            ...item,
                            topics: item.topics.map(topic => ({
                                ...topic,
                                recipientIds: topic.conversationId === componentState.messageMarkRead?.id ? [componentState.messageMarkRead.recipientRead, ...topic.recipientIds]
                                    : [...topic.recipientIds]
                            }))
                        }));
                        const delta = componentState.messageMarkRead.isRead ? -1 : 1;
                        let stickyNoteUnreadCount =componentState.stickyNoteUnreadCount + delta;
                        if(stickyNoteUnreadCount < 0){
                            stickyNoteUnreadCount = 0;
                        }
                        handleIndividualChange(stickyNoteUnreadCount, "stickyNoteUnreadCount");
                        handleIndividualChange(updatedTopicPatientItems, "stickyNotePatientItems");
                    }
            }
        }
    }, [componentState.messageMarkRead])

    useEffect(() => {
        if (!componentState.updateContributorReceived){
            return;
        }
        const topicPatientItems = componentState.topicPatientItems;
        const index = topicPatientItems.findIndex(
            p => p.patientId === componentState.updateContributorReceived.patientId &&
                p.facilityId === componentState.updateContributorReceived.facilityId
        );

        let updatedTopic;
        if (index >= 0) {
            const topics = [...topicPatientItems[index].topics];
            const topicIndex = topics.findIndex(t => t.id === componentState.updateContributorReceived.conversationId);

            if (topicIndex >= 0) {
                let currentContacts = [...topics[topicIndex].contacts];

                componentState.updateContributorReceived.contacts.forEach((updatedContact: any) => {
                    const existingIndex = currentContacts.findIndex(c => c.id === updatedContact.id);

                    if (existingIndex >= 0) {
                        currentContacts[existingIndex] = updatedContact;
                    } else {
                        // Add new contact
                        currentContacts.push(updatedContact);
                    }
                });

                topics[topicIndex].contacts = currentContacts;
                updatedTopic = topics[topicIndex];
            }
            topicPatientItems[index].topics = topics;
        }
        handleIndividualChange(topicPatientItems, "topicPatientItems");
        if (componentState.selectedTopic?.conversationId === updatedTopic?.id) {
            handleIndividualChange(updatedTopic, "selectedTopic");
        }
    }, [componentState.updateContributorReceived])
    useEffect(() => {
        if (componentState.selectedStickyNote && !componentState.selectedStickyNote.recipientIds.includes(user.userid)) {
            const data = {
                id: componentState.selectedStickyNote.id,
                isRead: true
            }
            providerChatService.markReadStikyNote(data).then();
        }

    }, [componentState.selectedStickyNote])

    useEffect(() => {
        if (componentState.notificationRecieved) {
            let currentChats = [...componentState.chats];
            const lastestChat = currentChats.find(p => p.id === componentState.notificationRecieved?.id);
            if (lastestChat) {
                currentChats.forEach(item => {
                    if (item.id === componentState.notificationRecieved?.id) {
                        if (componentState.notificationRecieved.createdBy !== user.userid && !componentState.notificationRecieved.isSystemGenerate) {
                            item.unreadCount += 1;
                        }
                    }
                    if (item.id === componentState.notificationRecieved?.id) {
                        lastestChat.lastMessage = componentState.notificationRecieved.lastMessage ?? 'Sent a file';
                        lastestChat.lastestDateMessage = componentState.notificationRecieved.lastestDateMessage ?? '';
                        lastestChat.senderId = componentState.notificationRecieved.senderId;
                        lastestChat.isUnreadMention = componentState.notificationRecieved.isUnreadMention
                    }
                });
                currentChats = currentChats.filter(p => p.id !== componentState.notificationRecieved?.id);
                currentChats = [lastestChat, ...currentChats];
                handleIndividualChange(currentChats, "chats");
            }
        }
    }, [componentState.notificationRecieved])

    useEffect(()=>{
        if (componentState.removeContributorRecieved?.hasUnread){
            const topicPatientItems = componentState.topicPatientItems;
            const index = topicPatientItems.findIndex(
                p => p.patientId === componentState.removeContributorRecieved.patientId &&
                    p.facilityId === componentState.removeContributorRecieved.facilityId
            );
            if (index !== -1) {
                const topics = [...topicPatientItems[index].topics];
                const topicIndex = topics.findIndex(t => t.id === componentState.removeContributorRecieved.conversationId);

                if (topicIndex >= 0) {
                    topics[topicIndex].unreadCount = 0;
                    topicPatientItems[index].topics = topics;
                    handleIndividualChange(topicPatientItems, "topicUnreadCount");
                }
            }
            let topicUnreadCount = componentState.topicUnreadCount - 1;
            if(topicUnreadCount < 0){
                topicUnreadCount = 0;
            }
            handleIndividualChange(topicUnreadCount, "topicUnreadCount");
        }
    }, [componentState.removeContributorRecieved])
    useEffect(()=>{
        if (componentState.addContributorRecieved?.hasUnread){
            let topicUnreadCount = componentState.topicUnreadCount + 1;
            handleIndividualChange(topicUnreadCount, "topicUnreadCount");
        }
    }, [componentState.addContributorRecieved])

    const getProviderChatData = async (pageNumber?: number, searchPhrase?: string, isResetData?: boolean) => {
        if ((!componentState.providerChatPaging.hasMoreData || componentState.isLoadProviderChat) && !isResetData) {
            return;
        }
        if (!pageNumber) {
            pageNumber = componentState.providerChatPaging.pageNumber;
        }
        if (pageNumber === 0) {
            pageNumber = 1;
        }
        handleIndividualChange(true, "isLoadProviderChat");
        const response = await providerChatService.getListChat(pageNumber, pageSize, searchPhrase);
        let currentChats = [...componentState.chats];
        if (isResetData) {
            currentChats = [];
        }
        currentChats = [...currentChats, ...response.data];
        const distinctChats = currentChats.filter((chat) => chat && chat.id).filter(
            (chat, index, self) =>
                index === self.findIndex((c) => c.id === chat.id)
        );
        handleMultipleChange({
            chats: distinctChats,
            isLoadProviderChat: false,
            totalChats: response.total,
            searchPhrase: searchPhrase,
            providerChatPaging: {
                hasMoreData: response.hasMoreData,
                pageNumber: response.nextPage,
                pageSize: response.pageSize,
            },
            chatUnreadCount: response.unreadCount
        });
    }
    const initChatByProb = useCallback(async() => {
        const tabProps = directMessageTab?.item?.props;
        const selectedChatId = tabProps?.chatId;
        const type = tabProps?.type;
        const patientId = tabProps?.patientId;
        const isNewChat = tabProps?.isNewChat ?? false;
        if (selectedChatId) {
            switch (type) {
                case ProviderChatType.CHAT: {
                    handleMultipleChange({
                        providerChatId: selectedChatId,
                        activeTab: type + 1,
                        isRedirect: true
                    });
                    chatItemClick(selectedChatId, true);
                    directMessageTab.item.props.chatId = null;
                    break;
                }

                case ProviderChatType.TOPIC: {
                    if (componentState.topicPatientItems.length > 0){
                        const patient = componentState.topicPatientItems.find(p => p.patientId === patientId);
                        const selectedTopic = patient?.topics?.find(p => p.id === selectedChatId);
                        if (componentState.selectedTopic?.id === selectedTopic?.id) {
                            const data = {
                                id: componentState.selectedTopic?.conversationId,
                                isRead: true
                            }
                            await providerChatService.markReadChat(data)
                        }
                        handleMultipleChange({
                            selectedTopicId: selectedChatId,
                            activeTab: type + 1,
                            selectedPatientId: patientId,
                            isTopicDetail: true,
                            selectedTopic,
                            isRedirect: true
                        });
                        if (patient){
                            directMessageTab.item.props.chatId = null;
                        }
                    }                    
                    break;
                }

                case ProviderChatType.STICKY_NOTE: {
                    if (componentState.stickyNotePatientItems.length > 0){
                        const patient = componentState.stickyNotePatientItems.find(p => p.patientId === patientId);
                        const selectedStickyNote = patient?.topics?.find(p => p.id === selectedChatId);
                        handleMultipleChange({
                            selectedStickyNoteId: selectedChatId,
                            activeTab: type + 1,
                            selectedPatientId: patientId,
                            selectedStickyNote,
                            isRedirect: true
                        });
                        if (patient){
                            directMessageTab.item.props.chatId = null;
                        }
                    }
                    break;
                }
            }
        } else {
            handleMultipleChange({
                newChat: isNewChat
            });
        }

    }, [
        directMessageTab,
        componentState.topicPatientItems.length,
        componentState.stickyNotePatientItems.length
    ]);

    const getListPatientTopicData = async (pageNumber?: number, searchPhrase?: string, isResetData?: boolean, type?: string) => {
        const currentPaging = type === ProviderChatType.TOPIC.toString()
            ? componentState.topicPaging
            : componentState.stickyNotePaging;


        const isLoading = type === ProviderChatType.TOPIC.toString()
            ? componentState.isLoadTopic
            : componentState.isLoadStickyNote

        if ((!currentPaging.hasMoreData || isLoading) && !isResetData) {
            return;
        }

        if (!pageNumber) {
            pageNumber = currentPaging.pageNumber;
        }
        if (pageNumber === 0) {
            pageNumber = 1;
        }

        if (type === ProviderChatType.TOPIC.toString()) {
            handleIndividualChange(true, 'isLoadTopic')
        }

        if (type === ProviderChatType.STICKY_NOTE.toString()) {
            handleIndividualChange(true, 'isLoadStickyNote')
        }
        let patientFilter = undefined;
        let orgIdFilter = undefined;
        if(view === ProviderChatView.PATIENT_DETAIL || view === ProviderChatView.PATIENT_CHART){
            patientFilter = patientId;
            orgIdFilter = orgId;
        }
        
        const response = await providerChatService.getListPatientTopics(pageNumber, pageSize, searchPhrase, [type!], patientFilter, orgIdFilter, componentState.ignoreCache);

        if (type === ProviderChatType.TOPIC.toString()) {
            let currentTopic = [...componentState.topicPatientItems];
            if (isResetData) {
                currentTopic = [];
            }
            currentTopic = [...currentTopic, ...response.data];
            const distinctTopics = currentTopic.filter((topic) => topic && topic.patientId).filter(
                (topic, index, self) =>
                    index === self.findIndex((c) => c.patientId === topic.patientId)
            );

            handleMultipleChange({
                topicPatientItems: distinctTopics,
                topicPaging: {
                    hasMoreData: response.hasMoreData,
                    pageNumber: response.nextPage,
                    pageSize: response.pageSize,
                },
                isLoadTopic: false,
                topicUnreadCount: response.unreadCount
            });
        }

        if (type === ProviderChatType.STICKY_NOTE.toString()) {
            let currentStickyNote = [...componentState.stickyNotePatientItems];
            if (isResetData) {
                currentStickyNote = [];
            }
            currentStickyNote = [...currentStickyNote, ...response.data];
            const distinctTopics = currentStickyNote.filter((sticky) => sticky && sticky.patientId).filter(
                (sticky, index, self) =>
                    index === self.findIndex((c) => c.patientId === sticky.patientId)
            );

            handleMultipleChange({
                stickyNotePatientItems: distinctTopics,
                stickyNotePaging: {
                    hasMoreData: response.hasMoreData,
                    pageNumber: response.nextPage,
                    pageSize: response.pageSize,
                },
                isLoadStickyNote: false,
                stickyNoteUnreadCount: response.unreadCount
            });
        }

        handleMultipleChange({
            totalTopic: response.total,
            forceRefresh: false
        })

        if (view === ProviderChatView.PATIENT_DETAIL) {
            handleIndividualChange(false, "ignoreCache");
            sessionStorage.removeItem(ignoreCacheKey);
        }
    }

    const chatItemClick = (id: string, isRedirectedFromPopOver = false) => {
        const chat = componentState.chats.find(p => p.id === id);
        handleMultipleChange({
            providerChatId: chat?.conversationId ?? id,
            newChat: false
        });
        if ((!chat || chat?.unreadCount === 0) && !isRedirectedFromPopOver) {
            return;
        }
    }
    const fetchProviderChat = async () => {
        try {
            await getProviderChatData(1, componentState.searchPhrase, true);
        } catch (error) {
            console.error("Failed to fetch conversation data:", error);
        }
    }

    const fetchTopicPatientItem = async (type: string) => {
        try {
            await getListPatientTopicData(1, componentState.searchPhrase, true, type);
        } catch (error) {
            console.error("Failed to fetch conversation data:", error);
        }
    };

    const fetchSignOutSummary = async () => {
        handleIndividualChange(true, 'isSignoutLoading');
        if (cancelTokenRef) {
            cancelTokenRef.current?.cancel("Cancel due to new request")
        }
        cancelTokenRef.current = axios.CancelToken.source();
        const res = await providerChatService.getProviderSignoutSummary(cancelTokenRef.current?.token)
        handleMultipleChange({
            signoutSummary: res,
            isSignoutLoading: false
        })
    }

    const updateUnread = (id: string | undefined | null, count: number) => {
        const currentChats = [...componentState.chats];
        let chatUnreadCount = componentState.chatUnreadCount;
        currentChats.forEach(item => {
            if (item.id === id && item.unreadCount > 0) {
                item.unreadCount = count;
                item.isUnreadMention = count === 0 ? false : item.isUnreadMention;
                if(count === 0){
                    chatUnreadCount--;
                    if(chatUnreadCount < 0){
                        chatUnreadCount = 0;
                    }
                }
                return;
            }
        });
        handleMultipleChange({
            chats: currentChats,
            chatUnreadCount: chatUnreadCount
        });
    }
    // #endregion PROVIDER CHAT
    // #region COMMON
    useEffect(() => {
        if (!signalRconnection) return;
        signalRconnection?.on("ProviderChatMessageReceived", (message) => {
            const obj: ChatMessage = JSON.parse(message);
            if (obj) {
                handleIndividualChange(obj, "providerChatMessageReceived");
            }
        });
        signalRconnection?.on("CreateProviderChat", (message) => {
            const obj = JSON.parse(message);
            if (obj) {
                handleIndividualChange(obj.data, "createProviderChat");
            }
        });
        signalRconnection?.on("UpdateProviderChat", (message) => {
            const obj = JSON.parse(message);
            if (obj) {
                handleIndividualChange(obj, "itemChatUpdate");
            }
        });
        signalRconnection?.on("AddPeopleToChat", (message) => {
            const obj = JSON.parse(message);
            if (obj) {
                handleIndividualChange(obj.id, "addChatId");
            }
        });
        signalRconnection?.on("RemovePeopleToChat", (message) => {
            const obj = JSON.parse(message);
            if (obj) {
                handleIndividualChange(obj.id, "removeChatId");
            }
        });
        signalRconnection?.on("MuteConversationReceived", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "muteConversationReceived");
        });
        signalRconnection?.on("NotificationDeleted", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "notificationDeletedReceived");
        })
        signalRconnection?.on("CreateTopic", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "createTopicReceived")
        })
        signalRconnection?.on("MarkReadChatMessage", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "messageMarkRead");
        })
        signalRconnection?.on("UpdateTopic", (message) => {
            const obj = JSON.parse(message);            
            handleIndividualChange(obj, "updateTopicReceived");
        })
        signalRconnection?.on("ResolvedTopic", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "resolvedTopicReceived");
        });
        signalRconnection?.on("UpdateContributor", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "updateContributorReceived");
        });
        signalRconnection?.on("NotificationReceived", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj.data, "notificationRecieved");
        });
        signalRconnection?.on("RemoveContributor", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "removeContributorRecieved");
        });
        signalRconnection?.on("AddContributor", (message) => {
            const obj = JSON.parse(message);
            handleIndividualChange(obj, "addContributorRecieved");
        });
        
    }, [signalRconnection]);
    const handleAfterCreatedChat = (): void => {
        handleIndividualChange(false, "newChat")
    }
    // #endregion COMMON
    // #region SIGNOUT
    const clearNotifications = async (facilities: string[]) => {
        handleIndividualChange(true, 'isClearingNotifications');
        const result = await providerChatService.clearSignoutNotifications(facilities);
        if (result.succeeded){
            await fetchSignOutSummary();
        }
        handleIndividualChange(false, 'isClearingNotifications');
    }
    // #endregion SIGNOUT
    const handleClickNavTab = (tabId: number) => {
        handleMultipleChange({
            activeTab: tabId,
            currentTopicPosition: 0,
            currentStickyNotePosition: 0,
            currentProviderChatScrollPosition: 0,
            selectedFacilityId: null
        })
    }

    const handlePatientClick = (patientId: string) => {
        if (componentState.selectedPatientId === patientId) return;
        const listPatientTopic = componentState.topicPatientItems.find(p => p.patientId === patientId);
        handleMultipleChange({
            selectedPatientId: listPatientTopic?.patientId ?? '',
            selectedTopic: null,
            isTopicDetail: false
        });
    }
    const handlePatientStickyNoteClick = (patientId: string) => {
        if (componentState.selectedPatientId === patientId) return;
        const listPatientTopic = componentState.stickyNotePatientItems.find(p => p.patientId === patientId);
        handleMultipleChange({
            selectedPatientId: listPatientTopic?.patientId ?? '',
            selectedStickyNote: null,
        });
    }
    const getUnreadSignOut = () => {           
        let count = 0;
        componentState.signoutSummary.forEach(item => {
            count += item.facilityResponses.reduce((sum, facility) => sum + (facility.unreadCount ?? 0), 0);
        });
        if (count === 0) return null;

        return (
            <div style={{marginLeft: 20}}>
                <Badge badgeContent={count <= 99 ? count : '99+'} color="error" />
            </div>
        );
    }

    const getUnreadNotification = (tabId: number) => {
        let count = 0;
        switch (tabId) {
            case NavigateTabs.CHAT:
                count = componentState.chatUnreadCount;
                break;
            case NavigateTabs.TOPIC:
                if (view === ProviderChatView.CHAT){
                    count = componentState.topicUnreadCount;
                }
                else {
                    count = componentState.topicPatientItems.filter(x => (x.patientId === patientId && x.facilityId === orgId)).flatMap(x => x.topics).filter(t => (t.unreadCount ?? 0) > 0).length;
                }                
                break;
            case NavigateTabs.STICKY_NOTE:
                if (view === ProviderChatView.CHAT){
                    count = componentState.stickyNoteUnreadCount;
                }
                else {
                    count = componentState.stickyNotePatientItems.filter(x => ( x.patientId === patientId && x.facilityId === orgId)).flatMap(x => x.topics).filter(t => (t.recipientIds.includes(user.userid) ? 0 : 1) > 0).length;
                }                
                break;
        }

        if (count === 0) return null;

        return (
            <div className="me-2">
                <Badge badgeContent={count <= 99 ? count : '99+'} color="error" />
            </div>
        );
    };

    const handleClickTopic = async (topicId: string) => {
        const patientTopicItem = view === ProviderChatView.PATIENT_DETAIL ?
            componentState.topicPatientItems.find(x => x.patientId === patientId)
            : componentState.topicPatientItems.find(x => x.patientId === componentState.selectedPatientId)
        const selectedTopic = patientTopicItem?.topics.find(x => x.id === topicId);
        handleMultipleChange({
            selectedTopic: selectedTopic,
            isTopicDetail: true,
            selectedTopicId: topicId
        })
    }

    const handleClickStickyNote = async (topicId: string) => {
        const patientStickyNoteItem = view === ProviderChatView.PATIENT_DETAIL ?
            componentState.stickyNotePatientItems.find(x => x.patientId === patientId)
            : componentState.stickyNotePatientItems.find(x => x.patientId === componentState.selectedPatientId)
        const selectedTopic = patientStickyNoteItem?.topics.find(x => x.id === topicId);

        handleMultipleChange({
            selectedStickyNote: selectedTopic,
            selectedStickyNoteId: topicId
        })
    }

    const goBack = () => {
        handleMultipleChange({
            selectedTopic: null,
            selectedStickyNote: null,
            isTopicDetail: false,
        })
    }

    useEffect(()=>{
        refService.GetReferencesByTypeName(configData.REFERENCE_TYPES.SUFFIX).then((data)=>{
            handleIndividualChange(data, "refSuffix");
        })
    }, [refService])

    return (
        <>
            {/* CHAT */}
            <CCard>
                <CCardBody className="p-2 mt-3">
                    <Grid container spacing={1} className="ps-3 pe-3" style={{ height: "87vh" }} >
                        <Grid item md={2} className="p-2 me-2 rounded-2 custom-box-shadow bg-white" >
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                height: '100%',
                                gap: '16px'
                            }}>
                                {view === ProviderChatView.CHAT && <div style={{
                                    borderBottom: '1px solid #d8dbe0',
                                    paddingBottom: '16px',
                                    minHeight: '64vh'
                                }}>
                                    {filteredMessageNavigate.filter(x => x.id === NavigateContainer.SIGNOUTS).map((nav, index) => (
                                        <div key={index}>
                                            <div style={{ fontSize: '14px' }} className="fw-semibold d-flex">
                                                {nav.label}
                                                {getUnreadSignOut()}
                                            </div>
                                            <div>
                                                <SignoutStates 
                                                    signoutSummary={componentState.signoutSummary}
                                                    setFacilityId={(facilityId: string) => handleMultipleChange({
                                                        selectedFacilityId: facilityId,
                                                        activeTab: NavigateTabs.SIGNOUTS,
                                                        selectedSignoutDate: null
                                                    })}
                                                    facilityId={componentState.selectedFacilityId}
                                                    clearNotifications={clearNotifications}
                                                    isLoading={componentState.isSignoutLoading}
                                                    isClearing={componentState.isClearingNotifications}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>}
                                <div style={{ flex: 1, overflowY: 'auto' }}>
                                    {filteredMessageNavigate.filter(x => x.id !== NavigateContainer.SIGNOUTS).map((nav, index) => (
                                        <div key={index}>
                                            <div style={{ fontSize: '14px' }} className="fw-semibold mb-2">
                                                {nav.label}
                                            </div>
                                            {nav.item.map((item) => (
                                                <CCol
                                                    key={item.id}
                                                    className={`d-flex align-items-center card-category${componentState.activeTab === item.id ? "-current" : ""}`}
                                                    onClick={() => handleClickNavTab(item.id)}
                                                >
                                                    <div className="mx-2">{item.icon}</div>
                                                    <span style={{ flex: 1 }}>{item.label}</span>
                                                    {getUnreadNotification(item.id)}
                                                </CCol>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Grid>
                        {/* Conversation list */}
                        <Grid item
                            md={(componentState.activeTab === NavigateTabs.STICKY_NOTE && view === ProviderChatView.PATIENT_DETAIL) ? 'auto' : 3}
                            className="p-2 me-2 rounded-2 custom-box-shadow bg-white"
                            style={{ flex: (componentState.activeTab === NavigateTabs.STICKY_NOTE && view === ProviderChatView.PATIENT_DETAIL) ? 1 : '' }}>
                            {
                                componentState.activeTab === NavigateTabs.CHAT && <ListChatConversation
                                    conversationItems={componentState.chats}
                                    onClick={chatItemClick}
                                    loadListChat={getProviderChatData}
                                    isLoad={componentState.isLoadProviderChat}
                                    selectedId={componentState.providerChatId}
                                    currentPosition={componentState.currentProviderChatScrollPosition}
                                    setCurrentScrollPosition={(currentScroll) => handleIndividualChange(currentScroll, 'currentProviderChatScrollPosition')}
                                    openNewChatModal={() => handleIndividualChange(true, 'newChat')}
                                />
                            }

                            {
                                componentState.activeTab === NavigateTabs.TOPIC && view === ProviderChatView.CHAT &&
                                <ListPatients
                                    selectedPatient={handlePatientClick}
                                    topicPatientItem={componentState.topicPatientItems}
                                    selectedPatientId={componentState.selectedPatientId}
                                    loadTopicPatientList={getListPatientTopicData}
                                    type={ProviderChatType.TOPIC.toString()}
                                    currentPosition={componentState.currentTopicPosition}
                                    setCurrentScrollPosition={(currentScroll) => handleIndividualChange(currentScroll, 'currentTopicPosition')}
                                    isLoad={componentState.isLoadTopic}
                                />
                            }
                            {
                                componentState.activeTab === NavigateTabs.TOPIC && view === ProviderChatView.PATIENT_DETAIL &&
                                <ListTopics
                                    topics={componentState.topicPatientItems.find(x => x.patientId === patientId)?.topics}
                                    view={ProviderChatView.PATIENT_DETAIL}
                                    handleClickTopic={handleClickTopic}
                                    patientId={patientId}
                                    facilityId={orgId}
                                    selectedTopicId={componentState.selectedTopicId}
                                    forceRefresh={() => handleIndividualChange(true, 'forceRefresh')}
                                    users={componentState.providerResponse}
                                />
                            }
                            {
                                componentState.activeTab === NavigateTabs.STICKY_NOTE && view === ProviderChatView.CHAT &&
                                <ListStickyNotePatients
                                    selectedPatient={handlePatientStickyNoteClick}
                                    topicPatientItem={componentState.stickyNotePatientItems}
                                    loadStickyNotePatientList={getListPatientTopicData}
                                    currentSelectedPatientId={componentState.selectedPatientId}
                                    type={ProviderChatType.STICKY_NOTE.toString()}
                                    currentPosition={componentState.currentStickyNotePosition}
                                    setCurrentScrollPosition={(currentScroll) => handleIndividualChange(currentScroll, 'currentStickyNotePosition')}
                                    isLoad={componentState.isLoadStickyNote}
                                />
                            }
                            {
                                componentState.activeTab === NavigateTabs.STICKY_NOTE && view === ProviderChatView.PATIENT_DETAIL &&
                                <ListStickyNotes
                                    topics={componentState.stickyNotePatientItems.find(x => x.patientId === patientId)?.topics}
                                    handleClickTopic={handleClickStickyNote}
                                    patientId={patientId}
                                    facilityId={orgId}
                                    selectedStickyNoteId={componentState.selectedStickyNoteId}
                                    view={ProviderChatView.PATIENT_DETAIL}
                                    forceRefresh={() => handleIndividualChange(true, 'forceRefresh')}
                                />
                            }
                            {
                                componentState.activeTab === NavigateTabs.SIGNOUTS && componentState.selectedFacilityId &&
                                <FacilitySignouts
                                    facilityId={componentState.selectedFacilityId}
                                    signoutSummary={componentState.signoutSummary}
                                    selectedSignoutDate={(date: Date | null) => handleMultipleChange({
                                        selectedSignoutDate: date,
                                        activeTab: NavigateTabs.SIGNOUTS
                                    })}
                                    signoutDate={componentState.selectedSignoutDate}
                                />
                            }
                        </Grid>

                        {/* Chat box */}
                        {(componentState.activeTab === NavigateTabs.STICKY_NOTE && view === ProviderChatView.PATIENT_DETAIL) ||
                        <Grid item className="p-2 rounded-2 custom-box-shadow bg-white" style={{ flex: 1 }}>
                            {componentState.activeTab === NavigateTabs.CHAT && ((componentState.chats.find(p => p.id === componentState.providerChatId) || componentState.newChat) ? <ChatConversation
                                messageReceived={componentState.providerChatMessageReceived}
                                conversationCreateReturn={componentState.conversationCreateReturn ?? {}}
                                chatItem={componentState.chats.find(p => p.id === componentState.providerChatId)}
                                updateReadMessage={updateUnread}
                                providerResponse={componentState.providerResponse}
                                newChat={componentState.newChat}
                                handleAfterCreatedChat={handleAfterCreatedChat}
                                refSuffix={componentState.refSuffix}>
                            </ChatConversation> :
                                (<CRow className="content-center" >
                                    <img src={secureMessage} style={{ maxHeight: 96, maxWidth: 96 }} alt=""></img>
                                    <span className="bold">{t('directMessaging.labels.selectedAnItemToChat')}</span>
                                    <span >{t('directMessaging.labels.nothingIsSelected')}</span>
                                </CRow>))}

                            {componentState.activeTab === NavigateTabs.TOPIC && componentState.topicPatientItems.find(x =>
                                x.patientId === (view === ProviderChatView.PATIENT_DETAIL ? patientId : componentState.selectedPatientId)) ?
                                <PatientTopics
                                    patientTopicItem={componentState.topicPatientItems.find(x =>
                                        x.patientId === (view === ProviderChatView.PATIENT_DETAIL ? patientId : componentState.selectedPatientId)
                                    )}
                                    handleClickTopic={handleClickTopic}
                                    isTopicDetail={componentState.isTopicDetail}
                                    topicDetail={componentState.selectedTopic}
                                    goBack={goBack}
                                    forceRefresh={() => handleIndividualChange(true, 'forceRefresh')}
                                    topicMessageReceived={componentState.providerChatMessageReceived}
                                    view={view}
                                    refSuffix={componentState.refSuffix}
                                />
                                : null
                            }
                            {componentState.activeTab === NavigateTabs.STICKY_NOTE && componentState.stickyNotePatientItems.find(x =>
                                x.patientId === (view === ProviderChatView.PATIENT_DETAIL ? patientId : componentState.selectedPatientId)) ?
                                <PatientStickyNotes
                                    patientTopicItem={componentState.stickyNotePatientItems.find(x =>
                                        x.patientId === (view === ProviderChatView.PATIENT_DETAIL ? patientId : componentState.selectedPatientId)
                                    )}
                                    handleClickTopic={handleClickStickyNote}
                                    topicDetail={componentState.selectedStickyNote}
                                    goBack={goBack}
                                    forceRefresh={() => handleIndividualChange(true, 'forceRefresh')}
                                    topicMessageReceived={componentState.providerChatMessageReceived}
                                    view={view}
                                />
                                : null
                            }
                             {componentState.activeTab === NavigateTabs.SIGNOUTS && componentState.selectedSignoutDate ?
                                <SignoutReport 
                                    selectedSignoutDate={componentState.selectedSignoutDate}
                                    facilityId={componentState.selectedFacilityId ?? ""}
                                    signoutSummary={componentState.signoutSummary}
                                />
                                : null
                            }
                        </Grid>
                        }
                    </Grid>
                </CCardBody>
            </CCard>
        </>
    )
}