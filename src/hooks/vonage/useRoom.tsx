import { useState, useRef, useCallback } from 'react';
import * as VideoExpress from '@vonage/video-express';
import RoomWrapper from '@vonage/video-express/dist/mp/room';
import CameraPublisher from '@vonage/video-express/dist/mp/camera-publisher';
import ScreenPublisher from '@vonage/video-express/dist/mp/screen-publisher';
import Participant from '@vonage/video-express/dist/internal/participant';
import { TELEHEALTH_ROOM } from 'constants/globalConstants';


type VideoEffects = {
  backgroundBlur: boolean;
  videoSourceId?: string;
};



export default function useRoom(roomName: string | undefined) {
  const roomRef = useRef<RoomWrapper | null>(null);
  const publisherOptionsRef = useRef<OT.PublisherProperties | null>(null);
  const [camera, setCamera] = useState<CameraPublisher | null>(null);
  const [screen, setScreen] = useState<ScreenPublisher | null>(null);
  const [localParticipant, setLocalParticipant] = useState<Participant | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [networkStatus, setNetworkStatus] = useState<string | null>(null);
  const [publisherIsSpeaking, setPublisherIsSpeaking] = useState<boolean>(false);
  const [cameraPublishing, setCameraPublishing] = useState<boolean>(false);

  const roomStorageKey = `${TELEHEALTH_ROOM}${roomName}`;
  const storedRoom = sessionStorage.getItem(roomStorageKey);

  const addParticipants = ({ participant }: { participant: Participant }) => {
    setParticipants((prev) => [...prev, participant]);
  };

  const removeParticipants = ({ participant }: { participant: Participant }) => {
    setParticipants((prev) => prev.filter((prevparticipant) => prevparticipant.id !== participant.id));
  };

  const addLocalParticipant = ({ room }: { room: RoomWrapper }) => {
    if (room) {
      setLocalParticipant({
        id: room.participantId,
        name: room.participantName,
      } as Participant);
    }
  };

  const startRoomListeners = useCallback(() => {
    if (roomRef.current) {
      roomRef.current.on('connected', () => {
        console.log('Room: connected');
      });
      roomRef.current.on('disconnected', () => {
        setNetworkStatus('disconnected');
        console.log('Room: disconnected');
      });
      roomRef.current.camera.on('created', () => {
        setCameraPublishing(true);
        console.log('camera publishing now');
      });
      roomRef.current.on('activeSpeakerChanged', (participant: Participant) => {
        console.log('Active speaker changed', participant);
      });

      roomRef.current.on('reconnected', () => {
        setNetworkStatus('reconnected');
        console.log('Room: reconnected');
      });
      roomRef.current.on('reconnecting', () => {
        setNetworkStatus('reconnecting');
        console.log('Room: reconnecting');
      });
      roomRef.current.on('participantJoined', (participant: Participant) => {
        addParticipants({ participant });
        console.log('Room: participant joined: ', participant);
      });
      roomRef.current.on('participantLeft', (participant: Participant, reason: string) => {
        removeParticipants({ participant });
        console.log('Room: participant left', participant, reason);
      });
    }
  }, []);

  const createCall = useCallback(
    async (
      { apiKey, sessionId, token }: { apiKey: string; sessionId: string; token: string },
      roomContainer: HTMLElement,
      userName: string,
      videoEffects: VideoEffects,
      publisherOptions: OT.PublisherProperties
    ) => {
      if (!apiKey || !sessionId || !token) {
        throw new Error('Check your credentials');
      }
      if (roomRef.current){
        setConnected(false);    
        await roomRef.current.leave();
        roomRef.current.removeAllListeners();
        roomRef.current = null;
        publisherOptionsRef.current = null;
        setParticipants([]);
      }
      roomRef.current = new VideoExpress.Room({
        apiKey: apiKey,
        sessionId: sessionId,
        token: token,
        roomContainer: 'roomContainer',
        maxVideoParticipantsOnScreen: 25,
        participantName: userName,
        managedLayoutOptions: {
          layoutMode: 'grid',
          screenPublisherContainer: 'screenSharingContainer',
        },
      });
      publisherOptionsRef.current = {
        ...publisherOptions,
        style: {
          buttonDisplayMode: 'off',
          nameDisplayMode: 'auto',
          audioLevelDisplayMode: 'off',
        },
        name: userName,
        showControls: true,
      } as OT.PublisherProperties;

      roomRef.current.join({ publisherProperties: publisherOptionsRef.current as OT.PublisherProperties })
        .then(() => {
          setConnected(true);
          if (roomRef.current) {
            setCamera(roomRef.current.camera);
            setScreen(roomRef.current.screen);
            addLocalParticipant({ room: roomRef.current });
          }
          startRoomListeners();
        })
        .catch((e) => console.log(e));
      
    },
    []
  );

  return {
    createCall,
    connected,
    camera,
    screen,
    room: roomRef.current,
    participants,
    networkStatus,
    publisherIsSpeaking,
    cameraPublishing,
    localParticipant,
  };
}
