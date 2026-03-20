import { useContext, useEffect, useRef } from 'react';
import { AudioTrack as IAudioTrack } from 'twilio-video';
import { VideoContext } from '../../contexts/VideoContext';

interface AudioTrackProps {
  track: IAudioTrack;
}

declare global {
    interface HTMLMediaElement {
        setSinkId?(sinkId: string): Promise<undefined>;
    }
}

export default function AudioTrack({ track }: AudioTrackProps) {
  const { activeSinkId } = useContext(VideoContext)
  const audioEl = useRef<HTMLAudioElement>();

  useEffect(() => {
    audioEl.current = track.attach();
    audioEl.current.setAttribute('data-cy-audio-track-name', track.name);
    document.body.appendChild(audioEl.current);
    return () =>
      track.detach().forEach(el => {
        el.remove();

        // This addresses a Chrome issue where the number of WebMediaPlayers is limited.
        // See: https://github.com/twilio/twilio-video.js/issues/1528
        el.srcObject = null;
      });
  }, [track]);

  useEffect(() => {
    audioEl.current?.setSinkId?.(activeSinkId);
  }, [activeSinkId]);

  return null;
}
