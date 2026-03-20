import { useEffect, useState } from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle } from "@coreui/react-pro";
import { ChatItem, providerChatService } from "services/ProviderChatService";
import { ProviderChatType } from "constants/enums";
export interface ChatDropdownProps {
    chatItem?: ChatItem | null;
}
export const ChatDropdown = ({ chatItem }: ChatDropdownProps) => {
    const [isMute, setIsMute] = useState(chatItem?.isMute || false);

    useEffect(()=>{
        setIsMute(chatItem?.isMute || false);
    }, [chatItem])
    const handleMute = async () => {
        if (!chatItem) return;
        const data = {
            isMute: !isMute,
            providerChatId: chatItem?.id,
            type: ProviderChatType.CHAT
        }
        const result = await providerChatService.muteConversation(data);
        if (result?.succeeded === true)
            setIsMute(data.isMute);
    }
    return (
        <CDropdown variant="btn-group">
                                        <CDropdownToggle
                                            style={{ width: "5px", display: 'flex', justifyContent: 'center' }}
                                            aria-label="button"
                                            variant="ghost"
                                            caret={false}
                                        >
                                            <MoreVertIcon style={{ fontSize: "18px", color: '#fff' }} />
                                        </CDropdownToggle>
                                        <CDropdownMenu>       
                                            <CDropdownItem style={{ width: 'auto' }} onClick={handleMute}>
                                                {!isMute ? 'Mute' : 'Unmute'}
                                            </CDropdownItem>
                                        </CDropdownMenu>
                                    </CDropdown>
    );
};
