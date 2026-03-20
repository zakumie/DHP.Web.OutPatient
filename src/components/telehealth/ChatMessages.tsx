import React, { useRef } from 'react';
import { Typography } from '@mui/material';
import ContactsIcon from '@mui/icons-material/Contacts';
import { Message } from 'hooks/vonage/useSignal';


interface ChatMessagesProps {
  chatMessages: Message[]
}

const ChatMessages = ({ chatMessages }: ChatMessagesProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollToLastMessage();
  }, [chatMessages]);

  const scrollToLastMessage = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getMessageSender = (msg: Message) => {
    if (msg?.isSentByMe) {
      return '';
    } else if (msg?.from?.name) {
      const match = msg?.from?.name.match(/^Patient:\s*([a-zA-Z\s]+)/);

      return match ? `${match[1].replace(/\sDOB?.*/i, '').trim()}` : `${msg.from.name}`
    }
    return 'Guest';
  }


  return (
    <div className='chat-message'>
      {chatMessages && chatMessages.length > 0 ? (
        chatMessages.map((msg, key) => (
          <div
            ref={messagesEndRef}
            key={key}
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '5px',
              borderColor: 'black',
              padding: '10px',
              margin: '5px',
              backgroundColor: msg?.isSentByMe ? '#e0efff' : '#f3f4f6',
              maxWidth: '100%',
              wordWrap: 'break-word',
              alignSelf: msg?.isSentByMe ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography color="textSecondary" variant="subtitle1">
                {getMessageSender(msg)}
              </Typography>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '280px' }}>
              <Typography color="textPrimary" variant="body1">
                {msg.data}
              </Typography>
            </div>
          </div>
        ))
      ) : (
        <div>No messages</div>
      )}
    </div>
  );
};

export default ChatMessages;
