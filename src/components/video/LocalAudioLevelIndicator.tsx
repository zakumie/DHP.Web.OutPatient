import { LocalAudioTrack } from 'twilio-video';
import { useVideoContext } from '../../hooks/useCustomContexts';
import AudioLevelIndicator from './AudioLevelIndicator';

export const LocalAudioLevelIndicator = () => {

    const { localTracks } = useVideoContext()
    const audioTrack = localTracks.find((track) => track.kind === 'audio') as LocalAudioTrack

    return (
        <AudioLevelIndicator audioTrack={audioTrack} />
    )

}