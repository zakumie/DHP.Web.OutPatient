import { useCallback, useRef } from 'react';
import useDevices from '../../../hooks/twilio/useDevices';
import useLocalVideoToggle from '../../../hooks/twilio/useLocalVideoToggle';
import { CButton } from '@coreui/react-pro';
import { t } from 'i18next';
import videoOnLogo from '../../../assets/images/video/videoon.png'
import videoOffLogo from '../../../assets/images/video/videooff.png'

export const ToggleVideoButton = () => {

    const [isVideoEnabled, toggleVideoEnabled] = useLocalVideoToggle();
    const lastClickTimeRef = useRef(0);
    const { hasVideoInputDevices } = useDevices();

    const toggleVideo = useCallback(() => {
        if (Date.now() - lastClickTimeRef.current > 500) {
            lastClickTimeRef.current = Date.now();
            toggleVideoEnabled();
        }
    }, [toggleVideoEnabled]);

    return (
        <>
            {
                !hasVideoInputDevices ? 
                <CButton className='btn-main' onClick={toggleVideo}>
                    {t('patient.telehealth.novideo')}
                </CButton> :
                isVideoEnabled ? 
                <img src={videoOnLogo} alt="Video On" style={{ cursor: "pointer", width: "50px", height: "50px" }} onClick={toggleVideo}/> : 
                <img src={videoOffLogo} alt="Video Off" style={{ cursor: "pointer", width: "50px", height: "50px" }} onClick={toggleVideo}/>
            }
        </>
    )

}

