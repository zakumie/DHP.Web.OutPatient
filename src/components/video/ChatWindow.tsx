import { useContext } from "react"
import { ChatContext } from "../../contexts/ChatContext"
import ChatInput from "./ChatInput"
import ChatWindowHeader from "./ChatWindowHeader"
import MessageList from "./MessageList"

export const ChatWindow = () => {

    const { isChatWindowOpen, messages, conversation } = useContext(ChatContext)

    return (
        <aside style={isChatWindowOpen ? {height: '75vh'} : {display: 'none', height: '75vh'}}>
            <ChatWindowHeader/>
            <MessageList messages={messages}/>
            {conversation && <ChatInput conversation={conversation} isChatWindowOpen={isChatWindowOpen}/>}
        </aside>
    )

}