import React, {
    createContext,
    useState,
    useRef,
    useCallback,
    useContext,
    useEffect,
} from "react";
import * as VideoExpress from "@vonage/video-express";
import RoomWrapper from "@vonage/video-express/dist/mp/room";
import CameraPublisher from "@vonage/video-express/dist/mp/camera-publisher";
import ScreenPublisher from "@vonage/video-express/dist/mp/screen-publisher";
import Participant from "@vonage/video-express/dist/internal/participant";
import { FloatingVideoCall } from "../components/telehealth/FloatingVideoCall";
import { TeleHealthUserSettings } from "../components/telehealth/models";
import { useService } from "contexts/ServicesContext";
import { TeleHealthService, VonageCredential } from "services/TeleHealthService";
import ParticipantWrapper from "@vonage/video-express/dist/mp/participant";
import { Severity } from "components/notifications/GeneralSnackBar";
import { t } from "i18next";
import { triggerGlobalAlert } from "helpers/GlobalContextRegistry";

type RoomContextType = {
    createCall: (
        creds: { apiKey: string; sessionId: string; token: string },
        userName: string,
        publisherOptions: OT.PublisherProperties
    ) => Promise<void>;
    connected: boolean;
    camera: CameraPublisher | null;
    screen: ScreenPublisher | null;
    room: RoomWrapper | null;
    participants: Participant[];
    networkStatus: string | null;
    cameraPublishing: boolean;
    localParticipant: Participant | null;
    userSetting: TeleHealthUserSettings;
    handleEndcall: (roomId: string) => Promise<void>,
    currentRoomContainer: React.RefObject<HTMLDivElement>,
    setPersistentContainer: (currentRoomContainer:React.RefObject<HTMLDivElement>) => void
    setFloatingVideoCallVisible: (value: boolean) => void
    setUserSetting: (value: TeleHealthUserSettings) => void
    setEncounterId: (value: string | undefined) => void,
    floatingVideoCallVisible: boolean,
    credential: VonageCredential | null,
    setCredential: (value: VonageCredential | null) => void
    captureImage: () => Promise<void>
};

const RoomContext = createContext<RoomContextType | undefined>(undefined);

