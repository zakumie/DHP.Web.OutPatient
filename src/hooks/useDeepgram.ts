import { useCallback, useEffect, useState } from "react";

import {
  createClient,
  LiveClient,
  LiveTranscriptionEvents,
  SOCKET_STATES,
  LiveSchema,
} from "@deepgram/sdk";

export enum MicrophoneEvents {
    DataAvailable = "dataavailable",
    Error = "error",
    Pause = "pause",
    Resume = "resume",
    Start = "start",
    Stop = "stop",
}

export enum MicrophoneState {
    NotSetup = -1,
    SettingUp = 0,
    Ready = 1,
    Opening = 2,
    Open = 3,
    Error = 4,
    Pausing = 5,
    Paused = 6,
    Closing = 7,
}

export const useDeepgram = () => {

    const [microphoneState, setMicrophoneState] = useState<MicrophoneState>(MicrophoneState.NotSetup);
    const [microphone, setMicrophone] = useState<MediaRecorder | null>(null);

    const [connection, setConnection] = useState<LiveClient | null>(null);
    const [connectionState, setConnectionState] = useState<SOCKET_STATES>(SOCKET_STATES.closed);

    const setupMicrophone = useCallback(async () => {
        setMicrophoneState(MicrophoneState.SettingUp);
        try {
          const userMedia = await navigator.mediaDevices.getUserMedia({
            audio: {
              noiseSuppression: true,
              echoCancellation: true,
            },
          });
          const microphone = new MediaRecorder(userMedia);
          setMicrophoneState(MicrophoneState.Ready);
          setMicrophone(microphone);
        } catch (err: any) {
          console.error(err);
          throw err;
        }
    }, []);

    const stopMicrophone = useCallback(() => {
        setMicrophoneState(MicrophoneState.Pausing);
        if (microphone?.state === "recording") {
            microphone.pause();
        }
        setMicrophoneState(MicrophoneState.Paused);
    }, [microphone]);
    
    const startMicrophone = useCallback(() => {
        setMicrophoneState(MicrophoneState.Opening);
        if (microphone?.state === "paused") {
            microphone.resume();
        } else if (microphone?.state === "inactive") {
            microphone?.start(250);
        } 
        setMicrophoneState(MicrophoneState.Open);
    }, [microphone]);

    const connectToDeepgram = useCallback((options: LiveSchema, deepgramKey: string, endpoint?: string) => {
        const key = deepgramKey
        const deepgram = createClient(key);
  
        try {
            const conn = deepgram.listen.live(options, endpoint);
    
            conn.addListener(LiveTranscriptionEvents.Open, () => {
                setConnectionState(SOCKET_STATES.open);
            });
    
            conn.on(LiveTranscriptionEvents.Error, (err) => {
                console.error(err);
            });
        
            conn.addListener(LiveTranscriptionEvents.Close, () => {
                setConnectionState(SOCKET_STATES.closed);
                setConnection(null);
                setMicrophoneState(MicrophoneState.Closing);
            });
            setConnection(conn);
        } catch (e) {
            console.log(e)
        }
    }, [])

    useEffect(() => {
        if (microphoneState === MicrophoneState.Closing) {
            microphone?.stream.getAudioTracks().forEach(track => track.stop())
            microphone?.stop();
            setMicrophone(null);
            setMicrophoneState(MicrophoneState.NotSetup)
        }
    }, [microphoneState, microphone])
  
    const disconnectFromDeepgram = useCallback(async () => {
        if (connection) {
            connection.requestClose();
            setConnection(null);
        }
    }, [connection]);

    return {
        connectToDeepgram,
        disconnectFromDeepgram,
        connection,
        connectionState,
        setupMicrophone,
        startMicrophone,
        stopMicrophone,
        microphone,
        microphoneState
    }

}