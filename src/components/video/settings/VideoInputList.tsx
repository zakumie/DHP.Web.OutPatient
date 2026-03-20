import { useContext, useState } from 'react';
import { LocalVideoTrack } from 'twilio-video';
import useMediaStreamTrack from '../../../hooks/twilio/useMediaStreamTrack';
import useDevices from '../../../hooks/twilio/useDevices';
import { VideoContext } from '../../../contexts/VideoContext';
import { DEFAULT_VIDEO_CONSTRAINTS, SELECTED_VIDEO_INPUT_KEY } from '../../../constants/deviceConstants';
import VideoTrack from '../VideoTrack';
import SelectControl from '../../form/SelectControl';
import { t } from 'i18next';

export const VideoInputList = () => {

    const { videoInputDevices } = useDevices()
    const { localTracks } = useContext(VideoContext)

    const localVideoTrack = localTracks.find(track => track.kind === 'video') as LocalVideoTrack | undefined;
    const mediaStreamTrack = useMediaStreamTrack(localVideoTrack);
    const [storedLocalVideoDeviceId, setStoredLocalVideoDeviceId] = useState(
        window.localStorage.getItem(SELECTED_VIDEO_INPUT_KEY)
    );
    const localVideoInputDeviceId = mediaStreamTrack?.getSettings().deviceId || storedLocalVideoDeviceId;
    const replaceTrack = (newDeviceId: string) => {
        setStoredLocalVideoDeviceId(newDeviceId)
        window.localStorage.setItem(SELECTED_VIDEO_INPUT_KEY, newDeviceId);
        localVideoTrack?.restart({
          ...(DEFAULT_VIDEO_CONSTRAINTS as {}),
          deviceId: { exact: newDeviceId },
        });
    }

    return (
        <div>
            {localVideoTrack && <VideoTrack isLocal track={localVideoTrack} />}
            <>
                {
                    videoInputDevices.length > 1 && 
                    <SelectControl
                        inputId='selectvideoinput'
                        inputClassName='app-form-input'
                        inputLabel={t('patient.telehealth.selectvideoinput')}
                        onChangeEvent={e => replaceTrack(e.target.value)}
                        defaultValue={localVideoInputDeviceId || ''}
                        options={videoInputDevices.map(device => ({
                            value: device.deviceId,
                            label: device.label
                        }))}
                    />
                }
                <div className='mt-2'>
                    <h6>{t('patient.telehealth.videoinput')}</h6>
                </div>
                <div>
                    {localVideoTrack?.mediaStreamTrack.label || t('patient.telehealth.nolocalvideo')}
                </div>
            </>
        </div>
    );
}
