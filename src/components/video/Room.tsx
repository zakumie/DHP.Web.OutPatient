import { CCol, CRow } from "@coreui/react-pro";
import { useChatContext } from "../../hooks/useCustomContexts";
import { ChatWindow } from "./ChatWindow";
import { GalleryView } from "./GalleryView";
import { ParticipantAudioTracks } from "./ParticipantAudioTracks";
import { RoomBar } from "./RoomBar";

export default function Room() {

    const { isChatWindowOpen } = useChatContext();
  
    return (
      <div>
        <ParticipantAudioTracks />
        <CRow>
          <CCol xs={isChatWindowOpen ? 9 : 12}>
            <GalleryView />
          </CCol>
          {
            isChatWindowOpen && 
            <CCol xs={3}>
                <ChatWindow />
            </CCol>
          }
        </CRow>
        <CRow>
          <CCol xs={9}>
            <RoomBar />
          </CCol>
        </CRow>
      </div>
    );
  }
  