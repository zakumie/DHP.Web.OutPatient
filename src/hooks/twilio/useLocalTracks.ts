import { SELECTED_AUDIO_INPUT_KEY, DEFAULT_VIDEO_CONSTRAINTS, SELECTED_VIDEO_INPUT_KEY } from '../../constants/deviceConstants';
import { getDeviceInfo, isPermissionDenied } from '../../helpers/DeviceHelper';
import { useCallback } from 'react';
import Video, { LocalVideoTrack, LocalAudioTrack, CreateLocalTrackOptions } from 'twilio-video';
import { useMultiState } from '../useMultiState';

export default function useLocalTracks() {

    const initialState = {
        audioTrack: undefined as LocalAudioTrack | undefined,
        videoTrack: undefined as LocalVideoTrack | undefined,
        isAcquiringLocalTracks: false
    }
    const { componentState, handleIndividualChange } = useMultiState(initialState)

    const getLocalAudioTrack = useCallback(async (deviceId?: string) => {

        const options: CreateLocalTrackOptions = {};

        if (deviceId) {
            options.deviceId = { exact: deviceId };
        }

        return Video.createLocalAudioTrack(options).then(newTrack => {
            handleIndividualChange(newTrack, "audioTrack")
            return newTrack;
        });

    }, []);

    const getLocalVideoTrack = useCallback(async () => {

        const selectedVideoDeviceId = window.localStorage.getItem(SELECTED_VIDEO_INPUT_KEY);

        const { videoInputDevices } = await getDeviceInfo();

        const hasSelectedVideoDevice = videoInputDevices.some(
            device => selectedVideoDeviceId && device.deviceId === selectedVideoDeviceId
        );

        const options: CreateLocalTrackOptions = {
            ...(DEFAULT_VIDEO_CONSTRAINTS as {}),
            name: `camera-${Date.now()}`,
            ...(hasSelectedVideoDevice && { deviceId: { exact: selectedVideoDeviceId! } }),
        };

        return Video.createLocalVideoTrack(options).then(newTrack => {
            handleIndividualChange(newTrack, "videoTrack")
            return newTrack;
        });
        
    }, []);

    const removeLocalAudioTrack = useCallback(() => {
        if (componentState.audioTrack) {
            componentState.audioTrack.stop();
            handleIndividualChange(undefined, "audioTrack")
        }
    }, [componentState.audioTrack]);

    const removeLocalVideoTrack = useCallback(() => {
        if (componentState.videoTrack) {
            componentState.videoTrack.stop();
            handleIndividualChange(undefined, "videoTrack")
        }
    }, [componentState.videoTrack]);

  const getAudioAndVideoTracks = useCallback(async () => {
    const { audioInputDevices, videoInputDevices, hasAudioInputDevices, hasVideoInputDevices } = await getDeviceInfo();

    if (!hasAudioInputDevices && !hasVideoInputDevices) return Promise.resolve();
    if (componentState.isAcquiringLocalTracks || componentState.audioTrack || componentState.videoTrack) return Promise.resolve();

    handleIndividualChange(true, "isAcquiringLocalTracks")

    const selectedAudioDeviceId = window.localStorage.getItem(SELECTED_AUDIO_INPUT_KEY);
    const selectedVideoDeviceId = window.localStorage.getItem(SELECTED_VIDEO_INPUT_KEY);

    const hasSelectedAudioDevice = audioInputDevices.some(
      device => selectedAudioDeviceId && device.deviceId === selectedAudioDeviceId
    );
    const hasSelectedVideoDevice = videoInputDevices.some(
      device => selectedVideoDeviceId && device.deviceId === selectedVideoDeviceId
    );

    // In Chrome, it is possible to deny permissions to only audio or only video.
    // If that has happened, then we don't want to attempt to acquire the device.

    const [isCameraPermissionDenied, isMicrophonePermissionDenied] = await Promise.all([
      isPermissionDenied('camera'), isPermissionDenied('microphone')
    ])

    const shouldAcquireVideo = hasVideoInputDevices && !isCameraPermissionDenied;
    const shouldAcquireAudio = hasAudioInputDevices && !isMicrophonePermissionDenied;

    const localTrackConstraints = {
      video: shouldAcquireVideo && {
        ...(DEFAULT_VIDEO_CONSTRAINTS as {}),
        name: `camera-${Date.now()}`,
        ...(hasSelectedVideoDevice && { deviceId: { exact: selectedVideoDeviceId! } }),
      },
      audio:
        shouldAcquireAudio &&
        (hasSelectedAudioDevice ? { deviceId: { exact: selectedAudioDeviceId! } } : hasAudioInputDevices),
    };

    return Video.createLocalTracks(localTrackConstraints)
      .then(tracks => {
        const newVideoTrack = tracks.find(track => track.kind === 'video') as LocalVideoTrack;
        const newAudioTrack = tracks.find(track => track.kind === 'audio') as LocalAudioTrack;
        if (newVideoTrack) {
            handleIndividualChange(newVideoTrack, "videoTrack")
          // Save the deviceId so it can be picked up by the VideoInputList component. This only matters
          // in cases where the user's video is disabled.
            window.localStorage.setItem(
                SELECTED_VIDEO_INPUT_KEY,
                newVideoTrack.mediaStreamTrack.getSettings().deviceId ?? ''
            );
        }
        if (newAudioTrack) {
            handleIndividualChange(newAudioTrack, "audioTrack")
        }

        // These custom errors will be picked up by the MediaErrorSnackbar component.
        if (isCameraPermissionDenied && isMicrophonePermissionDenied) {
          const error = new Error();
          error.name = 'NotAllowedError';
          throw error;
        }

        if (isCameraPermissionDenied) {
          throw new Error('CameraPermissionsDenied');
        }

        if (isMicrophonePermissionDenied) {
          throw new Error('MicrophonePermissionsDenied');
        }
      })
      .finally(() => handleIndividualChange(false, "isAcquiringLocalTracks"));
  }, [componentState.audioTrack, componentState.videoTrack, componentState.isAcquiringLocalTracks]);

    const localTracks = [componentState.audioTrack, componentState.videoTrack].filter(track => track !== undefined) as (
        | LocalAudioTrack
        | LocalVideoTrack
    )[];

    const { isAcquiringLocalTracks } = componentState

    return {
        localTracks,
        getLocalVideoTrack,
        getLocalAudioTrack,
        isAcquiringLocalTracks,
        removeLocalAudioTrack,
        removeLocalVideoTrack,
        getAudioAndVideoTracks,
    };
    
}
