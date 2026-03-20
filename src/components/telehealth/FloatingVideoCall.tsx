import { Rnd } from "react-rnd";
import { useRoomContext } from "../../contexts/RoomContext";
import EndCallButton from './buttons/EndCallButton';
import MuteVideoButton from "./buttons/MuteVideoButton";
import { useEffect, useState } from "react";
import MuteAudioButton from "./buttons/MuteAudioButton";
import { Device } from "@vonage/video-express";
import CaptureImageButton from "./buttons/CaptureImageButton";
import { telehealthItemKey } from "constants/globalConstants";
import { triggerGlobalChangeActiveTabFn, triggerGlobalRemoveTab } from "helpers/GlobalContextRegistry";
import BackToRoomButton from "./buttons/BackToRoomButton";
import { t } from "i18next";

export function FloatingVideoCall() {
  const {
    room,
    connected,
    credential,
    userSetting,
    participants,
    cameraPublishing,
    currentRoomContainer,
    captureImage,
    handleEndcall,
    setCredential
  } = useRoomContext();

  const [hasAudio, setHasAudio] = useState<boolean>(userSetting.defaultSettings.publishAudio ?? true);
  const [hasVideo, setHasVideo] = useState<boolean>(userSetting.defaultSettings.publishVideo ?? true);

  useEffect(() => {
    if (connected) {
      const isAudioEnabled = room && room.camera && room.camera.isAudioEnabled();
      const isVideoEnabled = room && room.camera && room.camera.isVideoEnabled();
      setHasAudio(isAudioEnabled ? true : false);
      setHasVideo(isVideoEnabled ? true : false);
    }
  }, [connected, room]);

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

  const getAudioSource = async (): Promise<string> => {
    if (room && room.camera) {
      const audioDevice = await room.camera.getAudioDevice();
      return audioDevice.deviceId;
    }
    return '';
  };

  const changeAudioSource = (audioId: string) => {
    room?.camera.setAudioDevice(audioId);
  };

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

  const getVideoSource = (): Device | undefined => {
    if (room && room.camera) {
      return room.camera.getVideoDevice();
    }
    return undefined;
  };

  const changeVideoSource = (videoId: string) => {
    room?.camera.setVideoDevice(videoId);
  };

  const handleEndVideoCall = async () => {
    await handleEndcall(credential?.sessionId ?? "");
    setCredential(null)
    triggerGlobalRemoveTab(telehealthItemKey + credential?.sessionId)
  }

  const handleBackToRoomClick = () => {
    triggerGlobalChangeActiveTabFn(telehealthItemKey + credential?.sessionId)
  }


  return <>
    <div
      id="floating-video-container"
      className="floating-room-call-wrapper"
    >
      <Rnd
        default={{
          x: window.innerWidth - 310,
          y: window.innerHeight - 210,
          width: 300,
          height: 200,
        }}
        minWidth={300}
        minHeight={200}
        bounds="window"
        className="floating-room-call-container d-flex flex-column"
        cancel=".MuiIconButton-root"

      >
        {
          participants.length > 0 ? <div
            className={"floating-room-call"}
            ref={(el) => {
              if (el && currentRoomContainer.current) {
                currentRoomContainer.current.style.width = "100%";
                currentRoomContainer.current.style.height = "100%";
                currentRoomContainer.current.style.position = "relative";
                if (!el.contains(currentRoomContainer.current)) {
                  el.appendChild(currentRoomContainer.current);
                }
              }
            }}
          > </div> :
            <div className="d-flex justify-content-center align-items-center w-100 h-100">
              <h3>
                {t('patient.telehealth.waiting')}
              </h3>
            </div>

        }
        <div className="floating-tool-bar d-flex justify-content-end">
          <BackToRoomButton backToRoomClick={handleBackToRoomClick} />
          <CaptureImageButton
            captureImage={captureImage}
          />
          <MuteAudioButton
            toggleAudio={toggleAudio}
            hasAudio={hasAudio}
            getAudioSource={getAudioSource}
            cameraPublishing={cameraPublishing}
            changeAudioSource={changeAudioSource}
          />
          <MuteVideoButton
            user={userSetting}
            toggleVideo={toggleVideo}
            hasVideo={hasVideo}
            getVideoSource={getVideoSource}
            cameraPublishing={cameraPublishing}
            changeVideoSource={changeVideoSource}
          />
          <EndCallButton handleEndCall={handleEndVideoCall} />
        </div>
      </Rnd>
    </div>
  </>
}
