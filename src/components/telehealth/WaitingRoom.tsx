import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as VideoExpress from '@vonage/video-express';
import usePreviewPublisher from '../../hooks/vonage/usePreviewPublisher';
import AudioSettings from './AudioSetting';
import VideoSettings from './VideoSetting';
import DeviceAccessAlert from './DeviceAccessAlert';
import LinearProgress from '@mui/material/LinearProgress';
import { DEVICE_ACCESS_STATUS, TeleHealthUserSettings } from './models';
import { CCol, CFormInput, CFormSelect, CLoadingButton, CModal, CModalBody, CRow } from '@coreui/react-pro';
import { useMultiState } from 'hooks/useMultiState';
import { TeleHealthPatientInfo, VonageCredential } from 'services/TeleHealthService';
import moment from 'moment';
import { t } from 'i18next';
import { useParams } from 'react-router-dom';
import { ModalHeader } from 'components/modals/ModalHeader';
import { ModalFooter } from 'components/modals/ModalFooter';
import Volume from '../../assets/images/telehealth/volume_on.svg';
import { useGlobalContext } from 'hooks/useCustomContexts';
import { telehealthItemKey } from 'constants/globalConstants';
import { useSearchParams } from "react-router-dom";

interface WaitingRoomProps {
  userSetting: TeleHealthUserSettings,
  handleSetUserConfig: (user: TeleHealthUserSettings) => void,
  handleJoinCall: (code: string | null) => void,
  credential: VonageCredential | null,
  patientInfo: TeleHealthPatientInfo | null,
}

