import { useState, useRef, useCallback } from 'react';
import { DEVICE_ACCESS_STATUS } from '../../components/telehealth/models';
import useDevices from './useDevices';
import * as VideoExpress from '@vonage/video-express';
import { PreviewPublisher } from '@vonage/video-express';

export default function usePreviewPublisher() {
  const previewPublisher = useRef<PreviewPublisher | null>(null);  // Type reference
  const [logLevel, setLogLevel] = useState<number>(0);
  const [previewMediaCreated, setPreviewMediaCreated] = useState<boolean>(false);
  const [accessAllowed, setAccessAllowed] = useState<DEVICE_ACCESS_STATUS>(DEVICE_ACCESS_STATUS.PENDING);
  const { deviceInfo, getDevices } = useDevices();

  const calculateAudioLevel = useCallback((audioLevel: number) => {
    let movingAvg: number | null = null;
    if (movingAvg === null || movingAvg <= audioLevel) {
      movingAvg = audioLevel;
    } else {
      movingAvg = 0.8 * movingAvg + 0.2 * audioLevel;
    }
    // 1.5 scaling to map the -30 - 0 dBm range to [0,1]
    const currentLogLevel = Math.log(movingAvg) / Math.LN10 / 1.5 + 1;
    setLogLevel(Math.min(Math.max(currentLogLevel, 0), 1) * 100);
  }, []);

  const createPreview = useCallback(
    async (targetEl: HTMLElement, publisherOptions: any) => {
      try {
        const publisherProperties = { ...publisherOptions };
        previewPublisher.current = new VideoExpress.PreviewPublisher(targetEl);

        previewPublisher.current.on('audioLevelUpdated', (audioLevel: number) => {
          calculateAudioLevel(audioLevel);
        });
        previewPublisher.current.on('accessAllowed', () => {
          setAccessAllowed(DEVICE_ACCESS_STATUS.ACCEPTED);
          getDevices();
        });
        previewPublisher.current.on('accessDenied', () => {
          setAccessAllowed(DEVICE_ACCESS_STATUS.REJECTED);
        });

        await previewPublisher.current.previewMedia({
          targetElement: targetEl,
          publisherProperties,
        });

        setPreviewMediaCreated(true);
      } catch (err) {
        console.error('[createPreview]', err);
      }
    },
    [calculateAudioLevel, getDevices]
  );

  const destroyPreview = useCallback(() => {
    if (previewPublisher.current) {
      previewPublisher.current.destroy();
    }
  }, []);

  return {
    previewPublisher: previewPublisher.current,
    createPreview,
    destroyPreview,
    logLevel,
    previewMediaCreated,
    accessAllowed,
    deviceInfo,
  };
}
