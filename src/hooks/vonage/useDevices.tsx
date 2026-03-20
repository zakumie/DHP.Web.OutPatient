import { useState, useEffect, useCallback } from 'react';
import * as VideoExpress from '@vonage/video-express';

export interface DeviceInfo {
  audioInputDevices: VideoExpress.Device[];
  videoInputDevices: VideoExpress.Device[];
  audioOutputDevices: OT.AudioOutputDevice[];
}

export default function useDevices() {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);

  const getDevices = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      console.warn('enumerateDevices() not supported.');
      return;
    }
    try {
      const devices = await VideoExpress.getDevices();
      let audioOutputDevices = await VideoExpress.getAudioOutputDevices();

      if (audioOutputDevices.length === 0)
      {
        audioOutputDevices.push({
          deviceId: 'default',
          label: 'System Default'
        })
      } else {
        audioOutputDevices = audioOutputDevices.map((audiooutput) =>
          audiooutput.deviceId === 'default'
            ? { ...audiooutput, label: 'System Default' }
            : audiooutput
        );
      }
      
      

      if (devices) {
        let audioInputDevices = devices.filter(
          (d) => d.kind.toLowerCase() === 'audioinput'
        );

        if (audioInputDevices.length === 0) {
          audioInputDevices.push({
            kind: 'audioInput',
            deviceId: 'default',
            label: 'System Default'
          })
        }

        const videoInputDevices = devices.filter(
          (d) => d.kind.toLowerCase() === 'videoinput'
        );
        setDeviceInfo({
          audioInputDevices,
          videoInputDevices,
          audioOutputDevices,
        });
      }
    } catch (err) {
      console.log('[loadDevices] - ', err);
    }
  }, []);

  useEffect(() => {
    navigator.mediaDevices.addEventListener('devicechange', getDevices);
    getDevices();

    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', getDevices);
    };
  }, [getDevices]);

  return { deviceInfo, getDevices };
}
