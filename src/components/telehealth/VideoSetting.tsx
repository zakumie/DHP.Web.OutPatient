import React from 'react';

import VideoCam from '../../assets/images/telehealth/videocam.svg';
import VideoCamOff from '../../assets/images/telehealth/videocam_off.svg';
import { CFormSwitch } from '@coreui/react-pro';

// Define the prop types
interface VideoSettingsProps {
  hasVideo: boolean;
  onVideoChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const VideoSettings: React.FC<VideoSettingsProps> = React.memo(({ hasVideo, onVideoChange }) => {
  return (
    <div className='deviceSettings'>
      <img alt='cam' src={hasVideo ? VideoCam : VideoCamOff} className='me-3' />
      <div className='me-3'>Video</div>
      <CFormSwitch checked={hasVideo} onChange={onVideoChange} name="VideoToggle" />
    </div>
  );
});

export default VideoSettings;
