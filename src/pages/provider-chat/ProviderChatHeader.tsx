import { CCol, CListGroup, CListGroupItem, CRow, CSpinner } from "@coreui/react-pro";
import { Badge, Box, ClickAwayListener, SxProps } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChatItem, ChatMessage, providerChatService } from "../../services/ProviderChatService";
import { useSelector } from "react-redux";
import { RootState } from "reducers";
import NotificationIcon from "assets/images/provider-chat/chat-bubble.png"
import configData from '../../config.json'
import { RedirectToProviderChat } from "helpers/MenuHelper";
import { SVN_DIRECT_MESSAGE_CHAT_ID } from "constants/globalConstants";
import { Severity } from "components/notifications/GeneralSnackBar";
import { chatProviderItemId } from "constants/globalConstants";
import { useGlobalContext } from '../../hooks/useCustomContexts';
import { useProviderChatContext } from "./ProviderChatContext";
import { messagingHelper } from "views/messaging/MessagingHelper";
import BubbleChartOutlinedIcon from '@mui/icons-material/BubbleChartOutlined';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import { KeyValuePair } from "services/AdministrationService";
import { ProviderChatType } from "constants/enums";

const styles: SxProps = {
  position: 'absolute',
  top: 40,
  right: 0,
  left: -380,
  width: 400,
  border: '2px solid #f8f9f9',
  p: 1,
  bgcolor: 'background.paper',
  boxShadow: "2px 5px 5px #808080"
};
function ProviderChatHeader() {
  const numberChatShow : number = 3;
  // #region CHAT
  const globalInfo = useGlobalContext()
  const user = useSelector((state: RootState) => state.auth.user);
  const { signalRconnection } = useProviderChatContext();
  const [openChatNotification, setChatNotificationOpen] = useState(false);
  const [providerChatMessageReceived, setProviderChatMessageReceived] = useState<ChatMessage | null>(null);
  const [messageMarkRead, setMessageMarkRead] = useState<any | null | undefined>(null)
  // const [openNewChat, setOpenNewChat] = useState<boolean>(false);
  const [itemChatUpdate, setItemChatUpdate] = useState<ChatItem>();
  const menuStructureSelector = useSelector((state: RootState) => state.auth.menuStructure);
  const [hasAssignFunction, setHasAssignFunction] = useState<boolean>(false);
  const [unreadChats, setUnreadChats] = useState<ChatItem[]>([]);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [newMesssage, setNewMessage] = useState<any>();
  const [muteConversationReceived, setMuteConversationReceived] = useState<any>();
  const [createdTopicReceived, setCreatedTopicReceived] = useState<any>();
  const [updatedTopicReceived, setUpdatedTopicReceived] = useState<any>();
  const [selectedOrgId, setSelectedOrgId] = useState<string | undefined>(sessionStorage.getItem("sorgid") ?? undefined)
  const [notificationDeletedReceived, setNotificationDeletedReceived] = useState<any>();
  const [notificationReceived, setNotificationReceived] = useState<any>();
  const [removePeopleToChatReceived, setRemovePeopleToChatReceived] = useState<any>();
  const [addPeopleToChatReceived, setAddPeopleToChatReceived] = useState<any>();
  const [removeContributorRecieved, setRemoveContributorRecieved] = useState<any>();
  const [addContributorRecieved, setAddContributorRecieved] = useState<any>();
  const [needRefresh, setNeedRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const handleStorageOrgId = useCallback(() => {
    const orgId = sessionStorage.getItem("sorgid")
    if (orgId) {
      setSelectedOrgId(orgId)
    }
  }, [])
  useEffect(() => {
    window.addEventListener('storage', handleStorageOrgId)
    return () => {
      window.removeEventListener('storage', handleStorageOrgId)
    }
  }, [handleStorageOrgId])
  const dateFormat = useMemo(
    () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
    [user]
  );
  const timeFormat = useMemo(
    () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
    [user]
  );
  const claims = user?.claims;
  useEffect(() => {
    if (!signalRconnection) return;
    const hasAssignFunction = messagingHelper.getAssignFunction(chatProviderItemId, menuStructureSelector);
    setHasAssignFunction(hasAssignFunction);

    if (hasAssignFunction) {
      providerChatService.getUnreadChatCount().then(response => {
        setUnreadChatCount(response);
      });
      signalRconnection?.on("NotificationReceived", (message) => {
        const response = JSON.parse(message);
        const obj = response.data;
        if (obj) {
          setNotificationReceived(obj);          
          if(!response.isSilent){
            setNewMessage(obj);
          }
        }
      });

      signalRconnection?.on("MarkReadChatMessage", (message) => {
        const obj = JSON.parse(message);
        setMessageMarkRead(obj);
      });

      signalRconnection?.on("ProviderChatMessageReceived", (message) => {
        const obj: ChatItem = JSON.parse(message);
        if (obj) {
          setProviderChatMessageReceived(obj);
        }
      });
      signalRconnection?.on("UpdateProviderChat", (message) => {
        const obj = JSON.parse(message);
        if (obj) {
          setItemChatUpdate(obj);
        }
      });
      signalRconnection?.on("MuteConversationReceived", (message) => {
        const obj = JSON.parse(message);
        setMuteConversationReceived(obj);
      });
      signalRconnection?.on("CreateTopic", (message) => {
        const obj = JSON.parse(message);
        setCreatedTopicReceived(obj);
        handleIgnoreCache(obj.patientId, obj.facilityId);
      });
      signalRconnection?.on("UpdateTopic", (message) => {
        const obj = JSON.parse(message);
        setUpdatedTopicReceived(obj);
        handleIgnoreCache(obj.patientId, obj.facilityId);
      });
      signalRconnection?.on("ResolvedTopic", (message) => {
        const obj = JSON.parse(message);
        handleIgnoreCache(obj.PatientId, obj.FacilityId);
      });
      signalRconnection?.on("NotificationDeleted", (message) => {
        const obj = JSON.parse(message);
        handleIgnoreCache(obj.patientId, obj.facilityId);
        setNotificationDeletedReceived(obj);
      })
      signalRconnection?.on("RemovePeopleToChat", (message) => {
        const obj = JSON.parse(message);
        setRemovePeopleToChatReceived(obj);
      })
      signalRconnection?.on("RemoveContributor", (message) => {
        const obj = JSON.parse(message);
        setRemoveContributorRecieved(obj);
      });
      signalRconnection?.on("AddContributor", (message) => {
        const obj = JSON.parse(message);
        setAddContributorRecieved(obj);
      });
      signalRconnection?.on("AddPeopleToChat", (message) => {
        const obj = JSON.parse(message);
        setAddPeopleToChatReceived(obj);
      });
    }
  }, [signalRconnection])

  const handleIgnoreCache = (patientId: string, facilityId: string) => {
    const cacheKeys = [
      `__ignoreCache_PatientChart_${patientId}_${facilityId}`,
      `__ignoreCache_PatientDetail_${patientId}_${facilityId}`,
    ];

    cacheKeys.forEach(key => sessionStorage.setItem(key, "true"));
  };

  useEffect(() => {
    if (itemChatUpdate) {
      let currentChats = [...unreadChats];
        const index = currentChats.findIndex(chat => chat.id === itemChatUpdate.id);
        if (index !== -1) {
          currentChats[index] = itemChatUpdate;
          setUnreadChats(currentChats);
        } else {
          if (itemChatUpdate.unreadCount > 0){
            currentChats.push(itemChatUpdate);
            setUnreadChats(currentChats);
          }
          
        }
    }
  }, [itemChatUpdate])
  useEffect(() => {
    if (providerChatMessageReceived && !providerChatMessageReceived.isSystemGenerate) {
      if (providerChatMessageReceived?.providerChatFacilityId && !user?.organizationpairs?.map((x: KeyValuePair) => x.key)?.includes(providerChatMessageReceived?.providerChatFacilityId)){
        return;
      }
      if(!providerChatMessageReceived.ignoreUnreadCount && providerChatMessageReceived.createdBy !== user.userid){
        const count = unreadChatCount + 1;
        setUnreadChatCount(count);
      }
      let currentChats = [...unreadChats];
        currentChats.find(p => p.id === providerChatMessageReceived.providerChatId)
        const index = currentChats.findIndex(chat => chat.id === providerChatMessageReceived.providerChatId);
        if (index !== -1) {
          currentChats[index].lastMessage = providerChatMessageReceived.message ?? 'Sent a file';
          currentChats[index].lastestDateMessage = providerChatMessageReceived.createdDate ?? '';
          const lastestChat = currentChats[index];
          currentChats = currentChats.filter(p => p.id !== lastestChat.id);
          currentChats = [lastestChat, ...currentChats];
          setUnreadChats(currentChats);
        }
    }
  }, [providerChatMessageReceived])
  useEffect(() => {
    if (createdTopicReceived /*&& createdTopicReceived.facilityId === selectedOrgId*/ && createdTopicReceived.Topic.createdBy !== user.userid && 
        ((createdTopicReceived.Topic.type === ProviderChatType.TOPIC && createdTopicReceived.Topic.recipientIds.includes(user.userid)))) {
      const topic = createdTopicReceived.Topic;
      topic.patient = {
        facilityId: createdTopicReceived.facilityId,
        facilityName: createdTopicReceived.facilityName,
        patientId: createdTopicReceived.patientId,
        patientFirstName: createdTopicReceived.patientFirstName,
        patientLastName: createdTopicReceived.patientLastName,
      }
      topic.unreadCount = 1;
      let currentChats = [...unreadChats];
      const index = currentChats.findIndex(chat => chat.id === topic.id);
      if (index === -1) {
        currentChats = [topic, ...currentChats];
        setUnreadChats(currentChats);
      }
      const count = unreadChatCount + 1;
      setUnreadChatCount(count);
    }
  }, [createdTopicReceived])

  useEffect(() => {
    if (updatedTopicReceived && updatedTopicReceived.Topic.type === ProviderChatType.TOPIC /*&& updatedTopicReceived.facilityId === selectedOrgId*/ && updatedTopicReceived.Topic.recipientIds.includes(user.userid)) {
      const topic = updatedTopicReceived.Topic;
      topic.patient = {
        facilityId: updatedTopicReceived.facilityId,
        facilityName: updatedTopicReceived.facilityName,
        patientId: updatedTopicReceived.patientId,
        patientFirstName: updatedTopicReceived.patientFirstName,
        patientLastName: updatedTopicReceived.patientLastName,
      }
      topic.unreadCount = 1;
      let currentChats = [...unreadChats];
        const index = currentChats.findIndex(chat => chat.id === topic.id);
        if (index !== -1) {
          currentChats[index] = {...topic, unreadCount: currentChats[index].unreadCount};
          setUnreadChats(currentChats);
          const count = unreadChatCount > 0 ? unreadChatCount - 1 : 0;
          setUnreadChatCount(count);
        }
    }
  }, [updatedTopicReceived])

  useEffect(() => {
    if (addContributorRecieved && addContributorRecieved.hasUnread) {
      const count = unreadChatCount + 1;
      setUnreadChatCount(count);
    }
  }, [addContributorRecieved])

  useEffect(() => {
    if (unreadChatCount > 0){
      setNeedRefresh(true);
    }else if(unreadChats.length > 0){
      setNeedRefresh(true);
    }
  }, [unreadChatCount])

  useEffect(() => {
    if (!messageMarkRead) return;

    const {
      isRead,
      recipientRead,
      type,
      hasUnread
    } = messageMarkRead;

    const isCurrentUser = user.userid === recipientRead;
    const isValidType = type !== ProviderChatType.STICKY_NOTE;

    if (!isCurrentUser || !isValidType) return;

    setUnreadChatCount(prev => {
      if (isRead && !hasUnread) {
        return prev > 0 ? prev - 1 : 0;
      }

      if (!isRead && hasUnread) {
        return prev + 1;
      }

      return prev;
    });

  }, [messageMarkRead, user.userid]);
  useEffect(() => {
    if (newMesssage) {
      if (newMesssage.patient?.facilityId && !user?.organizationpairs?.map((x: KeyValuePair) => x.key)?.includes(newMesssage.patient?.facilityId)){
        return;
      }
      const currentChats = [...unreadChats];
      if (!newMesssage.isMute) {
        globalInfo?.setSeverityType(Severity.Success);
        globalInfo?.setNotificationMessage(`You have a new message from ${messagingHelper.getNameSender(newMesssage.senderId ?? newMesssage.createdBy, newMesssage)}`);
      }
      if (newMesssage) {
        const index = currentChats.findIndex(chat => chat.id === newMesssage.id);
        if (index !== -1) {
          currentChats[index].unreadCount = 1;
        } else {
          currentChats.push(newMesssage);
        }
        setUnreadChats(currentChats);
      }
    }
  }, [newMesssage])

  useEffect(() => {
    const updatedChats = unreadChats.map((chat) =>
      chat.id === muteConversationReceived?.ProviderChatId
        ? { ...chat, isMute: muteConversationReceived?.IsMute }
        : chat
    );
    setUnreadChats(updatedChats);
  }, [muteConversationReceived])

  useEffect(()=>{
    if (notificationDeletedReceived && notificationDeletedReceived.type === ProviderChatType.STICKY_NOTE){
      return;
    }
    const updatedChats = unreadChats.filter(p=>p.conversationId !== notificationDeletedReceived.id);
    setUnreadChats(updatedChats);
    if (notificationDeletedReceived?.calUnreadAndMention?.[user.userid]?.UnreadCount > 0){
      const count = unreadChatCount > 0 ? unreadChatCount - 1 : 0;
      setUnreadChatCount(count);
    }
  }, [notificationDeletedReceived])

  useEffect(() => {
    if (notificationReceived) {
      let currentChats = [...unreadChats];
      const index = currentChats.findIndex(chat => chat.id === notificationReceived.id);
      if (index !== -1) {
        currentChats[index].lastMessage = notificationReceived.lastMessage ?? 'Sent a file';
        currentChats[index].unreadCount = notificationReceived.unreadCount;
        currentChats[index].lastestDateMessage = notificationReceived.lastestDateMessage ?? '';
        currentChats[index].isUnreadMention = notificationReceived.isUnreadMention;
      } else {
        if (!notificationReceived.patient?.facilityId || user?.organizationpairs?.map((x: KeyValuePair) => x.key).includes(notificationReceived.patient?.facilityId)) {
          const newItem = { ...notificationReceived, unreadCount: 1 };
          currentChats = [newItem, ...currentChats];
        }
      }
      setUnreadChats(currentChats);
    }
  }, [notificationReceived])

  useEffect(()=>{
    if (removePeopleToChatReceived) {
      const updatedChats = unreadChats.filter(p=>p.conversationId !== removePeopleToChatReceived.id);
      setUnreadChats(updatedChats);
      if (removePeopleToChatReceived.hasUnread){
        const count = unreadChatCount > 0 ? unreadChatCount - 1 : 0;
        setUnreadChatCount(count);
      }
    }
  }, [removePeopleToChatReceived])

  useEffect(()=>{
    if (addPeopleToChatReceived && addPeopleToChatReceived.hasUnread) {
      const count = unreadChatCount + 1;
      setUnreadChatCount(count);
    }
  }, [addPeopleToChatReceived])

  useEffect(()=>{
    if (removeContributorRecieved) {
      const updatedChats = unreadChats.filter(p=>p.conversationId !== removeContributorRecieved.conversationId);
      setUnreadChats(updatedChats);
      if (removeContributorRecieved.hasUnread){
        const count = unreadChatCount > 0 ? unreadChatCount - 1 : 0;
        setUnreadChatCount(count);
      }
    }
  }, [removeContributorRecieved])

  const handleChatBubleClick = () => {
    setChatNotificationOpen((prev) => !prev);
  };
  const handleOnClick = (id: string | null, isViewAll: boolean, type: ProviderChatType | null, patientId?: string | null) => {
    if (id || isViewAll) {
      RedirectToProviderChat(claims, globalInfo, null, null, id, type, patientId);
      setChatNotificationOpen(false);
      sessionStorage.setItem(SVN_DIRECT_MESSAGE_CHAT_ID, id ?? '')
    }
  }
  useEffect(() => {
    if (openChatNotification && needRefresh) {
      const fetchUnreadChats = async () => {     
        setIsLoading(true);   
        const data = await providerChatService.getUnreadChatMessages(numberChatShow);
        setUnreadChats(data);
        setNeedRefresh(false);
        setIsLoading(false);        
      };
      
      fetchUnreadChats();
    }
  }, [openChatNotification]);


  const handleClickAway = () => {
    setChatNotificationOpen(false);
  };
  // #endregion CHAT
  const getTimeDisplay = (createdDate: string) => {
    return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, false);
  };
  const renderItem = (item: ChatItem) => {
    if (item.type === ProviderChatType.CHAT) {
      return (
        <CRow>
          <CCol md={2} style={{ display: 'flex', alignItems: 'center', paddingLeft: '9px' }}>
            <div
              style={{
                position: 'absolute',
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'red',
                borderRadius: '50%',
                width: 8,
                height: 8,
                zIndex: 1,
                left: 3
              }}
            ></div>
            <div style={{
              position: 'relative',
              width: 42,
              height: 42,
              minHeight: 42,
              minWidth: 42,
              borderRadius: '50%',
              border: '1px solid transparent',
              padding: '2px',
              backgroundColor: '#e6e2f2',
              display: 'flex',
              alignItems: 'center',
              overflow: 'hidden',
              justifyContent: 'center',
              marginLeft: 4
            }}
            >
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1px',
                maxWidth: 32,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <ChatOutlinedIcon />
              </div>
            </div>
          </CCol>
          <CCol
            md={7}
            style={{ display: 'block', paddingLeft: '0px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span
              className="bold"
              style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              title={messagingHelper.getName(item, user)}
            >
              {messagingHelper.getName(item, user)}
            </span>
            <div className={`text-truncate ${item.unreadCount > 0 ? 'bold' : ''}`} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span>{messagingHelper.getProvider(item.senderId, item.contacts)}</span>{messagingHelper.renderText(item.lastMessage, item.contacts, user) ?? ""}
            </div>
          </CCol>
          <CCol md={3} style={{ paddingRight: '0px' }}>
            <div className={`${item.unreadCount > 0 ? 'bold d-flex flex-row-reverse' : 'd-flex flex-row-reverse'}`}>{getTimeDisplay(item.lastestDateMessage)}</div>
            {item.isUnreadMention && <span style={{
                          position: 'absolute',
                          right: 16,
                          color: '#ff0000',
                          fontWeight: 700
                        }}>@</span>}
          </CCol>
        </CRow>
      )
    }
    if (item.type === ProviderChatType.TOPIC) {
      return (
        <CRow>
          <CCol md={2} style={{ display: 'flex', alignItems: 'center', paddingLeft: '9px' }}>
            <div
              style={{
                position: 'absolute',
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'red',
                borderRadius: '50%',
                width: 8,
                height: 8,
                zIndex: 1,
                left: 3
              }}
            ></div>
            <div style={{
              position: 'relative',
              width: 42,
              height: 42,
              minHeight: 42,
              minWidth: 42,
              borderRadius: '50%',
              border: '1px solid transparent',
              padding: '2px',
              backgroundColor: '#e6e2f2',
              display: 'flex',
              alignItems: 'center',
              overflow: 'hidden',
              justifyContent: 'center',
              marginLeft: 4
            }}
            >
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1px',
                maxWidth: 32,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <BubbleChartOutlinedIcon />
              </div>
            </div>
          </CCol>
          <CCol
            md={7}
            style={{ display: 'block', paddingLeft: '0px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span
              className="bold"
              style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              title={messagingHelper.getName(item, user)}
            >
              {item.title}
            </span>
            <div className={`text-truncate `} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Patient: <span className={`${(item.unreadCount > 0 || !item.recipientIds.includes(user.userid)) ? 'bold' : ''}`}>{item.patient?.patientFirstName + ", " + item.patient?.patientLastName}</span>
            </div>
          </CCol>
          <CCol md={3} style={{ paddingRight: '0px' }}>
            <div className={`${(item.unreadCount > 0  || !item.recipientIds.includes(user.userid))? 'bold d-flex flex-row-reverse' : 'd-flex flex-row-reverse'}`}>{getTimeDisplay(item.lastestDateMessage)}</div>
          </CCol>
        </CRow>
      )
    }
  }
  if (!hasAssignFunction) { return null; }
  return (
    <>
      <ClickAwayListener
        mouseEvent="onMouseDown"
        touchEvent="onTouchStart"
        onClickAway={handleClickAway}>
        <Box sx={{ position: 'relative' }} style={{ marginTop: '5px', marginLeft: "auto", zIndex: 20}}>
          <span onClick={handleChatBubleClick} style={{ cursor: "pointer" }}>
            <Badge badgeContent={unreadChatCount} color="error" style={{ marginTop: "5px", marginRight: "0px" }}>
              <img src={NotificationIcon} width="20" height="20"/>
            </Badge>
          </span>
          {openChatNotification ? (            
            <Box sx={styles} className="border-end border-bottom border-2">
              <CRow>
                <CCol sm={10}>
                  <span style={{ fontSize: 18, fontWeight: "bold" }}>Messages</span>
                </CCol>
              </CRow>
              {isLoading ?
                <div style={{ alignContent: "center" }}>
                  <CSpinner color="primary" variant="grow" />
                  <CSpinner color="secondary" variant="grow" />
                  <CSpinner color="success" variant="grow" />
                </div>
                :
                <>
                  <CListGroup>
                    {unreadChats?.sort((a, b) => new Date(b.lastestDateMessage).getTime() - new Date(a.lastestDateMessage).getTime()).slice(0, numberChatShow).map((item, index) => (
                      <CListGroupItem
                        key={item.id + index}
                        className={`provider-chat-item`}
                        onClick={() => handleOnClick(item.id, false, item.type, item?.patient?.patientId)}
                        style={{ marginLeft: 2, border: 'none', cursor: 'pointer' }}>
                        {renderItem(item)}
                      </CListGroupItem>
                    ))}
                  </CListGroup>
                  {(!unreadChats || unreadChats.length === 0) && <CRow>
                    <CCol sm={12} style={{ display: "flex", alignItems: "left", textAlign: "left", justifyContent: "left" }}>
                      <span className="mb-2 mt-2">{"There are no unread message"}</span>
                    </CCol>
                  </CRow>}                  
                </>
              }
              <CRow>
                    <CCol sm={12} style={{ display: "flex", alignItems: "center", textAlign: "center", justifyContent: "center", }}>
                      <a href="#" onClick={(e) => { e.stopPropagation(); e.preventDefault(); handleOnClick(null, true, null, null); }}> {unreadChatCount <= numberChatShow ? "View All Messages" : `View ${unreadChatCount - numberChatShow} More Nottification`} </a>
                    </CCol>
              </CRow>
            </Box>
          ) : null}
        </Box>
      </ClickAwayListener>
      {/* {openNewChat ? (<CreateChatModal handleCloseModal={(objectReturn) => { setOpenNewChat(false); handleOnClick(objectReturn?.id, false, 0, null) }} />) : null} */}
    </>
  );
}
export default ProviderChatHeader