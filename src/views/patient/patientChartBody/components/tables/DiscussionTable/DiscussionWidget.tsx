import { CCol, CFormSelect, CRow } from '@coreui/react-pro'
import { SecondaryIconButton } from 'components/buttons/SecondaryIconButton'
import AddIcon from '@mui/icons-material/Add';
import ListTopics from 'pages/provider-chat/ListTopics';
import { ProviderChatType, ProviderChatView } from 'constants/enums';
import { useMultiState } from 'hooks/useMultiState';
import NewTopicModal from 'pages/provider-chat/NewTopicModal';
import ProviderChatService, { ChatMessage, PatientTopicItem } from 'services/ProviderChatService';
import { useService } from 'contexts/ServicesContext';
import { useEffect, useMemo } from 'react';
import { SelectOption } from 'components/form/SelectControl';
import NewStickyNoteModal from 'views/messaging/stickyNote/NewStickyNoteModal';
import ListStickyNotes from 'views/messaging/stickyNote/ListStickyNotes';
import { RootState } from 'reducers';
import { useSelector } from 'react-redux';
import { useProviderChatContext } from 'pages/provider-chat/ProviderChatContext';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { RedirectToProviderChat } from 'helpers/MenuHelper';
import { SVN_DIRECT_MESSAGE_CHAT_ID } from 'constants/globalConstants';
interface DiscussionWidgetProps {
  patientId?: string,
  facilityId?: string,
  view?: ProviderChatView,
}

