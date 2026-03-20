import { CCard, CCardBody, CSpinner } from "@coreui/react-pro"
import { FormEvent, useEffect, useState } from "react"
import { ConfirmInfo } from "../components/video/ConfirmInfo"
import { TeleHealthService } from "../services/TeleHealthService"
import Room from "../components/video/Room"
import { useChatContext, useGlobalContext, useVideoContext } from "../hooks/useCustomContexts"
import { User } from "../services/AdministrationService"
import { useSelector } from "react-redux"
import { RootState } from "../reducers"

interface AppointmentTeleHealthProps {
    roomName: string
}

export const TeleHealth = ({roomName}: AppointmentTeleHealthProps) => {

    enum RoomState {
        disconnected,
        connecting,
        connected
    }
    const globalContext = useGlobalContext();
    const { connect: videoConnect, room } = useVideoContext()
    const { connect: chatConnect, conversation } = useChatContext()
    const currentUser: User = useSelector((state: RootState) => state.auth.user);

    const [roomState, setRoomState] = useState(RoomState.disconnected)

    const telehealthService = new TeleHealthService()

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        e.stopPropagation()
        try {
            const token = await telehealthService.GetTwilioToken(roomName)
            videoConnect(token)
            chatConnect(token)
            setRoomState(RoomState.connecting)
        } catch (e) {
            console.log(e)
        }
    }

    useEffect(() => {
        if (roomState === RoomState.connecting && room && conversation) {
            setRoomState(RoomState.connected)
        }
    }, [roomState, room, conversation])

    return (
        <>
            {
                roomState === RoomState.disconnected && (
                    <ConfirmInfo 
                        fullName={currentUser.fullname} 
                        undo={() => globalContext?.removeTab("telehealth")} 
                        handleSubmit={handleSubmit}
                    />
                )
            }
            {
                roomState === RoomState.connecting && (
                    <div className="window-spinner">
                        <CSpinner color="primary" variant="grow" />
                    </div>
                )
            }
            {
                roomState === RoomState.connected && (
                    <CCard className="min-vh-100-calc">
                        <CCardBody>
                            <Room />
                        </CCardBody>
                    </CCard>
                )
            }
        </>
    )

}