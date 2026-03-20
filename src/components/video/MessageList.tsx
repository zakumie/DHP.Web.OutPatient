import MessageInfo from './MessageInfo';
import { Message } from '@twilio/conversations';
import { CSSProperties, Fragment } from 'react';
import { useVideoContext } from '../../hooks/useCustomContexts';

interface MessageListProps {
    messages: Message[];
}

const getFormattedTime = (message?: Message) => message?.dateCreated?.toLocaleTimeString('en-us', { hour: 'numeric', minute: 'numeric' }).toLowerCase();

export default function MessageList({ messages }: MessageListProps) {

    const messageStyle: CSSProperties = {
        borderRadius: '16px',
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.5em 0.8em 0.6em',
        margin: '0.3em 0 0',
        wordBreak: 'break-word',
        backgroundColor: '#E1E3EA',
        hyphens: 'auto',
        whiteSpace: 'pre-wrap'
    }

    const localMessageStyle: CSSProperties = {
        backgroundColor: '#CCE4FF'
    }

    const scrollStyle: CSSProperties = {
        height: '55vh',
        overflowY: 'scroll'
    }

    const { room } = useVideoContext()

    return room && room.localParticipant && (
        <div style={scrollStyle}>
            {messages.map((message, idx) => {
                
                const time = getFormattedTime(message)!;
                const previousTime = getFormattedTime(messages[idx - 1]);
                const shouldDisplayMessageInfo = time !== previousTime || message.author !== messages[idx - 1]?.author;

                const isLocalParticipant = room.localParticipant.identity === message.author;

                return (
                    <Fragment key={message.sid}>
                        {
                            shouldDisplayMessageInfo && (
                                <MessageInfo author={message.author!} isLocalParticipant={isLocalParticipant} dateCreated={time} />
                            )
                        }
                        {
                            message.type === 'text' && (
                                <div>
                                    <div style={isLocalParticipant ? {...messageStyle, ...localMessageStyle} : messageStyle}>
                                        {message.body}
                                    </div>
                                </div>
                            )
                        }
                    </Fragment>
                );
            })}
        </div>
    );
}
