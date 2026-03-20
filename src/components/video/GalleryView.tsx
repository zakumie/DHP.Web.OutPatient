import { useContext } from "react";
import { VideoContext } from "../../contexts/VideoContext";
import useParticipants from "../../hooks/twilio/useParticipants";
import ParticipantInfo from "./ParticipantInfo";
import ParticipantTracks from "./ParticipantTracks";

export function GalleryView() {
    const { room } = useContext(VideoContext);
    const participants = useParticipants()

    const galleryParticipants = [
        room?.localParticipant,
        ...participants
    ]
  
    return (
        <div style={{backgroundColor: 'black', height: '75vh', maxHeight: '75vh', display: 'flex'}}>
            {
                galleryParticipants && galleryParticipants.map((participant) => participant && (
                    <ParticipantInfo
                        isSolo={galleryParticipants.length < 2}
                        participant={participant}
                        isLocalParticipant={participant === room?.localParticipant}
                    >
                        <ParticipantTracks
                            participant={participant}
                        />
                    </ParticipantInfo>
                ))
            }
      </div>
    );
  }
  