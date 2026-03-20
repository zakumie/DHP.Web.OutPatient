import useLocalAudioToggle from '../../../hooks/twilio/useLocalAudioToggle';
import { CButton } from '@coreui/react-pro';
import { useVideoContext } from '../../../hooks/useCustomContexts';
import { t } from 'i18next';
import muteIcon from '../../../assets/images/video/mute.png'
import unmuteIcon from '../../../assets/images/video/unmute.png'

export const ToggleAudioButton = () => {

    const [isAudioEnabled, toggleAudioEnabled] = useLocalAudioToggle();
    const { localTracks } = useVideoContext()
    const hasAudioTrack = localTracks.some(track => track.kind === 'audio');

    return (
        <>
            {
                !hasAudioTrack ? 
                <CButton className='btn-main' onClick={toggleAudioEnabled} disabled={!hasAudioTrack}>
                    {isAudioEnabled ? t('patient.telehealth.mute') : t('patient.telehealth.unmute')}
                </CButton> :
                isAudioEnabled ?
                <img src={unmuteIcon} alt="Unmuted" aria-disabled={!hasAudioTrack} style={{ cursor: "pointer", width: "50px", height: "50px" }} onClick={toggleAudioEnabled}/> :
                <img src={muteIcon} alt="Muted" aria-disabled={!hasAudioTrack} style={{ cursor: "pointer", width: "50px", height: "50px" }} onClick={toggleAudioEnabled}/>
            }
        </>
    )

}