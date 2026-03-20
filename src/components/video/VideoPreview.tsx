import { LocalVideoTrack } from "twilio-video";
import { useVideoContext } from "../../hooks/useCustomContexts";
import { LocalAudioLevelIndicator } from "./LocalAudioLevelIndicator";
import VideoTrack from "./VideoTrack";

export const VideoPreview = ({name}: {name: string}) => {

    const { localTracks } = useVideoContext()
    
    const videoTrack = localTracks.find(
        track => !track.name.includes('screen') && track.kind === 'video'
    ) as LocalVideoTrack;

    return (
        <div style={{ position: 'relative', height: '100%', overflow: 'hidden', background: 'black'}}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                {
                    videoTrack ? (
                        <VideoTrack track={videoTrack} isLocal />
                    ) : (
                        null
                    )
                }
            </div>
            <div style={{ position: 'absolute', bottom: 0, zIndex: 1 }}>
                <span style={{ background: 'rgba(0, 0, 0, 0.5)', color: 'white', padding: '0.18em 0.3em', margin: 0, display: 'flex', alignItems: 'center' }}>
                    <LocalAudioLevelIndicator />
                    <span>
                        {name}
                    </span>
                </span>
            </div>
        </div>
    )

}