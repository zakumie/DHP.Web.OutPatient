import { CFormTextarea } from "@coreui/react-pro";
import { ChangeEvent, useContext, useEffect, useRef, useState } from "react";
import { ChatAttachment, ChatItem, ChatMessage, providerChatService } from "services/ProviderChatService";
import SendIcon from '@mui/icons-material/Send';
import fileIcon from '../../assets/images/provider-chat/file.svg'
import { GlobalContext } from "contexts/GlobalContext";
import configData from '../../config.json'
import { Severity } from "components/notifications/GeneralSnackBar";
import { t } from "i18next";
import attachmenticon from '../../assets/images/provider-chat/attachment.svg'
import ChatConversationMessagePatient from "./ChatConversationMessagePatient";
import ChatConversationMessageAttachment from "./ChatConversationMessageAttachment";
import ProviderChatMentionTextArea from "views/messaging/providerchat/ProviderChatMentionTextArea";
import { messagingHelper } from "views/messaging/MessagingHelper";
import { ProviderChatType } from "constants/enums";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import { Reference } from "services/ReferenceService";

export interface ChatConversationInputProps {
  chatItem?: ChatItem | null,
  getTimeDisplay: (time: string) => string,
  messageReply?: ChatMessage | null | undefined,
  updateSendingMessage?: (message: ChatMessage | null) => void,
  updateReplyMessage?: (message: ChatMessage | null) => void,
  isNewChat?: boolean,
  handleAfterCreatedChat?: () => void,
  selectedProvider: string[],
  title: string,
  type: ProviderChatType,
  users: any[],
  isShowAllMention?: boolean,
  refSuffix: Reference[]
}
function ChatConversationInput({ chatItem, getTimeDisplay, messageReply, updateSendingMessage, updateReplyMessage, isNewChat, handleAfterCreatedChat, selectedProvider, title, type, users, isShowAllMention, refSuffix }: ChatConversationInputProps) {
  const user = useSelector((state: RootState) => state.auth.user);
  const globalInfo = useContext(GlobalContext)
  const messageInputRef = useRef<any>(null);
  const [focus, setFocus] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSending, setSending] = useState(false);
  const [sendingMessage, setSendingMessage] = useState<ChatMessage | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [inputRawMessage, setInputRawMessage] = useState('');
  const [replyId, setReplyId] = useState<string | null>();
  const [replyMessage, setReplyMessage] = useState<ChatMessage | null>();
  // const [users, setUsers] = useState<any[]>([])

  useEffect(() => {
    if (messageReply) {
      setReplyId(messageReply?.id);
      setReplyMessage(messageReply);
      if (!isNewChat) {
        messageInputRef.current?.focus();
      }
    }
  }, [messageReply])

  useEffect(() => {
    if (sendingMessage) {
      const activeItem = document.querySelector(`#message-item-sending`);
      if (activeItem) {
        activeItem.scrollIntoView({ behavior: 'smooth' });
        setInputMessage('');
      }
    }
  }, [sendingMessage]);

  useEffect(() => {
    const result = messagingHelper.isAttachmentSizeValid(attachments);
    if (result.errors.length > 0) {
      globalInfo?.setSeverityType(Severity.Error);
      globalInfo?.setNotificationMessage(result.errors.map(error => error.description).join(';\n'));
    }
  }, [attachments]);

  useEffect(()=>{
    setInputMessage('');
    setInputRawMessage('');
  }, [chatItem, isNewChat])

  const handleChangeAttachments = (event: ChangeEvent<HTMLInputElement>): void => {
    const { target: { files } } = event;
    if (files) {
      const filesArray = [];
      for (let i = 0; i < files.length; i++) {
        if (configData.MAX_DIRECT_MESSAGING_ATTACHMENTS === filesArray.length) {
          const opt = {
            maxFileAttachment: configData.MAX_DIRECT_MESSAGING_ATTACHMENTS.toString()
          }
          globalInfo?.setSeverityType(Severity.Error);
          const error = t('directMessaging.notifications.maxFileAttachment', opt);
          globalInfo?.setNotificationMessage(`${error}`);
          event.target.value = '';
          return;
        }
        if (messagingHelper.isValidFile(files[i])) {
          filesArray.push(files[i]);
        }
      }
      setAttachments(filesArray);
      event.target.value = '';
      messageInputRef.current?.focus();
    }
  }
  const handleRemoveAttachment = (index: number) => {
    setAttachments((prevAttachments) =>
      prevAttachments.filter((_, i) => i !== index)
    );
  };
  const handleAttachmentClick = () => {
    document.getElementById('file-input')?.click();
  };
  const renderReplyMessage = (message: ChatMessage) => {
    if (!message) return null;
    return (
      <span style={{ whiteSpace: 'pre-line' }}>
        <div key={message.admission?.personOrg.person.id}
          className="message-bubble" style={{ marginBottom: 2, }}>
          {message.admission?.personOrg.person.id &&
            <ChatConversationMessagePatient message={message} />
          }
          <span style={{
            marginTop: 10,
            marginBottom: 10,
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "normal",
            maxHeight: "40px",
          }}>
            {message.message}
          </span>
          <ChatConversationMessageAttachment message={message} isQuote={true} isRenderFile={true} />
        </div>
      </span>
    );
  };
  const handleSendMessage = () => {
    if (isSending) {
      return;
    }
    if (inputRawMessage.trim() || attachments?.length > 0 || replyMessage) {
      setSending(true);
      const formData = new FormData();
      if (inputRawMessage?.trim()) {
        formData.append('Body', inputRawMessage.trim())
      }
      if (attachments.length > 0) {
        for (let i = 0; i < attachments.length; i++) {
          formData.append('Attachments', attachments[i] as File);
        }
      }
      if (replyId) {
        formData.append('replyId', replyId);
      }
      formData.append('chatId', chatItem?.id ?? '');
      const result = messagingHelper.isAttachmentSizeValid(attachments);
      if (result.errors.length > 0) {
        globalInfo?.setSeverityType(Severity.Error);
        globalInfo?.setNotificationMessage(result.errors.map(error => error.description).join(';\n'));
      }
      if (result.isNotExceed) {
        const sendingMessage: ChatMessage = {
          id: '',
          message: inputRawMessage.trim(),
          providerChatAttachments: []
        }
        if (attachments.length > 0) {
          for (let i = 0; i < attachments.length; i++) {
            const attachment: ChatAttachment = {
              id: '',
              name: attachments[i].name,
              secureConversationMessageId: '',
              createdDate: '',
              createdBy: '',
              updatedDate: ''
            }
            sendingMessage.providerChatAttachments?.push(attachment);
          }
        }
        setSendingMessage(sendingMessage as ChatMessage);
        updateSendingMessage && updateSendingMessage(sendingMessage as ChatMessage);
        if (isNewChat) {
          const { v4: uuidv4 } = require('uuid');
          const objectReturn = {
            id: uuidv4(),
            unreadCount: 0
          }
          formData.append("Id", objectReturn.id);
          // formData.append("Title", null);
          formData.append("Type", type.toString())
          selectedProvider.forEach((recipientId) => {
            formData.append("RecipientIds", recipientId);
          });
          providerChatService.createProviderChat(formData).then(response => {
            handleAfterCreatedChat && handleAfterCreatedChat();
            setReplyId(null);
            setReplyMessage(null);
            setInputMessage('');
            setInputRawMessage('');
            setSending(false);
            setAttachments([]);
            setSendingMessage(null);
            updateSendingMessage && updateSendingMessage(null);
            updateReplyMessage && updateReplyMessage(null);
          })
        } else {
          providerChatService.sendProviderMessage(formData).then(response => {
            setReplyId(null);
            setReplyMessage(null);
            setInputMessage('');
            setInputRawMessage('');
            setSending(false);
            setAttachments([]);
            setSendingMessage(null);
            updateSendingMessage && updateSendingMessage(null);
            updateReplyMessage && updateReplyMessage(null);
          });
        }

      } else {
        setSending(false);
      }
    }
  };
  return (
    <div className="message-input-container">
      <input
        id="file-input"
        type="file"
        style={{ display: 'none' }}
        multiple
        accept=".png, .jpg, .jpeg, .bmp, .xls, .xlsx, .csv, .pdf, .ppt, .pptx, .doc, .docx, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, .xml"
        onChange={handleChangeAttachments}
      />
      <div className="message-input" style={{ borderTop: '1px solid #ddd', padding: 10, }} 
            hidden={chatItem?.type === ProviderChatType.TOPIC && !chatItem?.contacts?.filter(p=>!p.isDelete).map(p=> p.id)?.includes(user.userid)}>
        <div className={focus ? "message-input-container-focus" : "message-input-container"}>
          {replyMessage && (
            <div className="quote-container">
              <div className="quote-message" style={{ paddingRight: 20, }}>
                <p className="mb-1">
                  <span style={{ fontSize: 14, fontWeight: "bold" }}>{messagingHelper.getNameSender(replyMessage.createdBy, chatItem)}</span>
                  <span style={{ fontSize: 12, color: "#888", marginLeft: 2 }}>{getTimeDisplay(replyMessage.createdDate ?? '')}</span>
                </p>
                {renderReplyMessage(replyMessage)}
                <button style={{zIndex: 2}} onClick={() => { setReplyMessage(null); setReplyId(null); updateReplyMessage && updateReplyMessage(null); }} className="close-quote">
                  ✕
                </button>
              </div>
            </div>
          )}
          {attachments.length > 0 && (
            <div className="attachments-container" style={{zIndex:2}}>
              <ul>
                {attachments.map((file, index) => (
                  <li key={index} className="attachment-item">
                    <img style={{ marginRight: 10, marginLeft: 5 }} src={fileIcon} />
                    <span>{file.name}</span>
                    <button onClick={() => handleRemoveAttachment(index)}>✕</button>
                  </li>
                ))}
              </ul>
              <button onClick={() => { setAttachments([]); }} className="close-quote">
                ✕
              </button>
            </div>
          )}

          {/* <CFormTextarea
            ref={messageInputRef}
            className={(replyMessage || attachments.length > 0) ? "message-input-area-reply" : "message-input-area-normal"}
            autoComplete="false"
            onChange={(e) => setInputMessage(e.target.value)}
            id='messageInput'
            placeholder="Type a reply..."
            onFocus={e => { setFocus(true) }}
            onBlur={e => { setFocus(false) }}
            style={{ paddingRight: 100 }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (e.shiftKey) {
                } else if (!isSending) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }
            }}
            rows={1}
            value={inputMessage}
            maxLength={5000}
          /> */}
          <ProviderChatMentionTextArea
            ref={messageInputRef}
            className={
              replyMessage || attachments.length > 0
                ? "message-input-area-reply"
                : "message-input-area-normal"
            }
            autoComplete="false"
            onChange={(e) => setInputMessage(e.target.value)}
            onRawValueChange={setInputRawMessage}
            id="messageInput"
            placeholder="Type a reply..."
            onFocus={(e) => setFocus(true)}
            onBlur={(e) => setFocus(false)}
            style={{ paddingRight: 100 }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (e.shiftKey) return;
                if (!isSending) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }
            }}
            rows={1}
            value={inputMessage}
            maxLength={5000}
            users={users}
            parent={chatItem}
            isShowAllMention={isShowAllMention}
            refSuffix={refSuffix}
          />
        </div>
        <div className="action-container" style={{
                                                  position: "absolute",
                                                  bottom: 10,
                                                  right: 10,
                                                  display: "flex",
                                                  gap: 12,
                                                  alignItems: "center",
                                                  zIndex: 1,
                                                  margin: 8
                                                }}>
          <img src={attachmenticon} className="secure-conversation-attachment" alt="attachment" onClick={handleAttachmentClick} style={{ alignItems: 'end'}} />
          <SendIcon onClick={handleSendMessage} style={{ alignItems: 'end', cursor: 'pointer', opacity: isSending ? 0.2 : 1 }} />
        </div>
      </div>
    </div>
  )
}
export default ChatConversationInput;