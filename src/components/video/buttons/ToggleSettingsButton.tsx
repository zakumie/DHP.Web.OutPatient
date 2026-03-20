import { CModal, CModalBody } from "@coreui/react-pro";
import { t } from "i18next";
import { useState } from "react";
import { ModalHeader } from "../../modals/ModalHeader";
import { AudioInputList } from "../settings/AudioInputList";
import { AudioOutputList } from "../settings/AudioOutputList";
import { VideoInputList } from "../settings/VideoInputList";
import settingsLogo from '../../../assets/images/video/settings.png'

export const ToggleSettingsButton = () => {

    const [visible, setVisible] = useState(false)
    const handleOpen = () => setVisible(true)
    const handleClose = () => setVisible(false)

    return (
        <>
            <img src={settingsLogo} alt={t('patient.telehealth.settings')} style={{ cursor: "pointer", width: "30px", height: "30px" }} onClick={handleOpen}/>
            <CModal visible={visible} onClose={handleClose}>
                <ModalHeader titleCode="patient.telehealth.audiovideo"/>
                <CModalBody>
                    <div>
                        <h4>{t('patient.telehealth.video')}</h4>
                        <VideoInputList/>
                    </div>
                    <hr/>
                    <div>
                        <h4>{t('patient.telehealth.audio')}</h4>
                        <AudioInputList/>
                        <AudioOutputList/>
                    </div>
                </CModalBody>
            </CModal>
        </>
    )

}
