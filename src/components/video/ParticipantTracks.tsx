import { LocalParticipant, RemoteParticipant, Track } from 'twilio-video';
import Publication from './Publication'
import usePublications from '../../hooks/twilio/usePublications';

interface ParticipantTracksProps {
  participant: RemoteParticipant | LocalParticipant;
  videoOnly?: boolean;
  enableScreenShare?: boolean;
  videoPriority?: Track.Priority | null;
  isLocalParticipant?: boolean;
}

/*
 *  The object model for the Room object (found here: https://www.twilio.com/docs/video/migrating-1x-2x#object-model) shows
 *  that Participant objects have TrackPublications, and TrackPublication objects have Tracks.
 *
 *  The React components in this application follow the same pattern. This ParticipantTracks component renders Publications,
 *  and the Publication component renders Tracks.
 */

export default function ParticipantTracks({
  participant,
  videoOnly,
  videoPriority,
  isLocalParticipant,
}: ParticipantTracksProps) {

  const publications = usePublications(participant);
  const filteredPublications = publications.filter(publication => !publication.trackName.includes('screen'))

  return (
    <>  
      {filteredPublications.map(publication => { return(
        <Publication
          key={publication.kind}
          publication={publication}
          participant={participant}
          isLocalParticipant={isLocalParticipant}
          videoOnly={videoOnly}
          videoPriority={videoPriority}
        />
      )})}
    </>
  );
}
