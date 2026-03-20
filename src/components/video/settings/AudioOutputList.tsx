import { t } from 'i18next';
import { useContext } from 'react';
import { VideoContext } from '../../../contexts/VideoContext';
import useDevices from '../../../hooks/twilio/useDevices';
import SelectControl from '../../form/SelectControl';

export function AudioOutputList() {

    const { audioOutputDevices } = useDevices();
    const { activeSinkId, setActiveSinkId } = useContext(VideoContext);
    const activeOutputLabel = audioOutputDevices.find(device => device.deviceId === activeSinkId)?.label;

    return (
        <div className='mt-2'>
            {
                audioOutputDevices.length > 1 ? 
                <SelectControl
                    inputId='audiooutputdeviceselect'
                    inputClassName='app-form-input'
                    inputLabel={t('patient.telehealth.selectaudiooutput')}
                    onChangeEvent={e => setActiveSinkId(e.target.value)}
                    defaultValue={activeSinkId}
                    options={audioOutputDevices.map((device) => ({
                        label: device.label,
                        value: device.deviceId
                    }))}
                /> :
                <div>
                    <h6>{t('patient.telehealth.audiooutput')}</h6>
                    {activeOutputLabel || t('patient.telehealth.defaultaudiooutput')}
                </div>
            }
        </div>
    );
}
