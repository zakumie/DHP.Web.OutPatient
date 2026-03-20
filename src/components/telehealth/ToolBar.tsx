import { useState, useEffect } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import * as VideoExpress from '@vonage/video-express';
import MuteAudioButton from './buttons/MuteAudioButton';
import MuteVideoButton from './buttons/MuteVideoButton';
import SpeakerSelector from './SpeakerSelector';
import ScreenSharingButton from './buttons/ScreenSharingButton';
import EndCallButton from './buttons/EndCallButton';
import { useTheme } from '@mui/material';
import MoreOptionsButton from './buttons/MoreOptionsButton';
import RoomWrapper from '@vonage/video-express/dist/mp/room';
import Participant from '@vonage/video-express/dist/internal/participant';
import { Device } from '@vonage/video-express';
import CaptureImageButton from './buttons/CaptureImageButton';
import { TeleHealthUserSettings } from './models';

interface ToolBarProps {
  user: TeleHealthUserSettings;
  room: RoomWrapper;
  connected: boolean;
  enableCaptureImage: boolean;
  cameraPublishing: boolean;
  isScreenSharing: boolean;
  captureImage: () => void;
  startScreenSharing: () => void;
  stopScreenSharing: () => void;
  participants: Participant[];
  localParticipant: Participant;
  handleEndCall: () => void;
}

export default function ToolBar({
  user,
  room,
  connected,
  cameraPublishing,
  isScreenSharing,
  enableCaptureImage,
  captureImage,
  startScreenSharing,
  stopScreenSharing,
  participants,
  handleEndCall,
  localParticipant,
}: ToolBarProps) {
  const theme = useTheme();
  const [hasAudio, setHasAudio] = useState<boolean>(user.defaultSettings.publishAudio ?? true);
  const [hasVideo, setHasVideo] = useState<boolean>(user.defaultSettings.publishVideo ?? true);
  const isMobileWidth = useMediaQuery(theme.breakpoints.down('md'));

  const toggleVideo = () => {
    if (room && room.camera) {
      const { camera } = room;
      const isVideoEnabled = camera.isVideoEnabled();
      if (isVideoEnabled) {
        camera.disableVideo();
        setHasVideo(false);
      } else {
        camera.enableVideo();
        setHasVideo(true);
      }
    }
  };

  const toggleAudio = () => {
    if (room && room.camera) {
      const camera = room.camera;
      const isAudioEnabled = camera.isAudioEnabled();
      if (isAudioEnabled) {
        camera.disableAudio();
        setHasAudio(false);
      } else {
        camera.enableAudio();
        setHasAudio(true);
      }
    }
  };

  const getVideoSource = (): Device | undefined => {
    if (room && room.camera) {
      return room.camera.getVideoDevice();
    }
    return undefined;
  };


  const changeVideoSource = (videoId: string) => {
    room.camera.setVideoDevice(videoId);
  };

  const changeAudioSource = (audioId: string) => {
    room.camera.setAudioDevice(audioId);
  };

  const changeAudioOutput = async (audioOutputDeviceId: string) => {
    await VideoExpress.setAudioOutputDevice(audioOutputDeviceId);
  };

  const getCurrentAudioOutput = async (): Promise<string> => {
    try {
      const currentAudioOutput = await VideoExpress.getActiveAudioOutputDevice();
      return currentAudioOutput.deviceId ?? "";
    } catch (e) {
    }
    return ''
  };

  const getAudioSource = async (): Promise<string> => {
    if (room && room.camera) {
      const audioDevice = await room.camera.getAudioDevice();
      return audioDevice.deviceId;
    }
    return '';
  };


  useEffect(() => {
    if (connected) {
      const isAudioEnabled = room && room.camera && room.camera.isAudioEnabled();
      const isVideoEnabled = room && room.camera && room.camera.isVideoEnabled();
      setHasAudio(isAudioEnabled ? true : false);
      setHasVideo(isVideoEnabled ? true : false);
    }
  }, [connected, room]);

  return isMobileWidth ? (
    <div className='toolbar-mobile-container'>
      <MuteAudioButton
        toggleAudio={toggleAudio}
        hasAudio={hasAudio}
        getAudioSource={getAudioSource}
        cameraPublishing={cameraPublishing}
        changeAudioSource={changeAudioSource}
      />
      <MuteVideoButton
        user={user}
        toggleVideo={toggleVideo}
        hasVideo={hasVideo}
        getVideoSource={getVideoSource}
        cameraPublishing={cameraPublishing}
        changeVideoSource={changeVideoSource}
      />
      <MoreOptionsButton
        participants={participants}
        room={room}
        localParticipant={localParticipant}
      />
      <EndCallButton handleEndCall={handleEndCall} />
    </div>
  ) : (
    <div className='toolbar-container'>
      {enableCaptureImage && <CaptureImageButton
        captureImage={(captureImage)}
      />}
      <MuteAudioButton
        toggleAudio={toggleAudio}
        hasAudio={hasAudio}
        changeAudioSource={changeAudioSource}
        getAudioSource={getAudioSource}
        cameraPublishing={cameraPublishing}
      />
      <MuteVideoButton
        user={user}
        toggleVideo={toggleVideo}
        hasVideo={hasVideo}
        getVideoSource={getVideoSource}
        cameraPublishing={cameraPublishing}
        changeVideoSource={changeVideoSource}
      />
      <SpeakerSelector
        cameraPublishing={cameraPublishing}
        changeAudioOutput={changeAudioOutput}
        getCurrentAudioOutput={getCurrentAudioOutput}
      />
      <ScreenSharingButton
        isScreenSharing={isScreenSharing}
        startScreenSharing={startScreenSharing}
        stopScreenSharing={stopScreenSharing}
      />
      <MoreOptionsButton
        participants={participants}
        room={room}
        localParticipant={localParticipant}
      />
      <EndCallButton handleEndCall={handleEndCall} />
    </div>
  );
}
