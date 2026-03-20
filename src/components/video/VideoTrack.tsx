import { useRef, useEffect } from 'react';
import { Track, LocalVideoTrack, RemoteVideoTrack } from 'twilio-video';

export type IVideoTrack = LocalVideoTrack | RemoteVideoTrack;

declare module 'twilio-video' {
    // These help to create union types between Local and Remote VideoTracks
    interface LocalVideoTrack {
      isSwitchedOff: undefined;
      setPriority: undefined;
    }
  }

interface VideoTrackProps {
  track: IVideoTrack;
  isLocal?: boolean;
  priority?: Track.Priority | null;
}

export default function VideoTrack({ track, isLocal, priority }: VideoTrackProps) {
  const ref = useRef<HTMLVideoElement>(null!);
  const isPortrait = false

  useEffect(() => {
    const el = ref.current;
    el.muted = true;
    if (track.setPriority && priority) {
      track.setPriority(priority);
    }
    track.attach(el);
    return () => {
      track.detach(el);

      // This addresses a Chrome issue where the number of WebMediaPlayers is limited.
      // See: https://github.com/twilio/twilio-video.js/issues/1528
      el.srcObject = null;

      if (track.setPriority && priority) {
        // Passing `null` to setPriority will set the track's priority to that which it was published with.
        track.setPriority(null);
      }
    };
  }, [track, priority]);

  // The local video track is mirrored if it is not facing the environment.
  const isFrontFacing = true
  const style = {
    transform: isLocal && isFrontFacing ? 'scaleX(-1)' : '',
    objectFit: isPortrait || track.name.includes('screen') ? ('contain' as const) : ('cover' as const),
    width: '100%',
    height: '100%'
  };

  return track && <video ref={ref} style={style} />;
}