export default function WaitingRoom({ handleJoinCall, userSetting, handleSetUserConfig, credential, patientInfo }: WaitingRoomProps) {
  const globalContext = useGlobalContext();

  const waitingRoomVideoContainer: any = useRef();
  const roomName = useParams<{ roomName: string }>();
  const [params] = useSearchParams();
  const accessCode = params.get("accessCode")
  const [localAudio, setLocalAudio] = useState(
    userSetting.defaultSettings.publishAudio
  );
  const [localVideo, setLocalVideo] = useState(
    userSetting.defaultSettings.publishVideo
  );
  const [localVideoSource, setLocalVideoSource] = useState(undefined);
  const [localAudioSource, setLocalAudioSource] = useState(undefined);
  const [localAudioOutput, setLocalAudioOutput] = useState(undefined);
  const [componentVisible, setComponentVisible] = useState(true);
  let [audioDevice, setAudioDevice] = useState('');
  let [videoDevice, setVideoDevice] = useState('');
  let [audioOutputDevice, setAudioOutputDevice] = useState<string | null | undefined>('');

  const initialState = {
    userName: credential?.username as string | null,
    joinCode: null as string | null 
  }
  const { componentState, handleIndividualChange } = useMultiState(initialState);

  const {
    createPreview,
    destroyPreview,
    previewPublisher,
    logLevel,
    previewMediaCreated,
    deviceInfo,
    accessAllowed,
  } = usePreviewPublisher();

  const handleVideoSource = useCallback(
    (e) => {
      const videoDeviceId = e.target.value;
      setVideoDevice(e.target.value);
      if (previewPublisher) {
        previewPublisher.setVideoDevice(videoDeviceId);
      }
      setLocalVideoSource(videoDeviceId);

      handleSetUserConfig({
        ...userSetting,
        defaultSettings: {
          ...userSetting?.defaultSettings,
          videoSource: videoDeviceId,
        },
      });
    },
    [previewPublisher, setVideoDevice, setLocalVideoSource]
  );

  const handleAudioSource = useCallback(
    (e) => {
      const audioDeviceId = e.target.value;
      console.log('select audio device id', audioDeviceId)
      setAudioDevice(audioDeviceId);
      if (previewPublisher) {
        previewPublisher.setAudioDevice(audioDeviceId);
      }
      setLocalAudioSource(audioDeviceId);

      handleSetUserConfig({
        ...userSetting,
        defaultSettings: {
          ...userSetting?.defaultSettings,
          audioSource: audioDeviceId,
        },
      });

    },
    [previewPublisher, setAudioDevice, setLocalAudioSource]
  );

  const handleAudioOutput = useCallback(
    (e) => {
      const audioOutputId = e.target.value;
      setAudioOutputDevice(audioOutputId);
      VideoExpress.setAudioOutputDevice(audioOutputId);
      setLocalAudioOutput(audioOutputId);

    },
    [setLocalAudioOutput, setAudioOutputDevice]
  );

  const redirectHttps = useCallback(() => {
    const url = window.location.href;
    if (
      url.toString().indexOf('http://') === 0 &&
      url.toString().indexOf('http://localhost') !== 0
    ) {
      window.location.href = window.location.href
        .toString()
        .replace('http://', 'https://');
    } else {
      return;
    }
  }, []);

  const handleJoinClick = () => {
    handleJoinCall(componentState.joinCode);
  };

  const onChangeJoinCode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value;
    if (code === '' || code.trim() === '') {
      handleIndividualChange('', 'joinCode')
      return;
    }
    handleIndividualChange(code, 'joinCode')
  };


  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleJoinClick();
    }
  };


  const handleAudioChange = useCallback((e) => {
    const checked = e.target.checked
    setLocalAudio(checked);
    handleSetUserConfig({
      ...userSetting,
      defaultSettings: {
        ...userSetting.defaultSettings,
        publishAudio: checked
      }
    });
  }, [userSetting, handleSetUserConfig]);

  const handleVideoChange = useCallback((e) => {
    const checked = e.target.checked
    setLocalVideo(checked);
    handleSetUserConfig({
      ...userSetting,
      defaultSettings: {
        ...userSetting.defaultSettings,
        publishVideo: checked
      }
    });
  }, [userSetting, handleSetUserConfig]);

  useEffect(() => {
    redirectHttps();
    const userName = localStorage.getItem('username');
    if (userName) {
      handleIndividualChange(userName, 'userName')
    }
  }, [redirectHttps]);

  useEffect(() => {
    if (accessCode) {
      handleIndividualChange(accessCode, 'joinCode');
    }
  }, [accessCode]);

  useEffect(() => {
    if (previewPublisher && previewMediaCreated && deviceInfo) {
      previewPublisher.getAudioDevice().then((currentAudioDevice) => {
        setAudioDevice(currentAudioDevice.deviceId);
      });
      const currentVideoDevice = previewPublisher.getVideoDevice();
      setVideoDevice(currentVideoDevice.deviceId);

      VideoExpress.getActiveAudioOutputDevice().then(
        (currentAudioOutputDevice) => {
          setAudioOutputDevice(currentAudioOutputDevice.deviceId);
        }
      );
    }
  }, [
    deviceInfo,
    previewPublisher,
    setAudioDevice,
    setVideoDevice,
    previewMediaCreated,
    setAudioOutputDevice,
  ]);

  useEffect(() => {
    if (previewPublisher) {
      if (localAudio && !previewPublisher.isAudioEnabled()) {
        previewPublisher.enableAudio();
      } else if (!localAudio && previewPublisher.isAudioEnabled()) {
        previewPublisher.disableAudio();
      }
    }
  }, [localAudio, previewPublisher]);

  useEffect(() => {
    if (previewPublisher) {
      if (localVideo && !previewPublisher.isVideoEnabled()) {
        previewPublisher.enableVideo();
      } else if (!localVideo && previewPublisher.isVideoEnabled()) {
        previewPublisher.disableVideo();
      }
    }
  }, [localVideo, previewPublisher]);

  useEffect(() => {
    if (waitingRoomVideoContainer.current) {
      createPreview(waitingRoomVideoContainer.current, null);
    }

    return () => {
      destroyPreview();
    };
  }, [createPreview, destroyPreview]);

  const handleOnCancel = () => {
    setComponentVisible(false);
    globalContext?.removeTab(telehealthItemKey+credential?.sessionId);
  }

  return (
    <CModal size="xl" alignment="center" backdrop="static" visible={componentVisible} onClose={handleOnCancel} >
      <ModalHeader titleCode={t('Join Call')} />
      <CModalBody className="form-body pb-0 overflow-scroll" style={{ maxHeight: 'calc(100vh - 145px)' }} >
        <CRow>
          <CCol lg={12} xl={6} className='waiting-room-setting'>
            <div className='mb-3'>
              {credential ?
                <>
                  <label className='form-label' >Call With:</label>
                  <div className='telehealth-patient-info-panel p-2'>
                    <CRow className="g-2" >
                      <CCol>{t('Patient Name:')} </CCol>
                      <CCol className='patient-info'> {patientInfo?.name} </CCol>
                    </CRow>
                    <hr className='mt-1 mb-1' />
                    <CRow className="g-2" >
                      <CCol>{t('telehealthappointment.gridheader.labels.facility')}: </CCol>
                      <CCol className='patient-info'> {patientInfo?.facility} </CCol>
                    </CRow>
                    <hr className='mt-1 mb-1' />
                    <div className='date-info'>
                      <div>{t('telehealthappointment.gridheader.labels.patientdob')}: <span>{moment(patientInfo?.dob).format("MM/DD/YYYY")}</span></div>
                      <div>{t('telehealthappointment.gridheader.labels.patientdoa')}: <span>{moment(patientInfo?.admissionDate).format("MM/DD/YYYY")}</span></div>
                      {patientInfo?.dos && <div>{t('telehealthappointment.gridheader.labels.patientdos')}: <span>{moment(patientInfo?.dos).format("MM/DD/YYYY")}</span></div>}
                    </div>
                  </div>
                </>
                :
                accessCode ? <></> :
                  <CFormInput
                    className='telehealth-access-code'
                    id='publisher-name'
                    label={t('patient.telehealth.accesscodelabel')}
                    name='code'
                    required
                    autoComplete={t('patient.telehealth.accesscode')}
                    onChange={onChangeJoinCode}
                    onKeyDown={onKeyDown}
                    style={{ textTransform: "uppercase" }}
                  />
              }
            </div>

            {deviceInfo && previewMediaCreated && (
              <CFormSelect className='mb-3' onChange={handleVideoSource} value={videoDevice} label={t('patient.telehealth.selectvideosourcelabel')}>
                {
                  deviceInfo.videoInputDevices?.map((item: any, index: number) => {
                    return <option key={index} value={item.value}>{item.label}</option>
                  })}
              </CFormSelect>
            )}
            {deviceInfo && previewMediaCreated && (
              <>
                <CFormSelect className='mb-3' onChange={handleAudioSource} value={audioDevice} label={t('patient.telehealth.selectaudiosourcelabel')} >
                  {
                    deviceInfo.audioInputDevices?.map((item: any, index: number) => {
                      return <option key={item.deviceId} value={item.deviceId}>{item.label}</option>
                    })}
                </CFormSelect>

                <CFormSelect className='mb-3' onChange={handleAudioOutput} value={audioOutputDevice as string} label={t('patient.telehealth.selectaudiooutputlabel')}>
                  {
                    deviceInfo.audioOutputDevices?.map((item: any, index: number) => {
                      return <option key={item.deviceId} value={item.deviceId}>{item.label}</option>
                    })}
                </CFormSelect>
              </>
            )}

          </CCol>
          <CCol lg={12} xl={6}>
            <div id='waiting-room-video-container' className='waitingRoomVideoPreview mb-3' ref={waitingRoomVideoContainer} ></div>
            <CRow className='g-0'>
              <CCol sm={6} xs={6} md={6} lg={4}>
                <VideoSettings
                  hasVideo={localVideo ?? false}
                  onVideoChange={handleVideoChange}
                />
              </CCol>
              <CCol sm={6} xs={6} md={6} lg={4}>
                <AudioSettings
                  hasAudio={localAudio}
                  onAudioChange={handleAudioChange}
                />
              </CCol>
              <CCol lg={4}>
                <div className='deviceSettings'>
                  <img alt='volume' className='float-left me-2' src={Volume} />
                  <LinearProgress className='w-100' variant='determinate' value={logLevel} />
                </div>
              </CCol>
            </CRow>
            {accessAllowed !== DEVICE_ACCESS_STATUS.ACCEPTED && (
              <DeviceAccessAlert accessStatus={accessAllowed}></DeviceAccessAlert>
            )}
          </CCol>
        </CRow>
      </CModalBody>
      <ModalFooter>
        <>
          <CLoadingButton className="app-cancel-btn" onClick={handleOnCancel}>
            {t('global.buttons.text.close')}
          </CLoadingButton>
          <CLoadingButton className="btn-main ms-2" onClick={handleJoinClick} disabled={!roomName}>
            {t('patient.telehealth.joincall')}
          </CLoadingButton>
        </>
      </ModalFooter>
    </CModal>
  );
}
