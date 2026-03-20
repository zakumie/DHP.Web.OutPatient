import { ChatMessage, providerChatService } from "services/ProviderChatService";
import fileDownloadIcon from '../../assets/images/provider-chat/file_download.svg'
import fileIcon from '../../assets/images/provider-chat/file.svg'
import { t } from "i18next";
import { CCol, CRow, CSpinner } from "@coreui/react-pro";
import { useEffect, useState } from "react";
import endpoints from "../../services/endpoints.json"

export interface ChatConversationMessageAttachmentProps {
  message: ChatMessage,
  isQuote: boolean,
  isRenderFile: boolean,
}
function ChatConversationMessageAttachment({ message, isQuote, isRenderFile }: ChatConversationMessageAttachmentProps) {
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadImages = async () => {
      if (!message.providerChatAttachments) return;
      for (const attachment of message.providerChatAttachments) {
        if (attachment.mimeType?.startsWith("image/")) {
          try {
            const response = await providerChatService.getWithBlob(endpoints.DOWNLOAD_ATTACHMENT_CHAT_MESSAGE, { attachmentId: attachment.id });
            const blob = new Blob([response.data], { type: attachment.mimeType });
            const url = URL.createObjectURL(blob);
            setImageUrls((prev) => ({ ...prev, [attachment.id]: url }));
          } catch (err) {
          }
        }
      }
    };
    if (message.isRenderFile){
      loadImages();
    }    

    return () => {
      Object.values(imageUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [message.providerChatAttachments, message.isRenderFile]);

  const handlePreviewImage = (attachmentId: string) => {
    const url = imageUrls[attachmentId];
    if (url) window.open(url, "_blank");
  };

  const handleDownloadAttachment = async (attachmentId: string, fileName: string) => {
    await providerChatService.downloadProviderChatAttachment(attachmentId, fileName);
  }
  if (!message) return null;
  if (!isQuote) {
    return (
      <div key={message.id}>
        {message.providerChatAttachments && message.providerChatAttachments?.length > 0 &&
          <div>
            <div className="attachments-header">
              <span>{t('directMessaging.texts.fileForReference')}</span>
            </div>
            <div className="attachments-message-container">
              <ul className="attachment-list">
                {message.providerChatAttachments.map(attachment => attachment.mimeType?.startsWith("image/") && (
                  imageUrls[attachment.id] ? <li key={attachment.id} style={{ width: "100%", boxSizing: "border-box", }}>
                    <img
                      style={{
                        borderRadius: 8,
                        width: 276,
                        objectFit: "cover",
                        cursor: "pointer",
                      }}
                      src={imageUrls[attachment.id]}
                      alt={attachment.name}
                      onClick={() => handlePreviewImage(attachment.id)}
                    />
                  </li> : <CSpinner variant="grow" />
                ))}
              </ul>
            </div>
            <div className="attachments-message-container">
              <ul className="attachment-list">
                {message.providerChatAttachments.map(attachment => (
                  <li key={attachment.id} className="attachment-message-item">
                    <img style={{ marginRight: 10, marginLeft: 5 }} src={fileIcon} />
                    <span>{attachment.name}</span>
                    {!isQuote && (
                      <img
                        src={fileDownloadIcon}
                        style={{ marginLeft: 10 }}
                        className="attachment-download-icon"
                        alt="Download"
                        onClick={() => { handleDownloadAttachment(attachment.id, attachment.name) }}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        }
      </div>
    )
  }
  return (
    <div>
      {message.providerChatAttachments && message.providerChatAttachments?.length > 0 &&
        <div>
          <div className="attachments-header">
            <span>{t('directMessaging.texts.fileForReference')}</span>
          </div>
          {isRenderFile && <div style={{ width: '100%' }}>
            <div style={{ display: 'block', minWidth: 480 }}>
              <CRow className="g-2">
                {message.providerChatAttachments.map(attachment => (
                  <CCol md={3} key={attachment.id}>
                    <div key={attachment.id} style={{ display: 'flex', width: 120 }}>
                      <img style={{ marginRight: 10, marginLeft: 5 }} src={fileIcon} />
                      <span style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: 'nowrap'
                      }}>{attachment.name}</span>
                    </div>
                  </CCol>
                ))}
              </CRow>
            </div>
          </div>}
        </div>
      }
    </div>
  )
}
export default ChatConversationMessageAttachment;