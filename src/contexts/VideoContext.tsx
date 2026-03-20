import { createContext, ReactNode } from 'react';
import { CreateLocalTrackOptions, ConnectOptions, LocalAudioTrack, LocalVideoTrack, Room } from 'twilio-video';
import useActiveSinkId from '../hooks/twilio/useActiveSinkId';
import useHandleRoomDisconnection from '../hooks/twilio/useHandleRoomDisconnection';
import useLocalTracks from '../hooks/twilio/useLocalTracks';
import useRoom from '../hooks/twilio/useRoom';

/*
 *  The hooks used by the VideoProvider component are different than the hooks found in the 'hooks/' directory. The hooks
 *  in the 'hooks/' directory can be used anywhere in a video application, and they can be used any number of times.
 *  the hooks in the 'VideoProvider/' directory are intended to be used by the VideoProvider component only. Using these hooks
 *  elsewhere in the application may cause problems as these hooks should not be used more than once in an application.
 */

export interface IVideoContext {
    room: Room | null;
    localTracks: (LocalAudioTrack | LocalVideoTrack)[];
    isConnecting: boolean;
    connect: (token: string) => Promise<void>;
    getLocalVideoTrack: (newOptions?: CreateLocalTrackOptions) => Promise<LocalVideoTrack>;
    getLocalAudioTrack: (deviceId?: string) => Promise<LocalAudioTrack>;
    isAcquiringLocalTracks: boolean;
    removeLocalVideoTrack: () => void;
    removeLocalAudioTrack: () => void;
    activeSinkId: string;
    setActiveSinkId(sinkId: string): void;
    getAudioAndVideoTracks: () => Promise<void>;
}

export const VideoContext = createContext<IVideoContext>(null!);

interface VideoProviderProps {
  options?: ConnectOptions;
  onError?: ErrorCallback;
  children: ReactNode;
}

export function VideoProvider({ children }: VideoProviderProps) {

    const [activeSinkId, setActiveSinkId] = useActiveSinkId()

    const {
        localTracks,
        getLocalVideoTrack,
        getLocalAudioTrack,
        isAcquiringLocalTracks,
        removeLocalAudioTrack,
        removeLocalVideoTrack,
        getAudioAndVideoTracks,
    } = useLocalTracks();

    const { room, isConnecting, connect } = useRoom(localTracks);

    // Register callback functions to be called on room disconnect.
    useHandleRoomDisconnection(
        room,
        removeLocalAudioTrack,
        removeLocalVideoTrack,
    );

    return (
        <VideoContext.Provider
            value={{
                room,
                localTracks,
                isConnecting,
                getLocalVideoTrack,
                getLocalAudioTrack,
                connect,
                activeSinkId,
                setActiveSinkId,
                isAcquiringLocalTracks,
                removeLocalVideoTrack,
                removeLocalAudioTrack,
                getAudioAndVideoTracks,
            }}
        >
            {children}
        </VideoContext.Provider>
    );
}
