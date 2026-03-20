import { t } from "i18next"
import { useContext } from "react"
import { VideoContext } from "../../contexts/VideoContext"
import useParticipants from "../../hooks/twilio/useParticipants"
import { DisconnectButton } from "./buttons/DisconnectButton"
import { ToggleAudioButton } from "./buttons/ToggleAudioButton"
import ToggleChatButton from "./buttons/ToggleChatButton"
import { ToggleSettingsButton } from "./buttons/ToggleSettingsButton"
import { ToggleVideoButton } from "./buttons/ToggleVideoButton"

export const RoomBar = () => {

    const { room } = useContext(VideoContext)
    const participants = useParticipants()

    return (
        <div className="mt-4" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around'}}>
            <div className="d-flex align-items-center justify-content-center">
                <ToggleSettingsButton/>
            </div>
            <div className="d-flex">
                <div className="d-flex align-items-center me-2">
                    <b style={{marginRight: '5px'}}>{participants.length + 1} {participants.length ? `${t('patient.telehealth.participants')}` : `${t('patient.telehealth.participant')}`}</b>
                </div>
                <div className="mx-2">
                    <ToggleAudioButton/>
                </div>
                <div className="mx-2">
                    <ToggleVideoButton/>
                </div>
                <div className="ms-2">
                    <ToggleChatButton/>
                </div>
            </div>
            <div className="d-flex align-items-center justify-content-center">
                <DisconnectButton/>
            </div>
        </div>
    ) 

}