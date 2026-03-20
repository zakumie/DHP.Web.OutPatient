
import { CFormSwitch } from '@coreui/react-pro';

import MicOn from '../../assets/images/telehealth/mic_on.svg';
import MicOff from '../../assets/images/telehealth/mic_off.svg';


interface AudioSettingsProps {
  hasAudio: boolean | undefined,
  onAudioChange: (e: any) => void
}
const AudioSettings = ({ hasAudio, onAudioChange }: AudioSettingsProps) => {
  return (
    <div className='deviceSettings'>
      <img alt='mic' src={hasAudio ? MicOn : MicOff} className='me-3' />
      <div className='me-3'>Microphone</div>
      <CFormSwitch checked={hasAudio} onChange={onAudioChange} name="AudioToggle" />
    </div>
  );
};

export default AudioSettings;
