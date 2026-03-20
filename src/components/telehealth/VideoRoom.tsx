import { useParams } from 'react-router';
import { useEffect } from 'react';
import ToolBar from './ToolBar';
import './styles/TeleHealth.css';
import NetworkToast from './NetworkToast';
import useScreenSharing from '../../hooks/vonage/useScreenSharing';
import { TeleHealthPatientInfo, TeleHealthService, VonageCredential } from 'services/TeleHealthService';
import { useMultiState } from 'hooks/useMultiState';
import moment from 'moment';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { t } from 'i18next';
import { Severity } from 'components/notifications/GeneralSnackBar';
import { TELEHEALTH_CREDENTIAL, telehealthItemKey } from 'constants/globalConstants';
import { Admission } from 'services/AdmissionService';
import WaitingRoom from './WaitingRoom';
import { useRoomContext } from '../../contexts/RoomContext';
import { useService } from 'contexts/ServicesContext';

export interface VideoRoomProps {
  encounterId?: string | undefined
  patientId?: string | undefined
  orgId?: string | undefined
  section?: string | undefined
}

export default function VideoRoom({ encounterId, orgId, patientId, section }: VideoRoomProps) {
  const globalContext = useGlobalContext()
  const { roomName: paramRoomName } = useParams<{ roomName: string }>() ?? {};
  const roomName = section || paramRoomName;

  const {
    room,
    connected,
    credential,
    userSetting,
    participants,
    networkStatus,
    cameraPublishing,
    localParticipant,
    currentRoomContainer,
    createCall,
    captureImage,
    handleEndcall,
    setCredential,
    setEncounterId,
    setUserSetting,
    setPersistentContainer,
    setFloatingVideoCallVisible,
  } = useRoomContext();

  const credentialStorageKey = `${TELEHEALTH_CREDENTIAL}${roomName}`;

  const initialState = {
    isDeviceConfigured: false,
    isEndCall: false,
    isLoading: false,
    patientInfo: null as TeleHealthPatientInfo | null,
    admission: undefined as Admission | undefined
  }

  const { isScreenSharing, startScreenSharing, stopScreenSharing } = useScreenSharing({ room });

  const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);

  const teleHealthService = useService(TeleHealthService)

  useEffect(() => {
    setEncounterId(encounterId)
  }, [encounterId])

  useEffect(() => {    
    const storedCredential = sessionStorage.getItem(credentialStorageKey);

    if (storedCredential && section) {
      const parsed = JSON.parse(storedCredential) as VonageCredential;
      setCredential(parsed)
      handleMultipleChange({
            isDeviceConfigured: true, 
            isEndCall: false
          });
      return;
    }

    if (section) {
      teleHealthService.GetVonageCredential(roomName ?? "")
        .then((data) => {
          if (!data) return;

          const credential: VonageCredential = {
            apiKey: data.apiKey,
            sessionId: data.sessionId,
            token: data.token,
            isPatient: false,
            username: data.username,
          };
          setCredential(credential)
          handleMultipleChange({
            isEndCall: false,
          });

          sessionStorage.setItem(credentialStorageKey, JSON.stringify(credential));
        })
        .catch((err) => console.error("Error fetching credential:", err));
    }
  }, [roomName]);

  useEffect(() => {
    if (componentState.isDeviceConfigured && section && localParticipant)       
      teleHealthService.StartAudioRecording(roomName ?? "")
  }, [componentState.isDeviceConfigured, localParticipant])

  useEffect(() => {
    if (section && !componentState.patientInfo) {
      teleHealthService.GetTeleHealthPatientInfo(patientId!, orgId!, encounterId)
        .then((data) => {
          handleIndividualChange({
            name: data.name,
            dob: data.dob,
            admissionDate: data.admissionDate,
            dos: data.dos,
            facility: data.facility
          }, 'patientInfo')
        });
    }
    return () => {
      setPersistentContainer(currentRoomContainer);
    };
  }, []);

  useEffect(() => {
    const initCall = async () => {
      if (componentState.isDeviceConfigured && credential) {
        await createCall(
          credential,
          credential.isPatient
            ? `Patient: ${credential.username}\nDOB: ${moment(credential?.dob).format("MM/DD/YYYY")}\n${credential.facility}`
            : credential.username,
          {
            ...userSetting.defaultSettings,
          }
        );
      }
    }

    initCall();
  }, [createCall, credential, userSetting, componentState.isDeviceConfigured]);

  const handleEndVideoCall = async () => {
    await handleEndcall(credential?.sessionId ?? "");
    setCredential(null)
    handleMultipleChange({
        isEndCall: true,
        isDeviceConfigured: false,
    })
    globalContext?.removeTab(telehealthItemKey+roomName);
  }


  const handleJoinCall = (code: string | null) => {
  if (credential) {
    handleMultipleChange({
      isDeviceConfigured: true,
      isEndCall: false,
    });
    return;
  }

  if (code) {
    teleHealthService.GetVonageCredentialWithCode(roomName ?? "", code)
      .then((data) => {
        if (!data) {
          globalContext?.setSeverityType(Severity.Error);
          globalContext?.setNotificationMessage(t('patient.telehealth.joincodeerror'));
          return;
        }

        const credential = {
          apiKey: data.apiKey,
          sessionId: data.sessionId,
          token: data.token,
          isPatient: true,
          username: data.username,
          dob: data.dob,
          facility: data.facility,
        };
        setCredential(credential)

        handleMultipleChange({
          isDeviceConfigured: true,
          isEndCall: false,
        });

        sessionStorage.setItem(credentialStorageKey, JSON.stringify(credential)); // save patient credential
      })
      .catch((err) => console.log(err));
  }
};

  useEffect(() => {
    setFloatingVideoCallVisible(false)
    
    return () => {
        setFloatingVideoCallVisible(true)
    }
  }, [])

  return (
    <div className='responsive-on-mobile'>
      {componentState.isDeviceConfigured && credential && !componentState.isEndCall ?
        <div className={section ? "call-container-provider" : "call-container"} id="callContainer">
          <div
            className={section ? "room-container-provider" : "room-container"}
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
          >
            <NetworkToast networkStatus={networkStatus} />
            <div className="screen-sharing-container" id="screenSharingContainer">
              {isScreenSharing && (
                <div className="screen-sharing-overlay">{t('patient.telehealth.sharingscreentext')}</div>
              )}
            </div>
          </div>
          <ToolBar
            user={userSetting}
            room={room!}
            participants={participants}
            enableCaptureImage={!credential.isPatient}
            localParticipant={localParticipant!}
            connected={connected}
            cameraPublishing={cameraPublishing}
            isScreenSharing={isScreenSharing ?? false}
            captureImage={captureImage}
            startScreenSharing={startScreenSharing}
            stopScreenSharing={stopScreenSharing}
            handleEndCall={handleEndVideoCall}
          />
        </div>
        : <WaitingRoom handleJoinCall={handleJoinCall} userSetting={userSetting} handleSetUserConfig={setUserSetting} credential={credential} patientInfo={componentState.patientInfo} />
      }
    </div>
  );
}
