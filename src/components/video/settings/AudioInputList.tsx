import { useContext } from 'react';
import { LocalAudioTrack } from 'twilio-video';
import useDevices from '../../../hooks/twilio/useDevices';
import useMediaStreamTrack from '../../../hooks/twilio/useMediaStreamTrack';
import { VideoContext } from '../../../contexts/VideoContext';
import { SELECTED_AUDIO_INPUT_KEY } from '../../../constants/deviceConstants';
import SelectControl from '../../form/SelectControl';
import { t } from 'i18next';

export function AudioInputList() {

    const { audioInputDevices } = useDevices();
    const { localTracks } = useContext(VideoContext);

    const localAudioTrack = localTracks.find(track => track.kind === 'audio') as LocalAudioTrack;
    const mediaStreamTrack = useMediaStreamTrack(localAudioTrack);
    const localAudioInputDeviceId = mediaStreamTrack?.getSettings().deviceId;

    const replaceTrack = (newDeviceId: string) => {
        window.localStorage.setItem(SELECTED_AUDIO_INPUT_KEY, newDeviceId);
        localAudioTrack?.restart({ deviceId: { exact: newDeviceId } });
    }

    return (
        <div className='mb-2'>
            {
                localAudioInputDeviceId && audioInputDevices && audioInputDevices.length > 1 ?
                <SelectControl
                    inputId='audioInputDevice'
                    inputClassName='app-form-input'
                    inputLabel={t('patient.telehealth.selectaudioinput')}
                    onChangeEvent={e => replaceTrack(e.target.value)}
                    defaultValue={localAudioInputDeviceId || ''}
                    options={audioInputDevices.map((device) => ({
                        label: device.label,
                        value: device.deviceId
                    }))}
                /> :
                <div>
                    <h6>{t('patient.telehealth.audioinput')}</h6>
                    {localAudioTrack?.mediaStreamTrack.label || t('patient.telehealth.nolocalaudio')}
                </div>
            }
        </div>
    );
}
