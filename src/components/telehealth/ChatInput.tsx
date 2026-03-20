import React, { KeyboardEvent } from 'react';
import SendIcon from '@mui/icons-material/Send';
import { CFormTextarea } from '@coreui/react-pro';

interface ChatInputProps {
  sendMessage: (message: string) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ sendMessage }) => {
  const [text, setText] = React.useState<string>('');

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.keyCode === 13) {
      e.preventDefault();
      sendMessage(text);
      setText('');
    }
  };

  const changeText = (value: string): void => {
    setText(value);
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: '100%' }} >
      <CFormTextarea style={{paddingRight: '30px'}} onChange={e => changeText(e.target.value)} onKeyDown={onKeyDown} value={text} />
      <div
        onClick={() => {
          sendMessage(text);
          setText('');
        }}
        style={{
          position: 'absolute',
          right: '5px',
          top: '50%',
          transform: 'translateY(-50%)',
          cursor: 'pointer',
        }}
      >
        <SendIcon />
      </div>
    </div>
  );
};

export default ChatInput;
