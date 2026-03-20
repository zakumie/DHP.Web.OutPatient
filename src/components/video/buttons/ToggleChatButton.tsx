import { CButton } from '@coreui/react-pro';
import { t } from 'i18next';
import { useChatContext } from '../../../hooks/useCustomContexts';
import chatIcon from '../../../assets/images/video/chat.png'

export default function ToggleChatButton() {
  const { isChatWindowOpen, setIsChatWindowOpen } = useChatContext();

    const toggleChatWindow = () => {
        setIsChatWindowOpen(!isChatWindowOpen);
    };

    return (
        <img src={chatIcon} alt={"Chat Icon"} style={{ cursor: "pointer", width: "50px", height: "50px" }} onClick={toggleChatWindow}/>
    )

}
