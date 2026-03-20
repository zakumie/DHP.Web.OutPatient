import { ChatMessage } from "services/ProviderChatService";
import { CButton, CButtonGroup} from "@coreui/react-pro";
import ShortcutIcon from '@mui/icons-material/Shortcut';

export interface ChatConversationActionButtonProps{
    message: ChatMessage,
    setReplyMessage: (message: ChatMessage|undefined|null) => void
}
function ChatConversationActionButton({message, setReplyMessage}: ChatConversationActionButtonProps){
    if (!message) return null;
    const handleReply = (message?: ChatMessage) => {
        setReplyMessage(message);
      }
    return (
      <div style={{border: '2px solid #ddd', borderRadius: 5}}>
        <CButtonGroup>
          {/* <CButton className="action-message-btn" onClick={() => handleForward(message)}>Forward<ShortcutIcon style={{height:16}}/></CButton> */}
          <CButton className="action-message-btn" onClick={() => handleReply(message)}>Reply<ShortcutIcon style={{height:16, transform: 'rotate(180deg)'}}/></CButton>
          {/* {message.createdBy === user.userid && <CButton className="action-message-btn"  onClick={() => handleDelete(message)}>Delete<DeleteOutlineIcon style={{height:16}}/></CButton>} */}
        </CButtonGroup>
      </div>
    );
}
export default ChatConversationActionButton;