export const RoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const roomRef = useRef<RoomWrapper | null>(null);
    const publisherOptionsRef = useRef<OT.PublisherProperties | null>(null);
    const [camera, setCamera] = useState<CameraPublisher | null>(null);
    const [screen, setScreen] = useState<ScreenPublisher | null>(null);
    const [localParticipant, setLocalParticipant] = useState<Participant | null>(null);
    const [connected, setConnected] = useState<boolean>(false);
    const [encounterId, setEncounterId] = useState<string | undefined>(undefined);
    const [credential, setCredential] = useState<VonageCredential | null>(null);
    const [floatingVideoCallVisible, setFloatingVideoCallVisible] = useState(false);
    const [userSetting, setUserSetting] = useState<TeleHealthUserSettings>({
        userName: '',
        videoEffects: {
            videoSourceId: '',
            backgroundBlur: false,
            virtualBackground: false,
        },
        defaultSettings: {
            publishAudio: true,
            publishVideo: true,
            audioSource: undefined,
            videoSource: undefined,
        },
    })
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [networkStatus, setNetworkStatus] = useState<string | null>(null);
    const [cameraPublishing, setCameraPublishing] = useState<boolean>(false);
    const currentRoomContainer = useRef<HTMLDivElement>(document.createElement("div"));
    const persistentContainer = useRef<HTMLDivElement>(
        Object.assign(document.createElement("div"), {
        id: "persistentContainer",
        style: "display:none;",
        })
    );

    const teleHealthService = useService(TeleHealthService)

    const addParticipants = ({ participant }: { participant: Participant }) => {
        setParticipants((prev) => [...prev, participant]);
    };

    const removeParticipants = ({ participant }: { participant: Participant }) => {
        setParticipants((prev) =>
            prev.filter((prevparticipant) => prevparticipant.id !== participant.id)
        );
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
            roomRef.current.on("connected", () => {
                console.log("Room: connected");
            });
            roomRef.current.on("disconnected", (event) => {
                setNetworkStatus("disconnected");
                console.log("Room: disconnected");
            });
            roomRef.current.camera.on("created", () => {
                setCameraPublishing(true);
                console.log("camera publishing now");
            });
            roomRef.current.on("activeSpeakerChanged", (participant: Participant) => {
                console.log("Active speaker changed", participant);
            });

            roomRef.current.on("reconnected", () => {
                setNetworkStatus("reconnected");
                console.log("Room: reconnected");
            });
            roomRef.current.on("reconnecting", () => {
                setNetworkStatus("reconnecting");
                console.log("Room: reconnecting");
            });
            roomRef.current.on("participantJoined", (participant: Participant) => {
                addParticipants({ participant });
                console.log("Room: participant joined: ", participant);
            });
            roomRef.current.on(
                "participantLeft",
                (participant: Participant, reason: string) => {
                    removeParticipants({ participant });
                    console.log("Room: participant left", participant, reason);
                }
            );
        }
    }, []);

    const createCall = useCallback(
        async (
            { apiKey, sessionId, token }: { apiKey: string; sessionId: string; token: string },
            userName: string,
            publisherOptions: OT.PublisherProperties
        ) => {
            if (!apiKey || !sessionId || !token) {
                throw new Error("Check your credentials");
            }   
            currentRoomContainer.current.id = "roomContainer";         
            if (roomRef.current && roomRef.current.roomId !== sessionId){
                await roomRef.current.leave();
                roomRef.current.removeAllListeners();
                roomRef.current = null;
                setConnected(false);
                currentRoomContainer.current.replaceChildren();
            }else if (roomRef.current && currentRoomContainer.current) {
                persistentContainer.current.replaceChildren();
                return;
            }   
            setParticipants([]);         
            roomRef.current = new VideoExpress.Room({
                apiKey: apiKey,
                sessionId: sessionId,
                token: token,
                roomContainer: 'roomContainer', // id container
                maxVideoParticipantsOnScreen: 25,
                participantName: userName,
                managedLayoutOptions: {
                    layoutMode: "grid",
                    screenPublisherContainer: "screenSharingContainer",
                },
            });
            publisherOptionsRef.current = {
                ...publisherOptions,
                style: {
                    buttonDisplayMode: "off",
                    nameDisplayMode: "auto",
                    audioLevelDisplayMode: "off",
                },
                name: userName,
                showControls: true,
            } as OT.PublisherProperties;
            startRoomListeners();
            roomRef.current
                .join({ publisherProperties: publisherOptionsRef.current as OT.PublisherProperties })
                .then(() => {
                    setConnected(true);
                    if (roomRef.current) {
                        setCamera(roomRef.current.camera);
                        setScreen(roomRef.current.screen);
                        addLocalParticipant({ room: roomRef.current });
                        persistentContainer.current.replaceChildren();
                    }

                })
                .catch((e) => console.log(e));
        },
        []
    );
    const handleEndcall = async (roomId: string) => {
        if (roomRef.current && roomRef.current.roomId === roomId) {
            await roomRef.current.leave();
            roomRef.current.removeAllListeners();
            roomRef.current = null;
            setConnected(false);

            // stop recording once provider end call
            if (!credential?.isPatient) {
                teleHealthService.StopAudioRecording(roomId);
            }

            currentRoomContainer.current.replaceChildren();
            persistentContainer.current.replaceChildren();
        }
    }

    const setPersistentContainer = (currentRoomContainer:React.RefObject<HTMLDivElement>) => {
        if (!persistentContainer.current || !currentRoomContainer.current) return;
        persistentContainer.current.replaceChildren();
        persistentContainer.current.appendChild(currentRoomContainer.current);
    }

    useEffect(() => {
        document.body.appendChild(persistentContainer.current);
        return () => {
            if (roomRef.current)
            handleEndcall(roomRef.current.roomId);
        };
    }, []);

    const captureImage = async () => {
        if (!roomRef.current) {
            return;
        }

        const targetParticipant = Object.values(roomRef.current.participants).find(
            (participant) => participant.name?.startsWith("Patient:")
        ) as ParticipantWrapper;

        if (!targetParticipant || !targetParticipant.camera) {
            triggerGlobalAlert(Severity.Error, t('patient.telehealth.notfoundpatientvideo'));
            return;
        }

        const videoElement = targetParticipant.camera.getSubscriberElement()!.querySelector('.OT_video-element');

        if (!videoElement || !(videoElement instanceof HTMLVideoElement)) {
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;

        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
            const imageDataUrl = canvas.toDataURL('image/png');

            if (encounterId) {
                const base64Data = imageDataUrl.split(',')[1];
                const byteArray = new Uint8Array(base64Data.length);

                for (let i = 0; i < base64Data.length; i++) {
                    byteArray[i] = base64Data.charCodeAt(i);
                }

                try {
                    await teleHealthService.UploadTeleHealthImage(base64Data, encounterId);
                    triggerGlobalAlert(Severity.Success, t('patient.telehealth.captureimagesuccess'))
                } catch (err) {
                    console.error('Image upload failed:', err);
                }

            } else {
                // Download image if not yet created encounter
                const downloadLink = document.createElement('a');
                downloadLink.href = imageDataUrl;
                downloadLink.download = 'patient-image.png';
                downloadLink.click();
            }
        }
    };

    return (
        <RoomContext.Provider
            value={{
                room: roomRef.current,
                camera,
                screen,
                connected,
                credential,
                userSetting,
                participants,
                networkStatus,
                cameraPublishing,
                localParticipant,
                currentRoomContainer,
                floatingVideoCallVisible,
                createCall,
                captureImage,
                setEncounterId,
                handleEndcall,
                setCredential,
                setUserSetting,
                setPersistentContainer,
                setFloatingVideoCallVisible,
            }}
        >
            {children}
            {connected && floatingVideoCallVisible && <FloatingVideoCall />}
        </RoomContext.Provider>
    );
};

export const useRoomContext = () => {
    const ctx = useContext(RoomContext);
    if (!ctx) {
        throw new Error("useRoomContext must be used inside RoomProvider");
    }
    return ctx;
};
