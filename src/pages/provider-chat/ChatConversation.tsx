import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChatItem, ChatMessage, MessagesPagingModel, providerChatService } from "../../services/ProviderChatService";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import configData from '../../config.json'
import { CCol, CRow, CSpinner } from "@coreui/react-pro";
import { t } from "i18next";
import debounce from "@mui/material/utils/debounce";
import seenIcon from '../../assets/images/provider-chat/seen-icon.png'
import { ProviderResponse } from "services/ProviderService";
import AvatarParticipant from "./AvatarParticipant";
import ChatConversationHeader from "./ChatConversationHeader";
import ChatConversationInput from "./ChatConversationInput";
import ChatConversationMessage from "./ChatConversationMessage";
import ChatConversationActionButton from "./ChatConversationActionButton";
import { useProviderChatContext } from "./ProviderChatContext";
import { messagingHelper } from "views/messaging/MessagingHelper";
import { ProviderChatType } from "constants/enums";
import { Reference } from "services/ReferenceService";
import OverflowToolTip from "components/tooltip/OverflowTooltip";

export interface ChatItemProps {
  messageReceived?: ChatMessage | null,
  children?: React.ReactNode,
  conversationCreateReturn?: ChatItem,
  updateReadMessage?: (id: string | undefined | null, count: number) => void,
  chatItem?: ChatItem | null,
  providerResponse?: ProviderResponse[],
  newChat: boolean,
  handleAfterCreatedChat: () => void,
  refSuffix: Reference[]
}
const avatarProps = { width: 35, height: 35, color: 'black', backgroundColor: '#d5d8de', fontSize: 14, className: "text-truncate" };
function ChatConversation({ messageReceived, conversationCreateReturn, updateReadMessage, chatItem, providerResponse, newChat, handleAfterCreatedChat, refSuffix }: ChatItemProps) {
  const userSelector = (state: RootState) => state.auth.user;
  const { signalRconnection } = useProviderChatContext();
  const user = useSelector(userSelector);
  const dateFormat = useMemo(
    () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
    [user]
  );
  const timeFormat = useMemo(
    () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
    [user]
  );
  const pageSize = 50;
  const [messagesPaging, setMessagesPaging] = useState<MessagesPagingModel>({ nextPage: 1, pageSize: pageSize, hasMoreData: true });
  const [secureConversationMessages, setSecureConversationMessage] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef(null);
  const [isLoadMore, setIsLoadMore] = useState<boolean>(false);
  const messageRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [updateTime, setUpdateTime] = useState(Date.now());
  const [findId, setFindId] = useState<string | null | undefined>(null)
  const [scrollId, setScrollId] = useState<string | null | undefined>(null)
  const [messageMarkRead, setMessageMarkRead] = useState<any | null | undefined>(null);
  const [replyMessage, setReplyMessage] = useState<ChatMessage | null>();
  const [sendingMessage, setSendingMessage] = useState<ChatMessage | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<ProviderResponse[]>([]);
  const [providers, setProviders] = useState<ProviderResponse[] | undefined>(providerResponse);
  const markReadInProgressRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (chatItem?.id) {
      markReadInProgressRef.current.clear();
      setSecureConversationMessage([]);
      debouncedLoadMessages(chatItem.id, true, true);
    }
  }, [chatItem?.id]);
  const debouncedLoadMessages = debounce(async (chatId: string, isResetData: boolean, isScroll: boolean) => {
    loadMesssages(chatId, isResetData, isScroll);
  }, 500);
  useEffect(() => {
    if (messageReceived && messageReceived.providerChatId === chatItem?.id) {
      setSecureConversationMessage([...secureConversationMessages, messageReceived]);
    }
  }, [messageReceived]);
  useEffect(() => {
    if (scrollId) {
      const activeItem = document.querySelector(`#message-item-read-${scrollId}`) || document.querySelector(`#message-item-unread-${scrollId}`);
      if (activeItem) {
        activeItem.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [scrollId])
  useEffect(() => {
    if (messageMarkRead) {
      const updatedMessages = secureConversationMessages ? [...secureConversationMessages] : [];

      const indexMessage = updatedMessages.findIndex(
        (message) => message.id === messageMarkRead.messageId
      );

      if (indexMessage !== -1) {
        const recipients = updatedMessages[indexMessage]?.providerChatMessagesRecipients;
        if (Array.isArray(recipients)) {
          const indexRecipient = recipients.findIndex(
            (recipient) =>
              recipient.recipientId === messageMarkRead.recipientRead && !recipient.isRead
          );

          if (indexRecipient !== -1) {
            updatedMessages[indexMessage].providerChatMessagesRecipients = recipients.map(
              (recipient, idx) =>
                idx === indexRecipient ? { ...recipient, isRead: true } : recipient
            );
            setSecureConversationMessage(updatedMessages);
          }
        }
      }
    }
  }, [messageMarkRead, secureConversationMessages]);
  useEffect(() => {
    const interval = setInterval(() => {
      setUpdateTime(Date.now());
    }, 60000);
    if (!signalRconnection) return;
    const handleMarkRead = (message: string) => {
      try {
        const obj = JSON.parse(message);
        if (obj) setMessageMarkRead(obj);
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
  const getTimeDisplay = (createdDate: string) => {
    return messagingHelper.getTimeDisplay(createdDate, timeFormat, dateFormat, true, updateTime);
  };
  const handleScroll = debounce(async () => {
    if (isLoadMore) {
      return;
    }
    const container = messagesEndRef.current;
    if (container) {
      const { scrollTop } = container;
      if (scrollTop <= 10) {
        await loadMesssages(chatItem?.id ?? '', false, true);
      }
    }
  }, 100);

  useEffect(()=>{
    if (chatItem?.facilityId){
      providerChatService.getProvidersByOrgId(user.orgid, chatItem?.facilityId ?? '').then((providers)=>{
        setProviders(providers);
      });
    }
  }, [chatItem?.facilityId])

  const handleIntersection = useCallback((entries: any[]) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const currentSecureConversationMessages = [...secureConversationMessages];
        const message = secureConversationMessages.find(p => p.id === entry.target.id.replace('message-item-unread-', ''));
        if (message) {
          if (message.providerChatAttachments && message.providerChatAttachments?.length > 0 && !message.isRenderFile){
            const index = currentSecureConversationMessages.findIndex(m => m.id === message.id);
            if (index !== -1) {              
              currentSecureConversationMessages[index] = {
                ...currentSecureConversationMessages[index],
                isRenderFile: true
              };
            }
          }
          if (isUnreadMessage(message) && message.id && !markReadInProgressRef.current.has(message.id)) {
            markReadInProgressRef.current.add(message.id);
            const data = {
              id: chatItem?.id,
              isRead: true,
              messageId: message.id
            }
            providerChatService.markReadChat(data).then(response => {
              if (response.succeeded) {
                currentSecureConversationMessages.forEach(msg => {
                  if (msg.id === message.id) {
                    const index = msg.providerChatMessagesRecipients?.findIndex(p => p.recipientId === user.userid) ?? -1;
                    if (index !== -1 && msg.providerChatMessagesRecipients) {
                      msg.providerChatMessagesRecipients[index].isRead = true;
                    }
                    return;
                  }
                });
                setSecureConversationMessage(currentSecureConversationMessages);
                if (updateReadMessage)
                  updateReadMessage(chatItem?.id, currentSecureConversationMessages.filter(p => isUnreadMessage(p) && p.createdBy !== user.userid).length);
              } else {
                markReadInProgressRef.current.delete(message.id!);
              }
            }).catch(() => {
              markReadInProgressRef.current.delete(message.id!);
            });
          }
        }else{
          const message = secureConversationMessages.find(p => p.id === entry.target.id.replace('message-item-read-', ''));
          let isChange = false;
          if (message && message.providerChatAttachments && message.providerChatAttachments?.length > 0 && !message.isRenderFile){
            const index = currentSecureConversationMessages.findIndex(m => m.id === message.id);
            if (index !== -1) {
              isChange = true;
              currentSecureConversationMessages[index] = {
                ...currentSecureConversationMessages[index],
                isRenderFile: true
              };
            }
          }
          if(isChange){
            setSecureConversationMessage(currentSecureConversationMessages);
          }
        }
      }
    });
  }, [secureConversationMessages, chatItem?.id]);
  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersection, {
      root: null,
      rootMargin: "0px",
      threshold: 0.2,
    });

    Object.keys(messageRefs.current).forEach((key) => {
      const ref = messageRefs.current[key];
      if (ref) observer.observe(ref);
    });

    return () => {
      Object.keys(messageRefs.current).forEach((key) => {
        const ref = messageRefs.current[key];
        if (ref) observer.unobserve(ref);
      });
    };
  }, [handleIntersection, secureConversationMessages]);
  const isUnreadMessage = (message: ChatMessage) => {
    return message.providerChatMessagesRecipients?.find(p => p.recipientId === user.userid && !p.isRead) !== undefined;
  }
  const listRecipientReadMessage = (message: ChatMessage) => {
    return message.providerChatMessagesRecipients?.filter(p => chatItem?.recipientIds.includes(p.recipientId) && p.isRead);
  }
  const loadMesssages = async (chatId: string, isResetData: boolean, isScroll: boolean) => {
    if (isLoadMore && !isResetData) {
      return;
    }
    if (messagesPaging.hasMoreData || isResetData) {
      setIsLoadMore(true);
      const pageNumber = isResetData ? 1 : messagesPaging.nextPage;
      const response = await providerChatService.getChatMessages(chatId, pageNumber, messagesPaging.pageSize, chatItem?.type);
      setIsLoadMore(false);
      if (response) {
        if (!isResetData) {
          setSecureConversationMessage([...response.data, ...secureConversationMessages]);
          if (isScroll) {
            const tempSecureConversationMessages = [...response.data];
            const id = tempSecureConversationMessages.reverse()[0]?.id;
            const activeItem = document.querySelector(`#message-item-read-${id}`);
            if (activeItem) {
              activeItem.scrollIntoView();
            }
          }
        } else {
          setSecureConversationMessage(response.data);
          if (isScroll) {
            const tempSecureConversationMessages = [...response.data];
            const id = tempSecureConversationMessages?.reverse()[0]?.id;
            setScrollId(id);
          }
        }
        setMessagesPaging(response);
      }
    }
  };
  const scrollToMessage = (message: ChatMessage | undefined) => {
    const activeItem = document.querySelector(`#message-item-read-${message?.id}`);
    if (activeItem) {
      activeItem.scrollIntoView({ behavior: 'smooth' });
      setFindId(null);
    }
    else {
      setFindId(message?.id);
    }
  }

  useLayoutEffect(() => {
    if (findId) {
      const scrollToActiveItem = async () => {
        const activeItem = document.querySelector(`#message-item-read-${findId}`);
        if (activeItem) {
          activeItem.scrollIntoView({ behavior: 'smooth' });
          setFindId(null);
        } else {
          await loadMesssages(chatItem?.id ?? '', false, false);
        }
      };
      scrollToActiveItem();
    }
  }, [findId, messagesPaging]);
  const renderSeen = (message: ChatMessage) => {
    const lastMessage = secureConversationMessages[secureConversationMessages.length - 1];
    if (lastMessage !== message || lastMessage?.createdBy !== user.userid) {
      return null;
    }
    const listSeen = listRecipientReadMessage(lastMessage) ?? [];
    if (listSeen.length === 0) {
      return null;
    }
    return (
      <div className="seen-avatar-container">
        {chatItem?.isGroup ? <OverflowToolTip
          title={
            <div>
              {listSeen.map((item, index) => (
                <div key={index} style={{ marginBottom: '0.5rem' }}>
                  <span>{`${messagingHelper.getContact(user, chatItem, item.recipientId)?.at(0)?.firstName} ${messagingHelper.getContact(user, chatItem, item.recipientId)?.at(0)?.lastName}`}</span>
                </div>
              ))}
            </div>
          } placement="bottom-start" arrow>
          <img src={seenIcon} style={{ width: 18, height: 18 }}></img>
        </OverflowToolTip>
          : <img src={seenIcon} style={{ width: 18, height: 18 }}></img>
        }
      </div>)
  }
  const getTitle = (): string => {
    return selectedProvider.map(p => p.fullname).join(', ');
  }
  return (
    <>
      {/* Header */}
      <ChatConversationHeader chatItem={chatItem} providerResponse={providers} isNewChat={newChat} setSelectedProvider={setSelectedProvider} refSuffix={refSuffix}/>
      {/* Chat Container */}
      <div className="provider-chat-container">
        <div className="chat-messages" ref={messagesEndRef} onScroll={handleScroll}>
          {isLoadMore && <div style={{ display: "flex", alignContent: "center", justifyContent: "center", width: "100%" }}>
            <CSpinner color="primary" variant="grow" />
            <CSpinner color="secondary" variant="grow" />
            <CSpinner color="success" variant="grow" />
          </div>
          }
          {secureConversationMessages.length > 0 && !newChat ? secureConversationMessages.map(message => (
            <div className={message === secureConversationMessages[0] ? "mt-35" : ""} key={message.id}>
              <div id={`message-item-${(!isUnreadMessage(message) || message.createdBy === user.userid) ? 'read' : 'unread'}-${message.id}`} key={message.id} ref={(el) => (messageRefs.current[message.id ?? ''] = el)} style={{ position: 'relative' }}>
                {!message.isSystemGenerate && <CRow>
                  <CCol sm={1} style={{ width: 40, display: 'flex', alignItems: 'end', marginBottom: 10 }}>
                    {/* <AvatarParticipant contact={messagingHelper.getContact(user, chatItem, message.createdBy)?.at(0)} {...avatarProps} /> */}
                  </CCol>
                  <CCol>
                    <span className={`${message.createdBy === user.userid ? 'message-info-right' : 'message-info'}`}>{message.createdBy !== user.userid && <span>{messagingHelper.getNameSender(message.createdBy, chatItem)}</span>} <span>{getTimeDisplay(message.createdDate ?? "")}</span></span>
                  </CCol>
                </CRow> }
                <CRow>
                  {message.createdBy !== user.userid && !message.isSystemGenerate && (
                    <CCol sm={1} style={{ width: 40, display: 'flex', alignItems: 'end', marginBottom: 10 }}>
                      <AvatarParticipant contact={messagingHelper.getContact(user, chatItem, message.createdBy)?.at(0)} {...avatarProps} />
                    </CCol>
                  )}
                  {!message.isSystemGenerate && <CCol sm={message.createdBy !== user.userid ? 11 : 12}>
                    <div
                      className={`message-row ${message.createdBy === user.userid ? 'right' : 'left'}`}
                    >
                      <div className="message-bubble">
                        <div className={`action-row ${message.createdBy === user.userid ? 'right' : 'left'}`}>
                          <ChatConversationActionButton message={message} setReplyMessage={setReplyMessage} />
                        </div>
                        <ChatConversationMessage message={message} chatItem={chatItem} isQuote={false} level={0} scrollToMessage={scrollToMessage} updateTime={updateTime} />
                      </div>
                    </div>
                  </CCol>}
                </CRow>
                {!message.isSystemGenerate && <div className={`${message.createdBy === user.userid ? 'message-info-right' : 'message-info-left'}`}>
                  {/* <span style={{ marginBottom: 5 }}>{getTimeDisplay(message.createdDate ?? "")}</span> */}
                  {renderSeen(message)}
                </div>}
                {message.isSystemGenerate &&
                  <span
                    style={{
                      whiteSpace: 'pre-line',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      textAlign: 'center',
                      width: '100%',
                      height: '100%',
                      fontStyle: 'italic',
                      fontSize: 11,
                      marginLeft: 20,
                      marginTop: 5,
                      marginBottom: 5,
                      color: '#888'
                    }}
                  >
                    {message.message}
                  </span>
                }
              </div>
            </div>

          )) : (<div id={`message-item-read-${conversationCreateReturn?.id}`} key={conversationCreateReturn?.id}>
            <div
              className={`message-row right`}
            >
              {conversationCreateReturn?.lastMessage && (
                <>
                  <div className="message-bubble">
                    <span style={{ whiteSpace: 'pre-line' }}>{conversationCreateReturn.lastMessage}</span>
                  </div>
                </>
              )}
            </div>
          </div>)}
          {sendingMessage && (
            <div id={`message-item-sending`} key={sendingMessage.id}>
              <div className="message-row right">
                {sendingMessage.message && (
                  <>
                    <div className="message-bubble">
                      <div className="message-info-right">
                        <span>{t('directMessaging.texts.sending')}</span>
                      </div>
                      <span style={{ whiteSpace: 'pre-line' }}>{messagingHelper.renderText(sendingMessage.message, chatItem?.contacts, user)}</span>                      
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        <ChatConversationInput getTimeDisplay={getTimeDisplay}
          chatItem={chatItem}
          messageReply={replyMessage}
          updateSendingMessage={setSendingMessage}
          updateReplyMessage={setReplyMessage}
          isNewChat={newChat}
          handleAfterCreatedChat={handleAfterCreatedChat}
          selectedProvider={selectedProvider.map(p => p.userid)}
          title={getTitle()}
          type={ProviderChatType.CHAT}
          users={newChat ? [] : chatItem?.contacts.filter(p=>p.isDelete !== true) ?? []}
          isShowAllMention={true}
          refSuffix={refSuffix}
        />
      </div>
    </>
  );
}

export default ChatConversation;