function DiscussionWidget({ patientId, facilityId, view }: DiscussionWidgetProps) {
  const pageSize = 50;
  const { signalRconnection, hasAssignInboxFunction } = useProviderChatContext();
  const options: SelectOption[] = [
    {
      value: ProviderChatType.TOPIC.toString(),
      label: "Topics",
      selected: true
    },
    {
      value: ProviderChatType.STICKY_NOTE.toString(),
      label: "Sticky Notes",
    },
  ];

  const defaultPaging = {
    hasMoreData: true as boolean,
    pageNumber: 1 as number,
    pageSize: 1 as number,
  }


  const globalInfo = useGlobalContext()

  const ignoreCacheKey = `__ignoreCache_PatientChart_${patientId}_${facilityId}`

  const initialState = {
    showModal: false,
    topicPatientItems: [] as PatientTopicItem[],
    providerChatPaging: defaultPaging,
    searchPhrase: '' as string,
    isLoadTopic: false,
    totalTopic: 0 as number,
    forceRefresh: false,
    type: ProviderChatType.STICKY_NOTE,
    providerResponse: [] as any[],
    createTopicReceived: null as any,
    stickyNotePatientItems: [] as PatientTopicItem[],
    providerChatMessageReceived: null as ChatMessage | null,
    updateTopicReceived: null as any,
    resolvedTopicReceived: null as any,
    notificationDeletedReceived: null as any,
    messageMarkRead: null as any,
    updateContributorReceived: null as any,
    ignoreCache: Boolean(sessionStorage.getItem(ignoreCacheKey)) ?? false,
    itemChatUpdate: null as any,
    muteConversationReceived: null as any,
    removeContributorRecieved: null as any,
    addContributorRecieved: null as any,
  }


  const providerChatService = useService(ProviderChatService);

  const userSelector = (state: RootState) => state.auth.user;
  const user = useSelector(userSelector);
  const claims = user?.claims;


  const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)
  useEffect(() => {
    if (!facilityId) return;
    providerChatService.getProvidersByFacility(facilityId, ProviderChatType.TOPIC).then((providers) => {
      handleIndividualChange(providers, 'providerResponse')
    });
  }, [facilityId])


  useEffect(() => {
    if (!signalRconnection) return;
    signalRconnection?.on("ProviderChatMessageReceived", (message) => {
      const obj: ChatMessage = JSON.parse(message);
      if (obj) {
        handleIndividualChange(obj, "providerChatMessageReceived");
      }
    });
    signalRconnection?.on("CreateTopic", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "createTopicReceived")
    });
    signalRconnection?.on("UpdateProviderChat", (message) => {
      const obj = JSON.parse(message);
      if (obj) {
        handleIndividualChange(obj, "itemChatUpdate");
      }
    });
    signalRconnection?.on("UpdateTopic", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "updateTopicReceived");
    });
    signalRconnection?.on("ResolvedTopic", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "resolvedTopicReceived");
    });
    signalRconnection?.on("NotificationDeleted", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "notificationDeletedReceived");
    });
    signalRconnection?.on("MuteConversationReceived", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "muteConversationReceived");
    });
    signalRconnection?.on("MarkReadChatMessage", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "messageMarkRead");
    });
    signalRconnection?.on("UpdateContributor", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "updateContributorReceived");
    });
    signalRconnection?.on("RemoveContributor", (message) => {
      const obj = JSON.parse(message);
      handleIndividualChange(obj, "removeContributorRecieved");
    });
  }, [signalRconnection])


  useEffect(() => {
    if (componentState.createTopicReceived && componentState.createTopicReceived.facilityId === facilityId) {
      let index = -1;
      switch (componentState.createTopicReceived.Topic.type) {
        case ProviderChatType.TOPIC:
          const topicPatientItems = [...componentState.topicPatientItems];
          index = topicPatientItems.findIndex(p => p.patientId === componentState.createTopicReceived.patientId && p.facilityId === componentState.createTopicReceived.facilityId);
          if (componentState.createTopicReceived.Topic.recipientIds.includes(user.userid) && componentState.createTopicReceived.Topic.createdBy !== user.userid) {
            componentState.createTopicReceived.Topic.unreadCount = 1;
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
            topicPatientItems.push(newItem)
          }
          handleIndividualChange(topicPatientItems, "topicPatientItems");
          break;
        case ProviderChatType.STICKY_NOTE:
          const stickyNotePatientItems = [...componentState.stickyNotePatientItems];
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
            stickyNotePatientItems.push(newItem)
          }
          handleIndividualChange(stickyNotePatientItems, "stickyNotePatientItems");
          break;
      }
    }
  }, [componentState.createTopicReceived])

  useEffect(() => {
    if (componentState.providerChatMessageReceived) {
      const updatedTopicPatientItems = componentState.topicPatientItems.map(item => ({
        ...item,
        topics: item.topics.map(topic => {
          if (topic.conversationId !== componentState.providerChatMessageReceived?.providerChatId) {
            return topic;
          }
          const msg = componentState.providerChatMessageReceived;
          return {
            ...topic,
            unreadCount:
              msg?.createdBy !== user.userid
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
  }, [componentState.providerChatMessageReceived])

  useEffect(() => {
    if (componentState.itemChatUpdate) {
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
      handleIndividualChange(updatedTopics, "topicPatientItems");
    }
  }, [componentState.itemChatUpdate]);

  useEffect(() => {
    if (componentState.updateTopicReceived && componentState.updateTopicReceived.facilityId === facilityId) {
      let index = -1;
      switch (componentState.updateTopicReceived.Topic.type) {
        case ProviderChatType.TOPIC:
          const topicPatientItems = [...componentState.topicPatientItems];
          index = topicPatientItems.findIndex(p => p.patientId === componentState.updateTopicReceived.patientId && p.facilityId === componentState.updateTopicReceived.facilityId);
          if (index >= 0) {
            const topics = [...topicPatientItems[index].topics];
            const topicIndex = topics.findIndex(t => t.id === componentState.updateTopicReceived.Topic.id);

            if (topicIndex >= 0) {
              topics[topicIndex] = { ...componentState.updateTopicReceived.Topic, unreadCount: topics[topicIndex].unreadCount };
            }
            topicPatientItems[index].topics = topics;
          }
          handleIndividualChange(topicPatientItems, "topicPatientItems");
          // handleIndividualChange(componentState.updateTopicReceived.Topic.messageDetail, "providerChatMessageReceived");
          break;
        case ProviderChatType.STICKY_NOTE:
          const stickyNotePatientItems = [...componentState.stickyNotePatientItems];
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
          break;
      }
    }
  }, [componentState.updateTopicReceived])

  useEffect(() => {
    if (componentState.removeContributorRecieved && componentState.removeContributorRecieved.patientId === patientId && componentState.removeContributorRecieved.facilityId === facilityId && componentState.removeContributorRecieved?.hasUnread) {
      const topicPatientItems = [...componentState.topicPatientItems];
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
          handleIndividualChange(topicPatientItems, "topicPatientItems");
        }
      }
    }
  }, [componentState.removeContributorRecieved])

  useEffect(() => {
    if (componentState.notificationDeletedReceived) {
      switch (componentState.notificationDeletedReceived.type) {
        case ProviderChatType.TOPIC:
          const topicPatientItems = [...componentState.topicPatientItems].map(item => {
            return {
              ...item,
              topics: item.topics.filter(
                p => p.conversationId !== componentState.notificationDeletedReceived.id
              )
            }
          });

          handleIndividualChange(topicPatientItems, "topicPatientItems");
          break;
        case ProviderChatType.STICKY_NOTE:
          const stickyNotePatientItems = [...componentState.stickyNotePatientItems].map(item => {
            return {
              ...item,
              topics: item.topics.filter(
                p => p.conversationId !== componentState.notificationDeletedReceived.id
              )
            }
          });

          handleIndividualChange(stickyNotePatientItems, "stickyNotePatientItems");
          break;

      }
    }
  }, [componentState.notificationDeletedReceived])

  useEffect(() => {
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
  }, [componentState.resolvedTopicReceived])

  useEffect(() => {
    if (componentState.messageMarkRead) {
      switch (componentState.messageMarkRead.type) {
        case ProviderChatType.CHAT:
          break;
        case ProviderChatType.TOPIC:
          if (componentState.messageMarkRead.recipientRead === user.userid) {
            const updatedTopicPatientItems = [...componentState.topicPatientItems].map(item => ({
              ...item,
              topics: item.topics.map(topic => ({
                ...topic,
                unreadCount: topic.conversationId === componentState.messageMarkRead?.id
                  ? (componentState.messageMarkRead.isRead ? 0 : topic.unreadCount + 1)
                  : topic.unreadCount
              }))
            }));
            handleIndividualChange(updatedTopicPatientItems, "topicPatientItems");
          }
          break;
        case ProviderChatType.STICKY_NOTE:
          if (componentState.messageMarkRead.recipientRead === user.userid) {
            const updatedTopicPatientItems = [...componentState.stickyNotePatientItems].map(item => ({
              ...item,
              topics: item.topics.map(topic => ({
                ...topic,
                recipientIds: topic.conversationId === componentState.messageMarkRead?.id ? [componentState.messageMarkRead.recipientRead, ...topic.recipientIds]
                  : [...topic.recipientIds]
              }))
            }));
            handleIndividualChange(updatedTopicPatientItems, "stickyNotePatientItems");
          }
      }
    }
  }, [componentState.messageMarkRead])

  useEffect(() => {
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
  }, [componentState.updateContributorReceived])

  const renderAddIcon = () => {
    return <AddIcon fontSize="small" style={{ color: '#249304', width: '0.75em', height: '0.75em' }} />
  }

  useEffect(() => {
    if (componentState.muteConversationReceived) {
      const participant = componentState.muteConversationReceived.participant;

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
    }
  }, [componentState.muteConversationReceived])

  const getListPatientTopicData = async (pageNumber?: number, searchPhrase?: string, isResetData?: boolean, patientId?: string) => {
    if ((!componentState.providerChatPaging.hasMoreData || componentState.isLoadTopic) && !isResetData) {
      return;
    }
    if (!pageNumber) {
      pageNumber = componentState.providerChatPaging.pageNumber;
    }
    if (pageNumber === 0) {
      pageNumber = 1;
    }
    handleIndividualChange(true, "isLoadTopic");
    const response = await providerChatService.getListPatientTopics(pageNumber, pageSize, searchPhrase, [componentState.type.toString()], patientId, facilityId, componentState.ignoreCache);
    switch (componentState.type.toString()) {
      case "1":
        handleIndividualChange(response.data, "topicPatientItems");
        break;
      case "2":
        handleIndividualChange(response.data, "stickyNotePatientItems");
        break;
    }
    handleMultipleChange({
      isLoadTopic: false,
      providerChatPaging: {
        hasMoreData: response.hasMoreData,
        pageNumber: response.nextPage,
        pageSize: response.pageSize,
      },
      searchPhrase: searchPhrase,
      totalTopic: response.total,
      forceRefresh: false,
      ignoreCache: false
    })
    sessionStorage.removeItem(ignoreCacheKey);
  }

  const fetchTopicPatientItem = async () => {
    try {
      await getListPatientTopicData(1, componentState.searchPhrase, true, patientId);
    } catch (error) {
      console.error("Failed to fetch conversation data:", error);
    }
  };

  useEffect(() => {
    fetchTopicPatientItem();
  }, [patientId, componentState.type])

  const handleOnClick = (id: string | null, isViewAll: boolean, type: number | null, patientId?: string | null) => {
    if (!hasAssignInboxFunction) return;
    if (id || isViewAll) {
      RedirectToProviderChat(claims, globalInfo, null, null, id, type, patientId);
      sessionStorage.setItem(SVN_DIRECT_MESSAGE_CHAT_ID, id ?? '')
    }
  }

  const totalTopicCount = useMemo(() => {
    switch (componentState.type) {
      case ProviderChatType.TOPIC:
        return componentState.topicPatientItems.find(x => x.patientId === patientId)?.topics.length ?? 0;
      case ProviderChatType.STICKY_NOTE:
        return componentState.stickyNotePatientItems.find(x => x.patientId === patientId)?.topics.length ?? 0;
      default:
        return 0;
    }
  }, [
    componentState.type,
    componentState.topicPatientItems,
    componentState.stickyNotePatientItems
  ]);

  return (
    <div className='discussion-widget-container chartTable'>
      <div className='discussion-widget-header mb-1'>
        <CRow>
          <CCol md={6} className='m-auto'>
            <span style={{ color: '#000', fontSize: '14px', fontWeight: '600' }}>{`Discussions`}</span><span style={{ color: "gray", fontSize: "12px" }}> {` (${totalTopicCount})`}</span>
          </CCol>
          <CCol md={6}>
            <div className='d-flex justify-content-center'>
              <SecondaryIconButton
                tooltipContent={""}
                icon={renderAddIcon()}
                callback={() => handleIndividualChange(true, 'showModal')}
                showTooltip={false}
              />
              {view === ProviderChatView.PATIENT_CHART && <CFormSelect
                className='mx-2 w-fit'
                options={options}
                defaultValue={ProviderChatType.STICKY_NOTE.toString()}
                onChange={(e) => handleIndividualChange(Number(e.target.value), "type")}
              ></CFormSelect>}
            </div>
          </CCol>
        </CRow>
      </div>
      <div className='progress-notes-list-group'>
        {componentState.type === ProviderChatType.TOPIC &&
          <ListTopics view={ProviderChatView.PATIENT_CHART} topics={componentState.topicPatientItems.find(x => x.patientId === patientId)?.topics} users={componentState.providerResponse} redirectTopic={handleOnClick} patientId={patientId} isLoad={componentState.isLoadTopic} />
        }
        {componentState.type === ProviderChatType.STICKY_NOTE &&
          <ListStickyNotes view={ProviderChatView.PATIENT_CHART} topics={componentState.stickyNotePatientItems.find(x => x.patientId === patientId)?.topics} redirectStickyNote={handleOnClick} patientId={patientId} />
        }
      </div>
      {componentState.type === ProviderChatType.TOPIC?
        <NewTopicModal
          visible={componentState.showModal}
          setVisible={(value) => handleIndividualChange(value, 'showModal')}
          patientId={patientId}
          facilityId={facilityId}
          forceRefresh={() => handleIndividualChange(true, 'forceRefresh')}
        /> :
        <NewStickyNoteModal
          visible={componentState.showModal}
          setVisible={(value) => handleIndividualChange(value, 'showModal')}
          patientId={patientId}
          facilityId={facilityId}
          forceRefresh={() => handleIndividualChange(true, 'forceRefresh')}
        />}
    </div>
  )
}

export default DiscussionWidget