import { t } from "i18next";

interface MessageInfoProps {
    author: string;
    dateCreated: string;
    isLocalParticipant: boolean;
}

export default function MessageInfo({ author, dateCreated, isLocalParticipant }: MessageInfoProps) {

    return (
        <div 
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1.425em 0 0.083em',
                fontSize: '12px',
                color: '#606B85',
            }}
        >
            <div>{isLocalParticipant ? `${author} (${t('patient.telehealth.you')})` : author}</div>
            <div>{dateCreated}</div>
        </div>
    );

}
