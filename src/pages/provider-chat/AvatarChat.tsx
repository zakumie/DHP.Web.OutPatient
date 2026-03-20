import { ChatItem, providerChatService } from "../../services/ProviderChatService";
import { RootState } from "reducers";
import { useSelector } from "react-redux";
import { ReactNode } from "react";
import AvatarParticipant from "./AvatarParticipant";
import { messagingHelper } from "views/messaging/MessagingHelper";

export interface AvatarChatProps{
    chatItem?: ChatItem|null,
    children?: ReactNode;
}
const avatarProps = { width: 40, height: 40, color: 'black', backgroundColor: '#d5d8de', fontSize: 14, className: "text-truncate" }
const avatarMultiProps = { width: 13, height: 13, color: 'black', backgroundColor: '#adafb3', fontSize: 10,  className: "text-truncate" };
function AvatarChat({chatItem} : AvatarChatProps){
    const avatarSize = 40;
    const maxVisibleAvatars = 4;
    const userSelector = (state: RootState) => state.auth.user;
    const user = useSelector(userSelector);
    const contacts = messagingHelper.getContact(user, chatItem);
    const displayContacts = contacts?.filter(p=>p.isDelete !== true).slice(0, maxVisibleAvatars);
    if(chatItem?.isGroup === false){
      const contact = displayContacts?.at(0);
      return <AvatarParticipant contact={contact} {...avatarProps}/>
    }else{
      return (
        <div
          style={{
            position: 'relative',
            width: avatarSize,
            height: avatarSize,
            minHeight: avatarSize,
            minWidth: avatarSize,
            borderRadius: '50%',
            border: '1px solid #d5d8de',
            padding: '2px',
            backgroundColor: '#d5d8de',
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1px',
              maxWidth: 32,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {displayContacts?.map((contact, index) => {     
              return <AvatarParticipant contact={contact} {...avatarMultiProps} key={index}/>
            })}
          </div>
        </div>
      );
    }
}
export default AvatarChat