import RoomWrapper from '@vonage/video-express/dist/mp/room';
import ScreenPublisher from '@vonage/video-express/dist/mp/screen-publisher';
import { useState, useCallback } from 'react';

interface UseScreenSharingProps {
  room: RoomWrapper | null;
}

export default function useScreenSharing({ room }: UseScreenSharingProps) {
  const [screen, setScreen] = useState<ScreenPublisher | null>(null);
  const screenSharingKey = `telehealth-screenshare-${room?.roomId}`
  const currentShared = sessionStorage.getItem(screenSharingKey);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean | null>(currentShared ? JSON.parse(currentShared) as boolean : false);

  const startScreenSharing = useCallback(async () => {
    if (room) {
      try {
        const { screen } = room;

        screen.on('started', () => {
          setScreen(screen);
          setIsScreenSharing(true);
          sessionStorage.setItem(screenSharingKey, "true");
        });

        screen.on('stopped', () => {
          setScreen(null);
          setIsScreenSharing(false);
          sessionStorage.setItem(screenSharingKey, "false");
        });

        await room.startScreensharing();
      } catch (e) {
        console.error('[useScreensharing] - startScreenSharing error:', e);
      }
    }
  }, [room]);

  const stopScreenSharing = useCallback(async () => {
    if (room) {
      room.stopScreensharing();
      setIsScreenSharing(false); // Temporary fix as events are not being triggered
    }
  }, [room]);

  return {
    screen,
    isScreenSharing,
    startScreenSharing,
    stopScreenSharing,
  };
}
