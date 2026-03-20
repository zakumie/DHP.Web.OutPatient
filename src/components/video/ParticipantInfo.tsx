import { t } from 'i18next';
import { ReactNode } from 'react';
import { LocalAudioTrack, LocalVideoTrack, Participant, RemoteAudioTrack, RemoteVideoTrack } from 'twilio-video';

import useIsTrackSwitchedOff from '../../hooks/twilio/useIsTrackSwitchedOff';
import usePublications from '../../hooks/twilio/usePublications';
import useTrack from '../../hooks/twilio/useTrack';
import AudioLevelIndicator from './AudioLevelIndicator';

interface ParticipantInfoProps {
  participant: Participant;
  children: ReactNode;
  onClick?: () => void;
  isSelected?: boolean;
  isLocalParticipant?: boolean;
  hideParticipant?: boolean;
  isDominantSpeaker?: boolean;
  isSolo?: boolean
}

export default function ParticipantInfo({
    participant,
    onClick,
    isSelected,
    children,
    isLocalParticipant,
    hideParticipant,
    isDominantSpeaker,
    isSolo
}: ParticipantInfoProps) {

    const publications = usePublications(participant);

    const audioPublication = publications.find(p => p.kind === 'audio');
    const videoPublication = publications.find(p => !p.trackName.includes('screen') && p.kind === 'video');

    const isVideoEnabled = Boolean(videoPublication);

    const videoTrack = useTrack(videoPublication);
    const isVideoSwitchedOff = useIsTrackSwitchedOff(videoTrack as LocalVideoTrack | RemoteVideoTrack);

    const audioTrack = useTrack(audioPublication) as LocalAudioTrack | RemoteAudioTrack | undefined;

    return (
        <div
            onClick={onClick}
            data-cy-participant={participant.identity}
            style={{
                isolation: 'isolate',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                height: '100%',
                overflow: 'hidden',
                marginBottom: '0.5em',
                borderRadius: '4px',
                background: 'black',
                width: '100%'
            }}
        >
            <div 
                style={{
                    position: 'absolute',
                    zIndex: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '100%',
                    width: isSolo ? '100%' : '50%',
                    background: 'transparent',
                    top: 0
                }}
            >
                <div 
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        position: 'absolute',
                        bottom: 0,
                        left: 0
                    }}
                >
                    <span style={{ background: 'rgba(0, 0, 0, 0.5)', color: 'white', padding: '0.18em 0.3em 0.18em 0', margin: 0, display: 'flex', alignItems: 'center' }}>
                        <AudioLevelIndicator audioTrack={audioTrack} />
                        <span>
                            {participant.identity}
                            {isLocalParticipant && ` (${t('patient.telehealth.you')})`}
                        </span>
                    </span>
                </div>
            </div>
            <div>
                {(!isVideoEnabled || isVideoSwitchedOff) && null}
                {children}
            </div>
        </div>
    )
}
