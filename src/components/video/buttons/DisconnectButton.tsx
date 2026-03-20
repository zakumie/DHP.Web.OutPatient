import { CButton } from "@coreui/react-pro"
import { t } from "i18next"
import { useContext } from "react"
import { VideoContext } from "../../../contexts/VideoContext"
import { useGlobalContext } from "../../../hooks/useCustomContexts"

export const DisconnectButton = () => {
    const globalInfo = useGlobalContext();
    const { room } = useContext(VideoContext)
    const handleDisconnect = () => {
        room?.disconnect()
        globalInfo?.removeTab("telehealth")
    }
    
    return (
        <CButton className="btn-main" onClick={handleDisconnect} data-cy-disconnect>
            {t('patient.telehealth.disconnect')}
        </CButton>
    )

}