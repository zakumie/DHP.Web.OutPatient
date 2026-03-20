import { ChatItem, ChatMessage } from "services/ProviderChatService";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import configData from '../../config.json'
import ChatConversationMessagePatient from "./ChatConversationMessagePatient";
import ChatConversationMessageAttachment from "./ChatConversationMessageAttachment";
import { messagingHelper } from "views/messaging/MessagingHelper";
import { useMemo } from "react";

export interface ChatConversationMessageProps {
  message: ChatMessage,
  updateTime: number,
  scrollToMessage?: (message: ChatMessage | undefined) => void,
  level: number,
  isQuote: boolean,
  chatItem?: ChatItem | null,
  users?: any[]
}
function ChatConversationMessage({ message, chatItem, updateTime, scrollToMessage, level, isQuote, users }: ChatConversationMessageProps) {
  const userSelector = (state: RootState) => state.auth.user;
  const user = useSelector(userSelector);
  const dateFormat = useMemo(
    () => user?.claims?.find((claim: any) => claim.key === "date_format")?.value || configData.DEFAULT_DATE_FORMAT,
    [user]
  );
  const timeFormat = useMemo(
    () => user?.claims?.find((claim: any) => claim.key === "time_format")?.value || configData.DEFAULT_TIME_FORMAT,
    [user]
  );
  const createdDate = useMemo(() => {
    return messagingHelper.getTimeDisplay(
      message?.replyMessage?.createdDate ?? '',
      timeFormat,
      dateFormat,
      true,
      updateTime
    );
  }, [message?.replyMessage?.createdDate, timeFormat, dateFormat, updateTime]);

  

  if (!message) return null;
  if (!isQuote) {
    return (
      <span style={{ whiteSpace: 'pre-line' }} key={message.id}>
        {message.replyMessage && (
          <div className="quoted-message" onClick={(e) => { e.stopPropagation(); scrollToMessage && scrollToMessage(message.replyMessage); }} style={{ cursor: 'pointer' }}>
            <ChatConversationMessage message={message.replyMessage} isQuote={true} level={level++} scrollToMessage={scrollToMessage} updateTime={updateTime} chatItem={chatItem} users={users}/>
            <p className="mb-1">
              <span style={{ fontSize: 14, fontWeight: "bold" }}>{messagingHelper.getNameSender(message.replyMessage.createdBy, chatItem)}</span>
              <span style={{ fontSize: 12, color: "#888", marginLeft: 2 }}>{createdDate}</span>
            </p>
            <span style={{ whiteSpace: 'pre-line' }}>
              {message.replyMessage.admission?.personOrg.person.id &&
                <span key={message.replyMessage.id + message.replyMessage.admission?.personOrg.person.id}
                  className={`message-row left`}
                >
                  <ChatConversationMessagePatient message={message.replyMessage} ></ChatConversationMessagePatient>
                </span>
              }
            </span>
            <span className="quoted-text">
              <span style={{
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "normal",
                maxHeight: "40px",
              }}>{messagingHelper.renderText(message.replyMessage.message, users ?? chatItem?.contacts, user)}
              </span>
              <ChatConversationMessageAttachment message={message.replyMessage} isQuote={true} isRenderFile={true}></ChatConversationMessageAttachment>
            </span>
          </div>
        )}
        {message.admission?.personOrg.person.id &&
          <div key={message.admission?.personOrg.person.id}
            className={`message-row left'}`}>
            <ChatConversationMessagePatient message={message} ></ChatConversationMessagePatient>
          </div>
        }
        {messagingHelper.renderText(message.message, users ?? chatItem?.contacts, user)}
        <ChatConversationMessageAttachment isQuote={false} message={message} isRenderFile={true}></ChatConversationMessageAttachment>
      </span>
    )
  }

  return (
    <span style={{ whiteSpace: 'pre-line' }} key={`${message.id}_isQuote`}>
      {message.replyMessage && (
        <div className="quoted-message mb-1" onClick={(e) => { e.stopPropagation(); scrollToMessage && scrollToMessage(message.replyMessage); }} style={{ cursor: 'pointer' }}>
          <ChatConversationMessage message={message.replyMessage} chatItem={chatItem} isQuote={true} level={level++} scrollToMessage={scrollToMessage} updateTime={updateTime} users={users}></ChatConversationMessage>
          <p className="mb-1">
            <span style={{ fontSize: 14, fontWeight: "bold" }}>{messagingHelper.getNameSender(message.replyMessage.createdBy, chatItem)}</span>
            <span style={{ fontSize: 12, color: "#888" }}> {createdDate}</span>
          </p>
          <span style={{ whiteSpace: 'pre-line' }}>
            {message.replyMessage.admission?.personOrg.person.id &&
              <span key={message.replyMessage.id + message.replyMessage.admission?.personOrg.person.id}
                className={`message-row left`}
              >
                <ChatConversationMessagePatient message={message.replyMessage} />
              </span>
            }
          </span>
          <span className="quoted-text" style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "normal",
            maxHeight: "40px",
          }}>{message.replyMessage.message}
          </span>
          <ChatConversationMessageAttachment message={message.replyMessage} isQuote={true} isRenderFile={false} />
        </div>
      )}
    </span>
  );
}
export default ChatConversationMessage;