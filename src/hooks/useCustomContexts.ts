import { useContext } from "react"
import { ChatContext } from "../contexts/ChatContext"
import { GlobalContext } from "../contexts/GlobalContext"
import { VideoContext } from "../contexts/VideoContext"
import { SignalRConnectionContext } from "contexts/SignalRConnectionContext"

export const useVideoContext = () => useContext(VideoContext)
export const useChatContext = () => useContext(ChatContext)
export const useGlobalContext = () => useContext(GlobalContext)

export const useSignalRConnection = () => {
    const { connections } = useContext(SignalRConnectionContext);
    return connections["signalR"];
};
